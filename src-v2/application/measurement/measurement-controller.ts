import { stableProgress } from '../../domain/playback-progress.ts'
import {
  probeResultUsable,
  evaluatedProbeResult,
  rankStartupResults,
  classifyProbeOutcome,
  STARTUP_CACHED_REACHABILITY_BYTES,
  type ProbeResult,
} from './startup-evaluation.ts'
import { startupTransition } from '../../domain/startup-policy.ts'
import { ROUTE_HEADROOM } from '../../domain/route-capacity.ts'
import {
  type CommittedChallenge,
  type StartupCandidate,
  type StartupOptions,
} from '../routing/route-contracts.ts'
import { type PlaybackDemand } from '../../domain/playback-demand.ts'
import { type RouteIdentity } from '../../domain/route-model.ts'
import { type SignedRouteHandle } from '../../domain/model.ts'
import { readMonotonic } from '../../domain/measurement-time.ts'
import { probeStartByte } from '../../domain/probe-range.ts'
import { mediaIdentity } from '../../domain/url-policy.ts'
import { type RuntimeIdPort } from '../../platform/runtime-id-port.ts'
import { type StorageLock } from '../../platform/storage-port.ts'
import { type SettingsReader } from '../../state/settings-contracts.ts'
import {
  type RangeProbePort,
  type MeasurementPort,
  type MeasurementRoutes,
  type MeasurementMetadataPort,
  type MeasurementRangeMetadataPort,
  type MeasurementStatus,
  type MeasurementSnapshot,
} from './measurement-contracts.ts'
import { type SchedulerPort } from '../scheduler-contracts.ts'
const COOLDOWN_MS = 10 * 60_000
const TIMEOUT_MS = 3000
const healthProbeLimit = (demand: PlaybackDemand): number =>
  demand.highDemand ? 768 * 1024 : 384 * 1024
const startupDemandRatio = (safeMbps: number, demand: PlaybackDemand | null): number =>
  safeMbps / (demand?.requiredMbps ?? Infinity)
const nextCursor = (cursor: number): number =>
  Number.isSafeInteger(cursor) && cursor >= 0 && cursor < Number.MAX_SAFE_INTEGER ? cursor + 1 : 0
const cancellationReason = (signal: AbortSignal): unknown =>
  'reason' in signal ? signal.reason : new DOMException('Aborted', 'AbortError')

interface MeasurementWork {
  readonly controller: AbortController
  readonly marker: number
}

interface HealthRound {
  readonly id: string
  generation: string | null
  priorityUnavailable: boolean
}

interface RoundRange {
  readonly identity: RouteIdentity
  readonly handle: SignedRouteHandle
  readonly startByte: number
  readonly sizeKnown: boolean
}

