import { stableProgress } from '../../domain/playback-progress.ts'
import {
  probeResultUsable,
  evaluatedProbeResult,
  rankStartupResults,
  classifyProbeOutcome,
  STARTUP_CACHED_REACHABILITY_BYTES,
  type ProbeResult,
} from './startup-evaluation.ts'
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
const LIMITED_PROBE_MS = 2000
const healthProbeLimit = (demand: PlaybackDemand): number =>
  demand.highDemand ? 768 * 1024 : 384 * 1024
const startupDemandRatio = (safeMbps: number, demand: PlaybackDemand | null): number =>
  safeMbps / (demand?.requiredMbps ?? Infinity)
const nextCursor = (cursor: number): number =>
  Number.isSafeInteger(cursor) && cursor >= 0 && cursor < Number.MAX_SAFE_INTEGER ? cursor + 1 : 0
const cancellationReason = (signal: AbortSignal): unknown =>
  'reason' in signal ? signal.reason : new DOMException('Aborted', 'AbortError')

/** A late body reader or storage lock cannot retain a cancelled probe slot. */
async function untilCancelled<T>(signal: AbortSignal, work: Promise<T>): Promise<T | null> {
  let stop!: () => void
  const cancelled = new Promise<null>((resolve) => {
    stop = () => resolve(null)
    if (signal.aborted) stop()
    else signal.addEventListener('abort', stop, { once: true })
  })
  try {
    return await Promise.race([work, cancelled])
  } finally {
    signal.removeEventListener('abort', stop)
  }
}

interface StartupWindow {
  readonly phase: 'probing'
  readonly controller: AbortController
  readonly pending: Promise<void>
  readonly startedTick: number
  readonly deadlineTick: number
}

interface MeasurementWork {
  readonly controller: AbortController
  readonly slow: boolean
}

interface HealthRound {
  readonly id: string
  readonly slow: boolean
  lastSent: CommittedChallenge | null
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
  #connection: AbortController | null = null
  #failedAt: number | null = null
  #planning: object | null = null
  #preferNative = false
  #marker = 0
  #lastStatus: MeasurementStatus | null = null
  #readingStartupSeeking = false
  #startupLease: { phase: 'available' | 'closed' } | StartupWindow = { phase: 'available' }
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

