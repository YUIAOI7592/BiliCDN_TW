import {
  stallProgressTransition,
  type StallProgress,
  samplePlaybackProgress,
  stableProgress,
  type ProgressState,
  type ProgressObservation,
} from '../../domain/playback-progress.ts'
import { type VideoSnapshot, type PlayerControlSnapshot } from './player-contracts.ts'
import { isDeadVideoCore, stallFallbackDelay, stallReloadDelay } from './recovery-timing.ts'
import { type SchedulerPort } from '../scheduler-contracts.ts'
import { type EarlyRetryPort } from '../routing/early-retry-contracts.ts'
import { controlPlaybackDemand, type PlaybackDemand } from '../../domain/playback-demand.ts'
import { readMonotonic } from '../../domain/measurement-time.ts'
import {
  type MonitorPort,
  type MonitorRoutes,
  type MonitorPlayerPort,
  type MonitorSessionPort,
  type MonitorVaultPort,
  type MonitorMeasurementPort,
  type MonitorRecoveryPort,
  type MonitorSnapshot,
} from './monitor-contracts.ts'
interface PlaybackReading {
  readonly session: ReturnType<MonitorSessionPort['get']>
  readonly request: ReturnType<MonitorRoutes['latestRequested']>
  readonly sampledTick: number | null
  readonly playbackRevision: number
  readonly video: VideoSnapshot
  readonly controls: PlayerControlSnapshot
  readonly now: number
  readonly disabled: boolean
  readonly visible: boolean
}
interface PlaybackObservation {
  readonly sampleActive: boolean
  readonly progress: boolean
  readonly advanced: boolean
  readonly waitForNetwork: boolean
}
interface StallEpisode {
  readonly id: number
  readonly startedAt: number
  readonly userRevision: number
  readonly mediaId: number
  targetSec: number
  longSeek: boolean
  seekRevision: number
  request: ReturnType<MonitorRoutes['latestRequested']>
  fallback: 'available' | 'submitted'
  action: 'waiting' | 'armed' | 'spent'
  progress: StallProgress
  readonly reloadCount: number
}

export class PlayerMonitor implements MonitorPort {
  #timer: (() => void) | null = null
  #progress: ProgressState = { baseline: null, ticks: 0, elapsedMs: 0 }
  #observation: ProgressObservation = 'insufficient'
  #stallTicks = 0
  #awaitingConnection = false
  #lastRecoveryAt = 0
  #manifestTick = 0
  #manifestReady = false
  #startupRescue:
    { phase: 'available' } | { phase: 'waiting'; qualification: string } | { phase: 'committed' } =
    { phase: 'available' }
  #startupObservedProgress = false
  #startupRescueState: MonitorSnapshot['startupRescue']['state'] = 'watching'
  #snapshot: MonitorSnapshot
  #controls: PlayerControlSnapshot | null = null
  #stall: StallEpisode | null = null
  #stallSerial = 0
  #failedStall: { readonly userRevision: number; readonly mediaId: number } | null = null
  #listeners = new Set<(snapshot: MonitorSnapshot) => void>()