export class MeasurementController implements MeasurementPort {
  #disposed = false
  #running: MeasurementWork | null = null
  #failedAt: number | null = null
  #planning: object | null = null
  #preferNative = false
  #marker = 0
  #lastStatus: MeasurementStatus | null = null
  #readingStartupSeeking = false
  #startupLease:
    | { phase: 'available' }
    | { phase: 'closed' }
    | {
        phase: 'reserved' | 'probing'
        controller: AbortController
        pending: Promise<void>
        startedTick: number
        deadlineTick: number
      } = { phase: 'available' }
  #startupQualifiedHosts: readonly string[] = []
  #startupState: NonNullable<MeasurementSnapshot['startup']> = Object.freeze({
    state: 'idle',
    reason: 'not-requested',
    candidates: 0,
    selectedHost: null,
  })
  #snapshot: MeasurementSnapshot = Object.freeze({
    state: 'idle',
    reason: 'startup',
    host: null,
  })

  constructor(
    private readonly routes: MeasurementRoutes,
    private readonly meta: MeasurementMetadataPort,
    private readonly probe: RangeProbePort,
    private readonly now: () => number,
    private readonly scheduler: SchedulerPort,
    private readonly rangeMetadata?: MeasurementRangeMetadataPort,
    private readonly random: () => number = () => 0,
    private readonly settings?: SettingsReader,
    private readonly monotonicNow: () => number | null = () => null,
    private readonly ids?: RuntimeIdPort,
    private readonly readStartupSeeking?: () => boolean | null,
    private readonly isActuallyVisible: () => boolean = () => true,
  ) {}

  snapshot(): MeasurementSnapshot {
    return Object.freeze({
      ...this.#snapshot,
      startup: this.#startupState,
    })
  }
  reset(reason: 'generation' | 'disabled' | 'route-policy-changed' = 'generation'): void {
    this.cancel(reason)
    this.#closeStartup(reason)
    this.#startupQualifiedHosts = []
    this.#marker++
    this.#lastStatus = null
    this.#failedAt = null
    this.#snapshot = Object.freeze({
      state: 'idle',
      reason: 'generation',
      host: null,
    })
  }
  dispose(): void {
    this.#disposed = true
    this.reset()
  }
  #closeStartup(reason: string): void {
    if (this.#startupLease.phase === 'available') return
    const lease = this.#startupLease
    if (lease.phase === 'closed' && this.#startupState.state === 'cancelled') return
    this.#startupLease = { phase: 'closed' }
    this.#startupState = Object.freeze({
      state: lease.phase === 'reserved' || lease.phase === 'probing' ? 'cancelled' : 'skipped',
      result: 'none',
      reason: lease.phase === 'reserved' || lease.phase === 'probing' ? reason : 'budget-consumed',
      candidates: 0,
      selectedHost: null,
    })
    if (lease.phase === 'reserved' || lease.phase === 'probing') lease.controller.abort(reason)
  }

  startupFallbackHosts(): readonly string[] {
    return this.#startupQualifiedHosts
  }
  cancel(reason: string): void {
    const running = this.#running
    this.#planning = null
    this.#running = null
    running?.controller.abort(reason)
  }
  willGateStartup(url: string): boolean {
    const marker = this.#marker
    if (!this.#startupCurrent(marker)) return false
    if (
      this.#startupLease.phase === 'available' &&
      this.#startupSeeking() &&
      this.#startupLease.phase === 'available'
    )
      return false
    return (
      this.#startupCurrent(marker) &&
      !!this.routes.startupOptions(url)?.candidates.length &&
      this.#startupCurrent(marker)
    )
  }

  #startupCurrent(marker: number): boolean {
    return !this.#disposed && marker === this.#marker && this.#startupLease.phase !== 'closed'
  }

  #startupSeeking(): boolean {
    // A reentrant request cannot acquire a fresh window while the current read is incomplete.
    if (this.#readingStartupSeeking) return true
    this.#readingStartupSeeking = true
    try {
      const live = this.readStartupSeeking?.()
      if (typeof live === 'boolean') return live
    } catch {
      /* fall back to the last monitor sample */
    } finally {
      this.#readingStartupSeeking = false
    }
    return this.#lastStatus?.seeking ?? false
  }

  #startupAvailable(marker: number): boolean {
    return this.#startupCurrent(marker) && this.#startupLease.phase === 'available'
  }

  #canReserveStartup(marker: number): boolean {
    if (!this.#startupAvailable(marker)) return false
    const seeking = this.#startupSeeking()
    if (!this.#startupAvailable(marker)) return false
    if (seeking) this.noteUnpreflighted('seeking')
    return !seeking
  }

  #reserveStartup(url: string, requestBytes: number | null, marker: number): void {
    if (!this.#canReserveStartup(marker)) return
    const cursor = Math.max(0, Number(this.meta.get().catalogCursor) || 0)
    if (!this.#startupAvailable(marker)) return
    const options = this.routes.startupOptions(url, cursor, requestBytes)
    if (!this.#startupAvailable(marker)) return
    if (!options?.candidates.length) {
      this.noteUnpreflighted(
        options?.deferredToVideo ? 'video-priority' : 'unsupported-or-no-legal-candidate',
      )
      return
    }
    const controller = new AbortController(),
      deadlineAt = this.now() + TIMEOUT_MS,
      startedTick = readMonotonic(this.monotonicNow)
    // Candidate selection and the clock can reenter the transport or start a seek.
    if (!this.#canReserveStartup(marker)) return
    if (startedTick === null) {
      this.noteUnpreflighted('monotonic-unavailable')
      return
    }
    if (startupTransition('available', 'reserve').reason !== 'accepted') return
    this.#startupState = Object.freeze({
      state: 'running',
      reason: 'player-media-request',
      deadlineAt,
      candidates: options.candidates.length,
      selectedHost: null,
    })
    let release!: () => void
    const pending = new Promise<void>((resolve) => {
      release = resolve
    })
    const lease = {
      phase: 'reserved' as 'reserved' | 'probing',
      controller,
      pending,
      startedTick,
      deadlineTick: startedTick + TIMEOUT_MS,
    }
    this.#startupLease = lease
    void this.#runStartup(url, options, controller, marker)
      .catch(() => {
        if (marker === this.#marker)
          this.#startupState = Object.freeze({
            state: 'skipped',
            reason: 'preflight-error',
            candidates: options.candidates.length,
            selectedHost: null,
          })
      })
      .finally(() => {
        if (this.#startupLease === lease) this.#startupLease = { phase: 'closed' }
        release()
      })
    void this.meta
      .withLock(() => {
        if (marker !== this.#marker) return
        const currentCursor = this.meta.get().catalogCursor
        if (marker !== this.#marker) return
        this.meta.update({ catalogCursor: nextCursor(currentCursor) })
      })
      .catch(() => undefined)
  }

  /** The player request, never a page hint, authorizes this one bounded startup window. */
  async prepareStartup(
    url: string,
    signal: AbortSignal | null = null,
    requestBytes: number | null = null,
  ): Promise<void> {
    if (signal?.aborted) throw cancellationReason(signal)
    const marker = this.#marker
    if (this.#startupLease.phase === 'available') this.#reserveStartup(url, requestBytes, marker)
    // An abort during setup ends this waiter while leaving shared startup work intact.
    if (signal?.aborted) throw cancellationReason(signal)
    if (!this.#startupCurrent(marker)) return
    const pending = 'pending' in this.#startupLease ? this.#startupLease.pending : null
    if (!pending) return
    if (!signal) {
      await pending
      return
    }
    let onAbort: (() => void) | null = null
    try {
      await Promise.race([
        pending,
        new Promise<never>((_resolve, reject) => {
          onAbort = () => reject(cancellationReason(signal))
          signal.addEventListener('abort', onAbort, { once: true })
        }),
      ])
    } finally {
      if (onAbort) signal.removeEventListener('abort', onAbort)
    }
  }

  noteUnpreflighted(reason: string): void {
    if (this.#startupLease.phase !== 'available') return
    this.#startupState = Object.freeze({
      state: 'skipped',
      reason: reason.slice(0, 48),
      candidates: 0,
      selectedHost: null,
    })
  }

  async #runStartup(
    url: string,
    options: StartupOptions,
    controller: AbortController,
    marker: number,
  ): Promise<void> {
    const lease = this.#startupLease
    if (
      lease.phase === 'available' ||
      lease.phase === 'closed' ||
      lease.controller !== controller ||
      startupTransition(lease.phase, 'probe').reason !== 'accepted'
    )
      return
    lease.phase = 'probing'
    const current = () => this.#startupLease === lease && this.#marker === marker && !this.#disposed
    const results: ProbeResult[] = []
    const { startedTick, deadlineTick } = lease
    let timer: (() => void) | null = null
    let sealed = false,
      releaseReason = 'complete',
      remaining = options.candidates.length
    let resolveWindow!: () => void, rejectWindow!: (error: unknown) => void
    const completion = new Promise<void>((resolve, reject) => {
      resolveWindow = resolve
      rejectWindow = reject
    })
    const finish = (reason: string): void => {
      if (sealed) return
      sealed = true
      releaseReason = reason
      resolveWindow()
    }
    const aborted = (): void => finish('cancelled')
    const expire = (): void => {
      finish('deadline')
      controller.abort('startup-deadline')
    }
    const accepting = (): boolean => {
      if (sealed || !current()) return false
      const tick = readMonotonic(this.monotonicNow)
      if (tick === null || tick < startedTick) {
        finish('clock-invalid')
        controller.abort('clock-invalid')
        return false
      }
      if (tick >= deadlineTick) {
        expire()
        return false
      }
      return true
    }
    controller.signal.addEventListener('abort', aborted, { once: true })
    timer = this.scheduler.timeout(
      expire,
      Math.max(0, deadlineTick - (readMonotonic(this.monotonicNow) ?? deadlineTick)),
    )
    for (const candidate of options.candidates) {
      if (!accepting() || controller.signal.aborted) break
      void this.#probeStartup(candidate, options.demand, controller.signal).then(
        (result) => {
          if (!accepting()) return
          results.push(result)
          this.#startupState = Object.freeze({
            ...this.#startupState!,
          })
          if (
            result.valid &&
            startupDemandRatio(result.safeMbps ?? 0, this.routes.startupDemand(candidate)) >=
              ROUTE_HEADROOM &&
            accepting()
          )
            finish('qualified-early')
          else if (--remaining === 0) finish('complete')
        },
        (error: unknown) => {
          if (!accepting()) return
          sealed = true
          rejectWindow(error)
        },
      )
    }
    try {
      await completion
    } finally {
      sealed = true
      if (timer !== null) (timer as () => void)()
      controller.signal.removeEventListener('abort', aborted)
      controller.abort('startup-complete')
    }
    if (marker !== this.#marker) return
    if (releaseReason === 'clock-invalid') {
      this.#startupState = Object.freeze({
        ...this.#startupState,
        state: 'cancelled',
        reason: releaseReason,
      })
      return
    }
    for (const result of results)
      this.routes.noteStartupProbeResult(result.candidate, result.status)
    const valid = results.filter(
      (result) =>
        result.valid &&
        result.safeMbps !== null &&
        this.routes.startupDemand(result.candidate) !== null,
    )
    const qualified = valid.filter(
      (result) =>
        startupDemandRatio(result.safeMbps ?? 0, this.routes.startupDemand(result.candidate)) >=
        ROUTE_HEADROOM,
    )
    const budget = options.candidates[0]
      ? this.routes.completionBudget(
          options.candidates[0].context.representation,
          options.requestBytes ?? null,
          'probe-reader',
        )
      : null
    const { ranked, fastestValid, compare } = rankStartupResults(
      valid.map((result) => ({
        result,
        candidateOrder: options.candidates.indexOf(result.candidate),
        capacityConfidence: result.capacityConfidence,
        safeThroughputMbps: result.safeMbps,
        demandRatio:
          result.safeMbps === null
            ? null
            : startupDemandRatio(result.safeMbps, this.routes.startupDemand(result.candidate)),
        safePayloadMbps: result.safePayloadMbps,
        predictionTtfbMs: result.predictionTtfbMs,
      })),
      qualified,
      budget,
      this.now(),
    )
    const winner =
      ranked[0]?.candidate ??
      fastestValid ??
      this.routes.startupFallback(
        url,
        new Set(options.candidates.map((candidate) => candidate.host)),
      )
    const result = ranked.length
      ? ('adequate' as const)
      : valid.length
        ? ('insufficient' as const)
        : winner
          ? ('unverified' as const)
          : ('none' as const)
    const transition = startupTransition(lease.phase, result === 'none' ? 'exhausted' : result)
    if (!current() || transition.reason !== 'accepted') return
    const decision = winner
      ? this.routes.commitStartupChoice(
          url,
          winner,
          valid.length ? 'startup-preflight' : 'startup-inconclusive',
        )
      : this.routes.commitStartupChoice(url, null, 'startup-exhausted')
    if (!current()) return
    this.#startupQualifiedHosts = Object.freeze(
      [...valid].sort(compare).map((result) => result.candidate.host),
    )
    this.#startupState = Object.freeze({
      state: decision ? 'complete' : 'skipped',
      result,
      reason:
        releaseReason === 'qualified-early'
          ? releaseReason
          : valid.length
            ? 'measured'
            : 'inconclusive',
      candidates: options.candidates.length,
      selectedHost: decision?.host ?? null,
      elapsedMs: Math.max(0, (readMonotonic(this.monotonicNow) ?? startedTick) - startedTick),
      results: Object.freeze(
        results.slice(0, 3).map((result) =>
          Object.freeze({
            host: result.candidate.host,
            type: result.candidate.type,
            valid: result.valid,
            safeMbps: result.safeMbps,
            status: result.status,
            reason: result.reason,
          }),
        ),
      ),
    })
    for (const result of valid)
      if (result.candidate.cachedSafeMbps === null) {
        void this.routes
          .recordStartupSuccess(
            result.candidate,
            result.bytes,
            result.elapsedMs,
            result.ttfbMs,
            () => !this.#disposed && marker === this.#marker,
            result,
          )
          .catch(() => undefined)
      }
  }

  async #probeStartup(
    candidate: StartupCandidate,
    demand: PlaybackDemand,
    signal: AbortSignal,
  ): Promise<ProbeResult> {
    const limit =
      candidate.cachedSafeMbps !== null
        ? STARTUP_CACHED_REACHABILITY_BYTES
        : demand.highDemand
          ? 512 * 1024
          : 256 * 1024
    const result = await this.probe.read({
      url: candidate.url,
      host: candidate.host,
      limit,
      signal,
      completionReason: 'startup-sample-complete',
    })
    const rangeValid = probeResultUsable(candidate, result)
    const metrics = rangeValid
      ? this.routes.startupCapacity(
          candidate,
          candidate.cachedSafeMbps !== null
            ? null
            : {
                requestId: 'startup-preview',
                ...(result.timingBasis ? { timingBasis: result.timingBasis } : {}),
                at: this.now(),
                source: 'challenge',
                outcome: 'success',
                throughputMbps: (result.bytes * 8) / result.elapsedMs / 1000,
                ttfbMs: result.ttfbMs,
                failureKind: null,
                bytes: result.bytes,
                elapsedMs: result.elapsedMs,
              },
        )
      : null
    return evaluatedProbeResult(candidate, result, rangeValid, metrics)
  }

  tick(status: MeasurementStatus): void {
    if (this.#disposed) return
    this.#lastStatus = status
    const unsafe = this.#unsafeReason(status)
    if (this.#running && unsafe) {
      this.cancel(unsafe)
      this.#snapshot = Object.freeze({ ...this.#snapshot, state: 'cancelled', reason: unsafe })
      return
    }
    if (this.#running || this.#planning) return
    if (unsafe || status.progressObservation !== 'progress') {
      this.#snapshot = Object.freeze({
        ...this.#snapshot,
        state: 'waiting',
        reason: unsafe ?? 'awaiting-progress',
      })
      return
    }
    if (this.#failedAt !== null && this.now() - this.#failedAt < COOLDOWN_MS) return
    void this.#tryStart(status)
  }

  async #tryStart(status: MeasurementStatus): Promise<void> {
    if (!status.representation || !status.demand || this.#running || this.#planning) return
    const planning = {}
    this.#planning = planning
    this.#snapshot = Object.freeze({ ...this.#snapshot, state: 'waiting', reason: 'storage-lock' })
    const planningMarker = this.#marker
    const round: HealthRound = {
      id: this.ids?.next('challenge') ?? '',
      generation: null,
      priorityUnavailable: false,
    }
    let running: MeasurementWork | null = null
    try {
      let at = this.now()
      let first: CommittedChallenge | null = null,
        cursor = 0
      await this.meta.withLock((lock) => {
        if (planningMarker !== this.#marker || this.#planning !== planning) return
        const current = this.#lastStatus
        if (
          !current ||
          this.#unsafeReason(current) ||
          current.representation !== status.representation ||
          !current.demand
        )
          return
        at = this.now()
        const meta = this.meta.get()
        if (at - (Number(meta.lastChallengeAt) || 0) < COOLDOWN_MS) return
        cursor = Math.max(0, Number(meta.catalogCursor) || 0)
        first = this.#reserveChallenge(
          current,
          this.#preferNative,
          new Set(),
          cursor,
          lock,
          round,
          () => planningMarker === this.#marker && this.#planning === planning,
        )
        if (!first?.url) return
        if (
          planningMarker !== this.#marker ||
          this.#planning !== planning ||
          (this.routes.isCatalogOnly() && first.decision.routeType !== 'catalog-generated')
        )
          return
        this.meta.update({ lastChallengeAt: at, catalogCursor: nextCursor(cursor) })
      })
      if (planningMarker !== this.#marker || this.#planning !== planning) return
      const current = this.#lastStatus
      if (
        !current ||
        this.#unsafeReason(current) ||
        current.representation !== status.representation
      )
        return
      const planned = first as CommittedChallenge | null
      if (
        planned &&
        this.routes.isCatalogOnly() &&
        planned.decision.routeType !== 'catalog-generated'
      )
        return
      if (!planned?.url) {
        const cooldown = at - (Number(this.meta.get().lastChallengeAt) || 0) < COOLDOWN_MS
        this.#snapshot = Object.freeze({
          ...this.#snapshot,
          state: 'waiting',
          reason: cooldown ? 'cross-tab-cooldown' : 'no-stale-candidate',
        })
        return
      }
      this.#preferNative = !this.#preferNative
      const controller = new AbortController(),
        marker = this.#marker
      running = { controller, marker }
      this.#running = running
      await this.#runRound(planned, status, controller, marker, cursor, round)
    } catch {
      if (
        planningMarker === this.#marker &&
        this.#planning === planning &&
        (!running || (this.#running === running && !running.controller.signal.aborted))
      ) {
        this.#failedAt = this.now()
        this.#snapshot = Object.freeze({
          ...this.#snapshot,
          state: 'failed',
          reason: 'measurement-error',
        })
      }
    } finally {
      if (running && this.#running === running) this.#running = null
      if (this.#planning === planning) this.#planning = null
    }
  }

  #reserveChallenge(
    status: MeasurementStatus,
    preferNative: boolean,
    excluded: ReadonlySet<string>,
    cursor: number,
    lock: StorageLock | undefined,
    round: HealthRound,
    valid: () => boolean,
    allowNative = true,
  ): CommittedChallenge | null {
    if (!valid() || this.#unsafeReason(status) || !status.representation || !status.demand)
      return null
    const coordination = this.ids ? this.meta.coordination?.(lock) : null
    if (round.generation !== null && coordination && coordination.generation !== round.generation)
      return null
    if (coordination) round.generation ??= coordination.generation
    else round.priorityUnavailable = true
    const ordinary = () =>
      valid()
        ? this.routes.proposeChallenge(status.representation!, preferNative, excluded, cursor)
        : null
    let proposal = this.routes.proposeChallenge(
      status.representation,
      preferNative,
      excluded,
      cursor,
      coordination && !round.priorityUnavailable
        ? { claims: coordination.claims, allowNative }
        : undefined,
    )
    if (!proposal || (!allowNative && proposal.candidate.type === 'native-signed') || !valid())
      return null
    let claimed = false
    if (proposal.priorityStamp) {
      if (coordination && round.id && this.ids)
        try {
          claimed =
            this.meta.claimRevalidation?.(coordination.generation, {
              host: proposal.candidate.host,
              kind: proposal.candidate.kind,
              stamp: proposal.priorityStamp,
              claimId: this.ids.next('challenge'),
              roundId: round.id,
            }) === true
        } catch {
          claimed = false
        }
      if (!claimed) {
        round.priorityUnavailable = true
        proposal = ordinary()
      }
    }
    if (
      !proposal ||
      (!allowNative && proposal.candidate.type === 'native-signed') ||
      !valid() ||
      (proposal.priorityStamp !== null &&
        (round.generation === null || this.meta.coordinationCurrent?.(round.generation) !== true))
    )
      return null
    return this.routes.commitChallenge(proposal, claimed)
  }

  async #runRound(
    first: CommittedChallenge,
    status: MeasurementStatus,
    controller: AbortController,
    marker: number,
    cursor: number,
    round: HealthRound,
  ): Promise<void> {
    const context = first.context
    const handle =
      context && this.routes.isCatalogOnly()
        ? (this.rangeMetadata?.catalogSourceHandle(context.representation) ?? null)
        : null
    const totalBytes =
      context && handle ? (this.rangeMetadata?.rangeSize(context, handle) ?? null) : null
    const range: RoundRange | null =
      context && handle
        ? {
            identity: context,
            handle,
            sizeKnown: totalBytes !== null,
            startByte: probeStartByte(
              totalBytes,
              healthProbeLimit(status.demand!),
              totalBytes === null ? 0 : this.random(),
            ),
          }
        : null
    const excluded = new Set<string>()
    let catalogCount = 0,
      nativeCount = 0
    let next: CommittedChallenge | null = first
    for (let index = 0; index < 3 && next?.url && !controller.signal.aborted; index++) {
      const current = this.#lastStatus ?? status
      const unsafe = this.#unsafeReason(current)
      if (unsafe || marker !== this.#marker || current.representation !== status.representation) {
        controller.abort(unsafe ?? 'representation-changed')
        break
      }
      const applied: CommittedChallenge = next
      if (
        range &&
        (!this.rangeMetadata?.resolve(range.handle, range.identity) ||
          this.rangeMetadata.catalogSourceHandle(range.identity.representation) !== range.handle)
      ) {
        controller.abort('source-changed')
        break
      }
      if (applied.decision.host) excluded.add(applied.decision.host)
      if (applied.decision.routeType === 'native-signed') nativeCount++
      else catalogCount++
      this.#snapshot = Object.freeze({
        state: 'running',
        reason: 'candidate-' + (index + 1),
        // Preserve the injected clock read before publishing the running snapshot.
        host: (this.now(), applied.decision.host),
        range: {
          mode: range?.startByte ? ('middle' as const) : ('head' as const),
          sizeKnown: range?.sizeKnown ?? false,
        },
      })
      await this.#runCandidate(applied, status.demand!, controller, marker, range)
      if (
        index === 2 ||
        controller.signal.aborted ||
        marker !== this.#marker ||
        this.#running?.controller !== controller
      )
        break
      cursor = nextCursor(cursor)
      next = await this.meta.withLock((lock) => {
        const current = this.#lastStatus ?? status
        return this.#reserveChallenge(
          current,
          nativeCount === 0 && catalogCount >= 2,
          excluded,
          cursor,
          lock,
          round,
          () =>
            marker === this.#marker &&
            this.#running?.controller === controller &&
            !controller.signal.aborted &&
            current.representation === status.representation,
          nativeCount < 1,
        )
      })
      if (nativeCount >= 1 && next?.decision.routeType === 'native-signed') next = null
    }
    if (
      controller.signal.aborted &&
      marker === this.#marker &&
      this.#running?.controller === controller
    )
      this.#snapshot = Object.freeze({
        ...this.#snapshot,
        state: 'cancelled',
        reason: String(controller.signal.reason ?? 'cancelled').slice(0, 48),
      })
  }

  async #runCandidate(
    applied: CommittedChallenge,
    demand: PlaybackDemand,
    round: AbortController,
    marker: number,
    range: RoundRange | null,
  ): Promise<void> {
    // Retain the injected clock evaluation before demand and probe setup.
    this.now()
    const limit = healthProbeLimit(demand)
    const controller = new AbortController()
    const cancel = (): void => controller.abort(round.signal.reason)
    round.signal.addEventListener('abort', cancel, { once: true })
    const stopTimeout = this.scheduler.timeout(() => controller.abort('timeout'), TIMEOUT_MS)
    let result
    const source = range ? this.rangeMetadata?.resolve(range.handle, range.identity) : null
    const usesRange =
      !!source &&
      !!applied.url &&
      applied.decision.routeType === 'catalog-generated' &&
      mediaIdentity(source) === mediaIdentity(applied.url!)
    const startByte = usesRange ? range!.startByte : 0
    const workCurrent = (): boolean =>
      !this.#disposed &&
      marker === this.#marker &&
      this.#running?.controller === round &&
      !round.signal.aborted
    try {
      if (!applied.isCurrent()) {
        round.abort('source-changed')
        return
      }
      if (!this.isActuallyVisible()) {
        round.abort('hidden')
        return
      }
      if (!workCurrent() || controller.signal.aborted) return
      result = await this.probe.read({
        url: applied.url,
        host: applied.decision.host,
        limit,
        startByte,
        signal: controller.signal,
        completionReason: 'sample-complete',
      })
    } finally {
      stopTimeout()
      round.signal.removeEventListener('abort', cancel)
    }
    if (!workCurrent() || (controller.signal.aborted && controller.signal.reason !== 'timeout'))
      return
    if (
      usesRange &&
      range &&
      this.rangeMetadata?.resolve(range.handle, range.identity) &&
      this.rangeMetadata.catalogSourceHandle(range.identity.representation) === range.handle
    ) {
      if (result.status === 416)
        this.rangeMetadata.recordRangeSize(range.identity, range.handle, null)
      else if (result.directRange && result.range)
        this.rangeMetadata.recordRangeSize(range.identity, range.handle, result.range.totalBytes)
    }
    const { ok, failure } = classifyProbeOutcome(applied, result)
    const saved = await this.routes.recordChallenge(
      applied,
      result.bytes,
      result.elapsedMs,
      result.ttfbMs,
      ok ? 'success' : 'failure',
      failure,
      () => workCurrent() && applied.isCurrent() && workCurrent(),
      result,
    )
    if (!workCurrent()) return
    if (ok && !saved && !applied.isCurrent()) {
      round.abort('source-changed')
      return
    }
    if (!workCurrent()) return
    this.#snapshot = Object.freeze({
      state: saved ? 'complete' : 'failed',
      reason: saved
        ? 'sample-recorded'
        : ok
          ? 'measurement-error'
          : result.directRange
            ? 'short-response'
            : result.reason,
      host: applied.decision.host,
      range: {
        mode: startByte > 0 ? ('middle' as const) : ('head' as const),
        sizeKnown: !!result.range || (usesRange && range!.sizeKnown),
      },
    })
  }

  #unsafeReason(status: MeasurementStatus): string | null {
    if (status.disabled || this.settings?.get().disabled) return 'disabled'
    if (!status.generationActive || !status.representation || !status.demand)
      return 'no-representation'
    if (!status.visible || !this.isActuallyVisible()) return 'hidden'
    if (status.seeking) return 'seeking'
    if (status.recovering) return 'recovering'
    if (
      !['progress', 'duplicate', 'insufficient'].includes(status.progressObservation) ||
      !stableProgress(status.stableProgressTicks, status.stableProgressMs, 20)
    )
      return 'awaiting-progress'
    if (status.playableBufferSec < 30) return 'low-buffer'
    return null
  }
}