  #networkRevision = 0
  networkChanged(): void {
    if (this.#disposed) return
    this.#networkRevision++
    this.#startupQualifiedHosts = []
    const lease = this.#startupLease
    const running = this.#running
    this.#planning = null
    this.#running = null
    if (running) {
      this.#snapshot = Object.freeze({ state: 'cancelled', reason: 'network-changed', host: null })
      running.controller.abort('network-changed')
    }
    // A reachability check contributes no speed. Preserve its existing schedule and quota.
    if (lease.phase === 'probing') lease.controller.abort('network-changed')
  }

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
      state: lease.phase === 'probing' ? 'cancelled' : 'skipped',
      result: 'none',
      reason: lease.phase === 'probing' ? reason : 'budget-consumed',
      candidates: 0,
      selectedHost: null,
    })
    if (lease.phase === 'probing') lease.controller.abort(reason)
  }

  startupFallbackHosts(): readonly string[] {
    return this.#startupQualifiedHosts
  }
  cancel(reason: string): void {
    const running = this.#running
    const connection = this.#connection
    this.#planning = null
    this.#running = null
    this.#connection = null
    running?.controller.abort(reason)
    connection?.abort(reason)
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
    return (
      !this.#networkProtected() &&
      !this.#connection &&
      !this.#disposed &&
      marker === this.#marker &&
      this.#startupLease.phase !== 'closed'
    )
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
    const lease: StartupWindow = {
      phase: 'probing',
      controller,
      pending,
      startedTick,
      deadlineTick: startedTick + TIMEOUT_MS,
    }
    this.#startupLease = lease
    void this.#runStartup(url, options, lease, marker)
      .catch(() => {
        if (this.#startupLease === lease)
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
    else if (
      'pending' in this.#startupLease &&
      !this.#readingStartupSeeking &&
      this.#startupSeeking() &&
      !signal?.aborted &&
      this.#startupCurrent(marker)
    ) {
      // A new seek supersedes only our probes. Release all website requests to route normally.
      this.#closeStartup('seeking')
    }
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
    lease: StartupWindow,
    marker: number,
  ): Promise<void> {
    const networkRevision = this.#networkRevision
    const current = () => this.#startupCurrent(marker) && this.#startupLease === lease
    const results: ProbeResult[] = []
    const { controller, startedTick, deadlineTick } = lease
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
    if (!current()) return
    if (
      networkRevision !== this.#networkRevision ||
      controller.signal.reason === 'network-changed'
    ) {
      // Connectivity may change while startup is pending. Release this waiter using
      // the current legal pool without re-probing or reporting network exhaustion.
      const revision = this.#networkRevision
      const fallback = this.routes.startupFallback(url, new Set())
      if (!current() || revision !== this.#networkRevision) return
      const decision =
        fallback && this.routes.commitStartupChoice(url, fallback, 'startup-inconclusive')
      if (!current() || revision !== this.#networkRevision) return
      this.#startupState = Object.freeze({
        state: 'complete',
        result: decision ? 'unverified' : 'none',
        reason: 'network-changed',
        candidates: options.candidates.length,
        selectedHost: decision?.host ?? null,
      })
      return
    }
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
    if (!current()) return
    const decision = winner
      ? this.routes.commitStartupChoice(
          url,
          winner,
          valid.length ? 'startup-preflight' : 'startup-inconclusive',
        )
      : this.routes.commitStartupChoice(url, null, 'startup-exhausted')
    if (!current()) return
    if (
      result === 'none' &&
      options.candidates[0] &&
      (releaseReason === 'deadline' ||
        results.some((r) => r.reason === 'network' || r.reason === 'timeout'))
    ) {
      this.routes.startupDisconnected?.(options.candidates[0].context)
      if (this.#startupLease !== lease || marker !== this.#marker || this.#disposed) return
    }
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
            () => !this.#networkProtected() && !this.#disposed && marker === this.#marker,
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

  #networkProtected(): boolean {
    return (
      this.routes.networkProtected?.('video') === true ||
      this.routes.networkProtected?.('audio') === true
    )
  }

  #connectionAllowed(status: MeasurementStatus): boolean {
    return (
      status.generationActive &&
      status.visible &&
      !status.disabled &&
      !this.settings?.get().disabled &&
      this.isActuallyVisible() &&
      status.playbackCurrent?.() !== false
    )
  }

  async #checkConnection(status: MeasurementStatus): Promise<void> {
    const controller = new AbortController(),
      marker = this.#marker
    this.#connection = controller
    const started = readMonotonic(this.monotonicNow)
    let stop: (() => void) | undefined
    let accepted = false
    const owned = () =>
      this.#connection === controller && !this.#disposed && marker === this.#marker
    const valid = () => {
      if (!owned() || !this.#connectionAllowed(status) || !this.#networkProtected()) return false
      const tick = readMonotonic(this.monotonicNow)
      return (
        started !== null &&
        tick !== null &&
        tick >= started &&
        tick - started < LIMITED_PROBE_MS &&
        !controller.signal.aborted &&
        owned()
      )
    }
    let host: string | null = null
    try {
      if (!valid()) return
      const candidate = this.routes.networkProbe?.()
      if (!candidate || !candidate.isCurrent() || !valid()) return
      host = candidate.host
      const limit = STARTUP_CACHED_REACHABILITY_BYTES
      this.#snapshot = Object.freeze({ state: 'running', reason: 'connection-check', host })
      stop = this.scheduler.timeout(() => controller.abort('timeout'), LIMITED_PROBE_MS)
      if (!valid() || !candidate.isCurrent() || !owned()) return
      const result = await untilCancelled(
        controller.signal,
        this.probe.read({
          url: candidate.url,
          host,
          limit,
          signal: controller.signal,
          completionReason: 'connection-check-complete',
        }),
      )
      if (
        result?.status === 206 &&
        result.directRange &&
        result.payloadValid === true &&
        result.bytes === limit &&
        result.receivedBytes === limit &&
        result.range?.startByte === 0 &&
        result.range.endByte === limit - 1 &&
        Number.isSafeInteger(result.range.totalBytes) &&
        result.range.totalBytes >= limit &&
        candidate.isCurrent() &&
        valid()
      )
        accepted = (await untilCancelled(controller.signal, candidate.accept(valid))) === true
    } catch {
      // A rejected read or unavailable shared control cannot establish connectivity.
    } finally {
      stop?.()
      if (owned()) {
        this.#connection = null
        this.#snapshot = Object.freeze({
          state: accepted ? 'complete' : host ? 'failed' : 'waiting',
          reason: accepted
            ? 'connection-restored'
            : host
              ? 'connection-unavailable'
              : 'network-protected',
          host,
        })
      }
    }
  }

  tick(status: MeasurementStatus): void {
    if (this.#disposed) return
    this.#lastStatus = status
    if (this.#networkProtected()) {
      if (this.#running || this.#planning) this.cancel('network-protected')
      if (this.#startupLease.phase === 'probing') this.#closeStartup('network-protected')
      if (!this.#connectionAllowed(status)) {
        this.cancel('playback-inactive')
        this.#snapshot = Object.freeze({
          state: 'waiting',
          reason: 'network-protected',
          host: null,
        })
      } else if (!this.#connection && !this.#disposed && this.#lastStatus === status)
        void this.#checkConnection(status)
      return
    }
    if (this.#connection) this.cancel('network-ended')
    const slow =
      this.#running?.slow ?? (status.playableBufferSec >= 12 && status.playableBufferSec < 30)
    const unsafe = this.#unsafeReason(status, slow, !!this.#running)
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
    void this.#tryStart(status, slow)
  }

  async #tryStart(status: MeasurementStatus, slow: boolean): Promise<void> {
    if (!status.representation || !status.demand || this.#running || this.#planning) return
    const planning = {}
    this.#planning = planning
    const planningMarker = this.#marker
    const owns = () => planningMarker === this.#marker && this.#planning === planning
    const round: HealthRound = {
      id: this.ids?.next('challenge') ?? '',
      slow,
      lastSent: null,
      generation: null,
      priorityUnavailable: false,
    }
    try {
      // A live read can only skip work. A positive decision still requires the shared lock.
      if (this.now() - this.meta.get().lastChallengeAt < COOLDOWN_MS) {
        if (owns())
          this.#snapshot = Object.freeze({
            ...this.#snapshot,
            state: 'waiting',
            reason: 'cross-tab-cooldown',
          })
        return
      }
      if (!owns()) return
      this.#snapshot = Object.freeze({
        ...this.#snapshot,
        state: 'waiting',
        reason: 'storage-lock',
      })
      const plan = await this.meta.withLock((lock) => {
        const current = this.#lastStatus
        if (!owns() || !current || current.representation !== status.representation) return
        const at = this.now()
        const previous = this.meta.get()
        if (at - previous.lastChallengeAt < COOLDOWN_MS) return 'cross-tab-cooldown' as const
        const cursor = previous.catalogCursor
        const first = this.#reserveChallenge(
          current,
          this.#preferNative,
          new Set(),
          cursor,
          lock,
          round,
          owns,
        )
        if (!first?.url) return 'no-stale-candidate' as const
        if (
          !owns() ||
          (this.routes.isCatalogOnly() && first.decision.routeType !== 'catalog-generated')
        )
          return
        this.meta.update({ lastChallengeAt: at, catalogCursor: nextCursor(cursor) })
        return { first, previous, at, cursor }
      })
      if (!owns() || !plan) return
      if (typeof plan === 'string') {
        this.#snapshot = Object.freeze({ ...this.#snapshot, state: 'waiting', reason: plan })
        return
      }
      const { first, previous, at, cursor } = plan
      if (this.routes.isCatalogOnly() && first.decision.routeType !== 'catalog-generated') return
      const controller = new AbortController()
      this.#running = { controller, slow }
      await this.#runRound(first, status, controller, planningMarker, cursor, round)
      const generation = round.generation
      if (round.lastSent || !generation || !owns()) return
      // Only undo this exact unsent reservation. Never roll back a peer or a priority claim.
      await this.meta.withLock((lock) => {
        if (
          !lock?.exclusive ||
          !owns() ||
          !first.isCurrent() ||
          !this.meta.coordinationCurrent?.(generation)
        )
          return
        const current = this.meta.get()
        if (
          current.lastChallengeAt !== at ||
          current.catalogCursor !== nextCursor(cursor) ||
          !owns()
        )
          return
        this.meta.update(previous)
        first.releaseUnsent()
      })
    } catch {
      // Stopping the probe does not detach the storage work. A reset does.
      if (owns()) {
        this.#failedAt = this.now()
        this.#snapshot = Object.freeze({
          ...this.#snapshot,
          state: 'failed',
          reason: 'measurement-error',
        })
      }
    } finally {
      if (owns()) {
        this.#running = null
        this.#planning = null
      }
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
    if (
      !valid() ||
      this.#unsafeReason(status, round.slow) ||
      !status.representation ||
      !status.demand ||
      (round.slow && lock?.exclusive !== true)
    )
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
    const limit = round.slow ? 2 : 3
    for (let index = 0; index < limit && next?.url && !controller.signal.aborted; index++) {
      const current = this.#lastStatus ?? status
      const unsafe = this.#unsafeReason(current, round.slow)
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
        reason: (round.slow ? 'slow-candidate-' : 'candidate-') + (index + 1),
        // Preserve the injected clock read before publishing the running snapshot.
        host: (this.now(), applied.decision.host),
        range: {
          mode: range?.startByte ? ('middle' as const) : ('head' as const),
          sizeKnown: range?.sizeKnown ?? false,
        },
      })
      await this.#runCandidate(applied, status.demand!, controller, marker, range, round)
      if (
        index + 1 === limit ||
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
    ) {
      // A previous dispatch has already spent the shared quota. Release only
      // the unused local attempt for the next station.
      if (round.lastSent && next && next !== round.lastSent) next.releaseUnsent()
      this.#snapshot = Object.freeze({
        ...this.#snapshot,
        state: 'cancelled',
        reason: String(controller.signal.reason ?? 'cancelled').slice(0, 48),
      })
    }
  }

  async #runCandidate(
    applied: CommittedChallenge,
    demand: PlaybackDemand,
    round: AbortController,
    marker: number,
    range: RoundRange | null,
    health: HealthRound,
  ): Promise<void> {
    const { slow } = health
    // Retain the injected clock evaluation before demand and probe setup.
    this.now()
    const limit = healthProbeLimit(demand)
    const controller = new AbortController()
    const cancel = (): void => controller.abort(round.signal.reason)
    round.signal.addEventListener('abort', cancel, { once: true })
    const started = readMonotonic(this.monotonicNow)
    const stopTimeout = this.scheduler.timeout(
      () => controller.abort('timeout'),
      slow ? LIMITED_PROBE_MS : TIMEOUT_MS,
    )
    let result
    const source = range ? this.rangeMetadata?.resolve(range.handle, range.identity) : null
    const usesRange =
      !!source &&
      !!applied.url &&
      applied.decision.routeType === 'catalog-generated' &&
      mediaIdentity(source) === mediaIdentity(applied.url!)
    const startByte = usesRange ? range!.startByte : 0
    const owned = (): boolean =>
      !this.#disposed &&
      marker === this.#marker &&
      this.#running?.controller === round &&
      !round.signal.aborted
    const workCurrent = (): boolean =>
      (slow
        ? !!this.#lastStatus && !this.#unsafeReason(this.#lastStatus, true, true)
        : !this.#networkProtected()) && owned()
    try {
      // Recheck the launch threshold once. The lower threshold applies only in flight.
      const reason = this.#lastStatus
        ? this.#unsafeReason(this.#lastStatus, slow)
        : 'no-representation'
      if (reason || (slow && started === null)) {
        round.abort(reason ?? 'monotonic-unavailable')
        return
      }
      // The live buffer read can revoke the selected route or the entire round.
      if (!applied.isCurrent() || !owned() || controller.signal.aborted) {
        round.abort('source-changed')
        return
      }
      if (!health.lastSent) this.#preferNative = !this.#preferNative
      health.lastSent = applied
      const pending = this.probe.read({
        url: applied.url,
        host: applied.decision.host,
        limit,
        startByte,
        signal: controller.signal,
        completionReason: 'sample-complete',
      })
      result = slow ? await untilCancelled(controller.signal, pending) : await pending
    } finally {
      stopTimeout()
      round.signal.removeEventListener('abort', cancel)
    }
    if (!workCurrent() || (controller.signal.aborted && controller.signal.reason !== 'timeout'))
      return
    if (!result) {
      if (workCurrent())
        this.#snapshot = Object.freeze({ ...this.#snapshot, state: 'failed', reason: 'timeout' })
      return
    }
    if (slow) {
      const end = readMonotonic(this.monotonicNow)
      if (
        started === null ||
        end === null ||
        end < started ||
        end - started >= LIMITED_PROBE_MS ||
        controller.signal.aborted
      ) {
        if (workCurrent())
          this.#snapshot = Object.freeze({ ...this.#snapshot, state: 'failed', reason: 'timeout' })
        return
      }
    }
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
      { ...result, startedTick: started },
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

  #unsafeReason(status: MeasurementStatus, slow = false, inFlight = false): string | null {
    if (this.#networkProtected()) return 'network-protected'
    if (status.disabled || this.settings?.get().disabled) return 'disabled'
    if (!status.generationActive || !status.representation || !status.demand)
      return 'no-representation'
    if (!status.visible || !this.isActuallyVisible()) return 'hidden'
    if (status.seeking) return 'seeking'
    if (status.recovering) return 'recovering'
    if (
      !['progress', 'duplicate', 'insufficient'].includes(status.progressObservation) ||
      !stableProgress(status.stableProgressTicks, status.stableProgressMs, slow ? 5 : 20)
    )
      return 'awaiting-progress'
    if (
      !Number.isFinite(status.playableBufferSec) ||
      status.playableBufferSec < (slow ? (inFlight ? 10 : 12) : 30)
    )
      return 'low-buffer'
    if (
      slow &&
      ((!inFlight && status.playableBufferSec >= 30) ||
        status.playbackCurrent?.(inFlight ? 10 : 12) === false ||
        !this.routes.slowChallengeNeeded?.(status.representation))
    )
      return 'slow-challenge-not-needed'
    return null
  }
}