  constructor(
    private readonly player: MonitorPlayerPort,
    private readonly session: MonitorSessionPort,
    private readonly settings: {
      get(): {
        readonly disabled: boolean
        readonly fixedHost?: string | null
        readonly considerNativeSources?: boolean
      }
    },
    private readonly vault: MonitorVaultPort,
    private readonly routes: MonitorRoutes,
    private readonly measurement: MonitorMeasurementPort,
    private readonly recovery: MonitorRecoveryPort,
    private readonly isVisible: () => boolean,
    private readonly now: () => number,
    private readonly scheduler: SchedulerPort,
    private readonly earlyRetry?: EarlyRetryPort,
    private readonly monotonicNow: () => number | null = () => null,
  ) {
    this.#snapshot = Object.freeze({
      video: player.snapshot(),
      stableProgressTicks: 0,
      stableProgressMs: 0,
      progressObservation: 'insufficient',
      recoveryActive: false,
      watchdog: 'no-video',
      stallTicks: 0,
      startupRescue: { state: 'watching' as const, ageSec: 0 },
    })
  }

  start(): void {
    if (this.#timer === null) {
      this.#timer = this.scheduler.interval(() => this.tick(), 1000)
      this.tick()
    }
  }
  stop(): void {
    this.earlyRetry?.cancel('monitor-stop')
    this.#timer?.()
    this.#timer = null
    this.#endStall()
    this.measurement.cancel('monitor-stop')
  }
  reset(): void {
    this.earlyRetry?.reset()
    this.#progress = { baseline: null, ticks: 0, elapsedMs: 0 }
    this.#observation = 'insufficient'
    this.#stallTicks = 0
    this.#awaitingConnection = false
    this.#lastRecoveryAt = 0
    this.#manifestTick = 0
    this.#manifestReady = false
    this.#startupRescue = { phase: 'available' }
    this.#startupObservedProgress = false
    this.#startupRescueState = 'watching'
    this.#endStall()
    this.#controls = null
    this.#failedStall = null
  }
  snapshot(): MonitorSnapshot {
    return this.#snapshot
  }
  dispose(): void {
    this.stop()
    this.#listeners.clear()
  }
  subscribe(listener: (snapshot: MonitorSnapshot) => void): () => void {
    this.#listeners.add(listener)
    return () => this.#listeners.delete(listener)
  }

  tick(): void {
    const reading: PlaybackReading = {
      session: this.session.get(),
      request: this.routes.latestRequested('video'),
      sampledTick: readMonotonic(this.monotonicNow),
      playbackRevision: this.player.playbackRevision?.() ?? 0,
      video: this.player.snapshot(),
      controls: this.player.controls(),
      now: this.now(),
      disabled: this.settings.get().disabled,
      visible: this.isVisible(),
    }
    const observation = this.#sampleProgress(reading)
    const { active, ownedReload } = this.#advanceStall(reading, observation)
    const firstMediaAt = this.routes.firstMediaAt('video')
    const watchdog = this.#observeWatchdog(reading, observation, ownedReload)
    const { video, controls, now, disabled, visible } = reading
    if (
      !this.#stall &&
      !observation.waitForNetwork &&
      !this.routes.networkRestored?.('video') &&
      !this.#failedStall &&
      !this.recovery.isRecovering() &&
      !controls.dragging &&
      !disabled &&
      visible &&
      watchdog === 'recovering' &&
      this.#observation === 'stalled' &&
      (this.#startupObservedProgress || !firstMediaAt) &&
      now - this.#lastRecoveryAt >= 30_000
    ) {
      const state = this.session.get(),
        rep = state.representation
      if (rep) {
        this.routes.recover(
          rep,
          this.#demand(video),
          'watchdog',
          state.affinity?.host ?? null,
          this.routes.latestRequested('video')?.expectedBytes ?? null,
        )
        this.#lastRecoveryAt = now
      }
    }
    const startupAge = this.#observeStartup(reading, firstMediaAt, observation.waitForNetwork)
    this.#notifyPlayback(reading, observation.sampleActive)
    this.#publishSnapshot(reading, active, watchdog, startupAge)
  }

  #sampleProgress(reading: PlaybackReading): PlaybackObservation {
    const { video, controls, disabled, visible, session, request, sampledTick } = reading
    this.routes.observePlaybackRate(video.available ? video.playbackRate : 0)
    if (!this.#manifestReady || this.#manifestTick++ % 5 === 0)
      this.#manifestReady = this.player.syncManifest()
    const sample = {
      ...controls,
      at: sampledTick,
      position: video.currentTime,
      frames: video.frames,
      seeking: video.seeking,
      active:
        !disabled &&
        visible &&
        video.available &&
        !video.paused &&
        !video.ended &&
        !video.mediaError &&
        !controls.dragging,
      playbackRevision: this.player.playbackRevision?.() ?? 0,
      generation: session.generation,
      epoch: session.epoch,
      representation: request?.representation ?? session.representation,
    }
    const previouslyStalled = this.#observation === 'stalled'
    const sampled = samplePlaybackProgress(this.#progress, sample)
    this.#progress = sampled.next
    this.#observation = sampled.observation
    const { advanced } = sampled
    const progress = sampled.observation === 'progress' || sampled.observation === 'gap-progress'
    if (progress) {
      this.#startupObservedProgress = true
      if (this.#startupRescue.phase !== 'committed') this.#startupRescueState = 'not-needed'
    }
    if (sample.active && previouslyStalled && this.#observation === 'stalled')
      this.routes.networkStalled?.('video')
    if (
      sample.active &&
      this.#controls &&
      controls.userRevision !== this.#controls.userRevision &&
      (this.#snapshot.video.paused || controls.seekRevision !== this.#controls.seekRevision)
    )
      this.routes.retryConnection?.()
    // Allow the site one observation after reconnect to advance naturally.
    const protectedVideo = this.routes.networkProtected?.('video') === true
    const waitForNetwork = protectedVideo || (this.#awaitingConnection && !progress)
    this.#awaitingConnection = protectedVideo
    return { sampleActive: sample.active, progress, advanced, waitForNetwork }
  }

  #notifyPlayback(reading: PlaybackReading, sampleActive: boolean): void {
    const { video, controls, disabled, visible, playbackRevision, sampledTick } = reading
    const demand = this.#demand(video)
    this.measurement.tick({
      generationActive: true,
      representation: this.session.get().representation,
      demand,
      stableProgressTicks: this.#progress.ticks,
      stableProgressMs: this.#progress.elapsedMs,
      progressObservation: this.#observation,
      playableBufferSec: video.playableBufferSec,
      visible,
      seeking: video.seeking || controls.dragging,
      recovering: this.recovery.isRecovering(),
      disabled,
      playbackCurrent: (minimumBufferSec) => {
        if (!sampleActive) return false
        const current = this.player.snapshot(),
          owner = this.player.controls(),
          session = this.session.get()
        return (
          current.available &&
          !current.paused &&
          !current.ended &&
          !current.mediaError &&
          (minimumBufferSec === undefined ||
            (!current.seeking &&
              current.playableBufferSec >= minimumBufferSec &&
              current.playbackRate === video.playbackRate)) &&
          !owner.dragging &&
          owner.mediaId === controls.mediaId &&
          owner.userRevision === controls.userRevision &&
          owner.seekRevision === controls.seekRevision &&
          owner.coreId === controls.coreId &&
          session.epoch === reading.session.epoch &&
          session.generation === reading.session.generation &&
          session.representation === reading.session.representation &&
          (this.player.playbackRevision?.() ?? 0) === playbackRevision
        )
      },
    })
    const retrySettings = this.settings.get()
    if (this.routes.networkProtected?.('video') || this.routes.networkProtected?.('audio'))
      this.earlyRetry?.cancel('network-protected')
    else
      this.earlyRetry?.tick({
        disabled,
        catalogOnly: !retrySettings.considerNativeSources,
        fixedHost: !!retrySettings.fixedHost,
        visible,
        recovering: this.recovery.isRecovering(),
        stallPending: !!this.#stall && this.#stall.progress.phase !== 'stable-retained',
        progressObservation: this.#observation,
        sampledTick,
        stableProgressTicks: this.#progress.ticks,
        stableProgressMs: this.#progress.elapsedMs,
        video,
        controls,
        demand,
      })
  }

  #advanceStall(
    { video, controls, now, disabled, visible }: PlaybackReading,
    { progress, waitForNetwork }: PlaybackObservation,
  ): { readonly active: boolean; readonly ownedReload: boolean } {
    // If playback relapses while confirming natural progress, prepare from the
    // new position. The episode keeps its original deadline and fallback quota.
    if (
      this.#stall?.action === 'armed' &&
      (waitForNetwork ||
        (this.#observation === 'stalled' && this.#stall.progress.phase !== 'stalled')) &&
      this.#stall.reloadCount === this.recovery.snapshot().reloadCount
    ) {
      this.recovery.cancelStall(this.#stall.id)
      this.#stall.action = 'waiting'
    }
    // An existing action owns its terminal deadline. Settle it before a paused
    // SDK transition can make the monitor cancel the same action generically.
    const recoveryTicked =
      !disabled && this.#stall?.action === 'armed' && this.recovery.isRecovering()
    if (recoveryTicked) this.recovery.tick(video)
    if (
      this.#stall?.action === 'armed' &&
      !this.recovery.isRecovering() &&
      this.recovery.snapshot().reloadCount > this.#stall.reloadCount &&
      ['failed', 'breaker', 'recovered-paused'].includes(this.recovery.snapshot().state)
    ) {
      this.#failedStall = { userRevision: this.#stall.userRevision, mediaId: this.#stall.mediaId }
    }
    if (
      (progress &&
        stableProgress(this.#progress.ticks, this.#progress.elapsedMs, 10) &&
        video.playableBufferSec >= 10) ||
      (this.#failedStall &&
        (this.#failedStall.userRevision !== controls.userRevision ||
          this.#failedStall.mediaId !== controls.mediaId))
    )
      this.#failedStall = null
    const ownedReload =
      !!this.#stall && this.recovery.ongoingStallReload(this.#stall.id, video, controls)
    const active =
      !disabled &&
      visible &&
      video.available &&
      (!video.paused || ownedReload) &&
      !video.ended &&
      !video.mediaError &&
      !controls.dragging
    if (active && progress && this.#stall) this.#stall.targetSec = video.currentTime
    if (!active) this.#endStall()
    else if (this.#observation === 'progress') {
      if (this.#stall) {
        const stall = this.#stall
        const transition = stallProgressTransition(
          stall.progress,
          'progress',
          video.playableBufferSec,
          this.#progress.elapsedMs,
        )
        stall.progress = transition.next
        if (transition.complete) this.#endStall()
      }
    } else if (
      !ownedReload &&
      this.#observation === 'stalled' &&
      (this.#startupObservedProgress || video.seeking || controls.pendingSeekGoal)
    )
      this.#observeStall(video, controls, now, !waitForNetwork, true)
    else if (
      this.#stall &&
      ['gap-progress', 'clock-invalid', 'owner-changed'].includes(this.#observation)
    ) {
      this.#stall.progress = { phase: 'settling', ticks: 0 }
      if (this.#observation === 'owner-changed' && !ownedReload)
        this.#observeStall(video, controls, now, false)
    }
    if (!disabled && !recoveryTicked) this.recovery.tick(video)
    if (this.#stall?.action === 'armed' && !this.recovery.isRecovering()) {
      const result = this.recovery.snapshot()
      this.#stall.action =
        recoveryTicked &&
        result.state === 'recovered' &&
        result.reloadCount === this.#stall.reloadCount
          ? 'waiting'
          : 'spent'
    }
    return { active, ownedReload }
  }

  #observeWatchdog(
    { video, controls, now }: PlaybackReading,
    { progress, advanced }: PlaybackObservation,
    ownedReload: boolean,
  ): MonitorSnapshot['watchdog'] {
    const fallbackAfter = stallFallbackDelay(this.#stall?.longSeek)
    let watchdog: MonitorSnapshot['watchdog']
    if (!video.available) watchdog = 'no-video'
    else if (controls.dragging) watchdog = 'seek-grace'
    else if (progress) watchdog = 'healthy'
    else if (ownedReload) watchdog = 'recovering'
    else if (video.paused || video.ended) watchdog = 'paused'
    else if (this.#observation !== 'stalled') return 'observing'
    else if (video.seeking && (!this.#stall || now - this.#stall.startedAt < fallbackAfter))
      watchdog = 'seek-grace'
    else if (this.#stall && now - this.#stall.startedAt >= fallbackAfter) {
      this.#stallTicks = Math.floor((now - this.#stall.startedAt) / 1000)
      return 'recovering'
    } else if (video.bufferedToEnd) watchdog = 'buffered-to-end'
    else if (advanced || video.playableBufferSec >= 2 || video.readyState >= 3) watchdog = 'healthy'
    else {
      this.#stallTicks++
      return this.#stallTicks >= 6 ? 'recovering' : 'low-buffer'
    }
    this.#stallTicks = 0
    return watchdog
  }

  #observeStartup(
    { video, controls, now, disabled, visible }: PlaybackReading,
    firstMediaAt: number,
    waitForNetwork: boolean,
  ): number {
    const startupAge = firstMediaAt ? Math.max(0, now - firstMediaAt) : 0
    if (
      !waitForNetwork &&
      !controls.dragging &&
      !disabled &&
      visible &&
      firstMediaAt &&
      startupAge >= 15_000 &&
      this.#observation === 'stalled' &&
      this.#startupRescue.phase !== 'committed' &&
      !this.#startupObservedProgress &&
      video.available &&
      !video.paused &&
      !video.seeking &&
      !video.ended &&
      !video.mediaError &&
      video.playableBufferSec < 1 &&
      !this.recovery.isRecovering()
    ) {
      const requested = this.routes.latestRequested('video')
      if (
        requested?.representation &&
        requested.epoch === this.session.get().epoch &&
        requested.generation === this.session.get().generation &&
        this.routes.recoveryEligible(requested)
      ) {
        if (this.routes.networkRestored?.('video') && this.routes.recoveryEligible(requested)) {
          this.#startupRescue = { phase: 'committed' }
          this.#startupRescueState = 'fallback-submitted'
          this.recovery.armStartupFailure(video)
          return startupAge
        }
        const qualification = [
          requested.generation,
          requested.epoch,
          requested.representation,
          requested.authorityRevision,
          requested.routePolicyRevision,
          requested.targetHost,
          this.vault.groupSummary(requested.representation)?.routeCount ?? 0,
        ].join(':')
        if (
          this.#startupRescue.phase === 'waiting' &&
          this.#startupRescue.qualification === qualification
        )
          return startupAge
        if (!this.routes.recoveryEligible(requested)) return startupAge
        this.#startupRescue = { phase: 'waiting', qualification }
        const fallback = this.routes.recoverStartup(
          requested.representation,
          this.#demand(video),
          requested.targetHost,
          this.measurement.startupFallbackHosts?.() ?? [],
          'cold-start-fallback',
        )
        this.#startupRescueState = fallback ? 'fallback-submitted' : 'no-alternative'
        if (fallback) {
          this.#startupRescue = { phase: 'committed' }
          this.recovery.armStartupFailure(video)
        }
      }
    }
    return startupAge
  }

  #publishSnapshot(
    reading: PlaybackReading,
    active: boolean,
    watchdog: MonitorSnapshot['watchdog'],
    startupAge: number,
  ): void {
    const { video, controls, session, request, sampledTick, playbackRevision } = reading
    const routingPlayback =
      sampledTick !== null &&
      playbackRevision === (this.player.playbackRevision?.() ?? 0) &&
      Number.isFinite(video.playbackRate) &&
      video.playbackRate > 0 &&
      !reading.disabled &&
      reading.visible &&
      video.available &&
      !video.paused &&
      !video.seeking &&
      !video.ended &&
      !video.mediaError &&
      !controls.dragging &&
      request &&
      session === this.session.get() &&
      session.representation === request.representation
        ? {
            generation: request.generation,
            epoch: request.epoch,
            representation: request.representation,
            routePolicyRevision: request.routePolicyRevision,
            ...(request.authorityRevision !== undefined
              ? { authorityRevision: request.authorityRevision }
              : {}),
            ...(request.selectionRevision !== undefined
              ? { selectionRevision: request.selectionRevision }
              : {}),
            sampledAt: reading.now,
            sampledTick,
            playbackRate: video.playbackRate,
            bufferAheadSec: video.bufferAheadSec,
            stablePlayback:
              active &&
              watchdog === 'healthy' &&
              !this.recovery.isRecovering() &&
              stableProgress(this.#progress.ticks, this.#progress.elapsedMs, 10),
            playbackRevision,
            playableBufferSec: video.playableBufferSec,
          }
        : null
    this.#controls = controls
    if (!active) {
      this.#progress = { ...this.#progress, ticks: 0, elapsedMs: 0 }
    }
    this.#snapshot = Object.freeze({
      video,
      routingPlayback,
      stableProgressTicks: this.#progress.ticks,
      stableProgressMs: this.#progress.elapsedMs,
      progressObservation: this.#observation,
      watchdog,
      recoveryActive: this.recovery.isRecovering(),
      stallTicks: this.#stallTicks,
      stall: this.#stall
        ? Object.freeze({
            id: this.#stall.id,
            phase: this.#stall.progress.phase,
            action: this.#stall.action,
            startedAt: this.#stall.startedAt,
            reloadAt: this.#stall.startedAt + stallReloadDelay(this.#stall.longSeek),
            fallbackAvailable: this.#stall.fallback === 'available',
          })
        : null,
      startupRescue: { state: this.#startupRescueState, ageSec: Math.floor(startupAge / 1000) },
    })
    for (const listener of this.#listeners) listener(this.#snapshot)
  }

  #endStall(): void {
    if (this.#stall) this.recovery.cancelStall(this.#stall.id)
    this.#stall = null
  }

  #observeStall(
    video: VideoSnapshot,
    controls: PlayerControlSnapshot,
    now: number,
    canConfirm = true,
    canStart = false,
  ): void {
    if (this.#failedStall) return
    const requested = this.routes.latestRequested('video'),
      state = this.session.get()
    if (
      this.#stall &&
      (this.#stall.userRevision !== controls.userRevision ||
        this.#controls?.mediaId !== controls.mediaId)
    )
      this.#endStall()
    if (!this.#stall && !canStart) return
    if (!this.#stall)
      this.#stall = {
        id: ++this.#stallSerial,
        startedAt: now,
        userRevision: controls.userRevision,
        mediaId: controls.mediaId,
        seekRevision: controls.seekRevision,
        targetSec: video.currentTime,
        longSeek: video.seeking || controls.pendingSeekGoal === true,
        request: requested,
        fallback:
          this.recovery.isRecovering() &&
          ['route-failure', 'watchdog'].includes(this.recovery.snapshot().source ?? '')
            ? 'submitted'
            : 'available',
        action: 'waiting',
        progress: { phase: 'stalled', ticks: 0 },
        reloadCount: this.recovery.snapshot().reloadCount,
      }
    const stall = this.#stall
    stall.progress = stallProgressTransition(
      stall.progress,
      'stalled',
      video.playableBufferSec,
      0,
    ).next
    const routeIntent =
      this.recovery.isRecovering() &&
      ['route-failure', 'watchdog'].includes(this.recovery.snapshot().source ?? '')
    if (routeIntent) stall.fallback = 'submitted'
    const deadCore = isDeadVideoCore(video)
    const joinRouteIntent = routeIntent && !video.seeking && !deadCore
    if (this.recovery.snapshot().reloadCount > stall.reloadCount && stall.action !== 'armed')
      stall.action = 'spent'
    if (!stall.longSeek && (video.seeking || controls.pendingSeekGoal)) {
      stall.longSeek = true
      if (stall.action === 'armed') {
        this.recovery.cancelStall(stall.id)
        stall.action = 'waiting'
      }
    }
    const rebound =
      stall.seekRevision !== controls.seekRevision ||
      stall.request?.representation !== requested?.representation ||
      stall.request?.authorityRevision !== requested?.authorityRevision ||
      stall.request?.routePolicyRevision !== requested?.routePolicyRevision
    if (rebound) {
      this.recovery.cancelStall(stall.id)
      stall.action = this.recovery.snapshot().reloadCount > stall.reloadCount ? 'spent' : 'waiting'
      stall.seekRevision = controls.seekRevision
      stall.request = requested
      stall.targetSec = video.currentTime
    }
    if (video.seeking) stall.targetSec = video.currentTime
    const fallbackAfter = stallFallbackDelay(stall.longSeek)
    if (
      !canConfirm ||
      this.routes.networkProtected?.('video') ||
      (now - stall.startedAt < fallbackAfter && !joinRouteIntent) ||
      stall.action === 'spent' ||
      stall.action === 'armed'
    )
      return
    if (
      !requested?.representation ||
      requested.generation !== state.generation ||
      requested.epoch !== state.epoch ||
      !this.routes.recoveryEligible(requested)
    ) {
      stall.action = 'spent'
      this.recovery.rejectStall()
      return
    }
    const request = requested,
      revision = controls.seekRevision,
      mediaId = controls.mediaId
    const valid = (): boolean => {
      const current = this.player.controls(),
        latest = this.routes.latestRequested('video')
      if (
        this.#stall !== stall ||
        !this.isVisible() ||
        this.settings.get().disabled ||
        current.userRevision !== stall.userRevision ||
        current.mediaId !== mediaId
      )
        return false
      if (this.recovery.ongoingStallReload(stall.id, this.player.snapshot(), current))
        return (
          !!latest &&
          latest.generation === request.generation &&
          latest.epoch === request.epoch &&
          latest.routePolicyRevision === request.routePolicyRevision &&
          this.routes.recoveryEligible(latest)
        )
      return (
        current.seekRevision === revision &&
        latest?.representation === request.representation &&
        this.routes.recoveryEligible(request)
      )
    }
    stall.action = 'armed'
    this.recovery.armStall(video, {
      id: stall.id,
      startedAt: stall.startedAt,
      targetSec: stall.targetSec,
      reloadAfterMs: stallReloadDelay(stall.longSeek),
      valid,
    })
    if (
      stall.fallback === 'available' &&
      !this.routes.networkRestored?.('video') &&
      !this.routes.networkProtected?.('video')
    ) {
      const decision = this.routes.recover(
        requested.representation,
        this.#demand(video),
        'watchdog',
        requested.targetHost,
        requested.expectedBytes ?? null,
      )
      if (
        decision &&
        typeof decision === 'object' &&
        'host' in decision &&
        decision.host &&
        decision.host !== requested.targetHost
      )
        stall.fallback = 'submitted'
    }
  }

  #demand(video: VideoSnapshot): PlaybackDemand {
    const rep =
        this.routes.latestRequested('video')?.representation ?? this.session.get().representation,
      summary = rep ? this.vault.groupSummary(rep) : null
    return controlPlaybackDemand(summary?.kind ?? 'video', summary?.bandwidth, video.playbackRate)
  }
}
