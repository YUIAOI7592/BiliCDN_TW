import { type SettingsReader, type SettingsObserver } from '../state/settings-contracts.ts'
import { settingsChange } from '../state/settings-policy.ts'
import { type DomainEvent, type RouteCoordinatorPort } from './routing/route-contracts.ts'
import { type EarlyRetryPort } from './routing/early-retry-contracts.ts'
import { type PlayerPort } from './playback/player-contracts.ts'
import type { DynamicBufferPort } from './playback/dynamic-buffer-contracts.ts'
import { type MeasurementPort } from './measurement/measurement-contracts.ts'
import { type RecoveryPort } from './playback/recovery-contracts.ts'
import { type MonitorPort } from './playback/monitor-contracts.ts'
import { type PlayurlControllerPort } from './playurl/playurl-contracts.ts'
export class RuntimeController implements RuntimePort {
  #running = false
  #stops: (() => void)[] = []
  constructor(
    private readonly settings: SettingsReader & SettingsObserver,
    private readonly routes: RuntimeRoutesPort,
    private readonly player: RuntimePlayerPort,
    private readonly monitor: RuntimeMonitorPort,
    private readonly measurement: RuntimeMeasurementPort,
    private readonly recovery: RuntimeRecoveryPort,
    private readonly visibility: { setEnabled(enabled: boolean): void },
    private readonly content: RuntimeContentPort,
    private readonly earlyRetry?: EarlyRetryPort,
    private readonly buffer?: DynamicBufferPort,
  ) {}
  install(): void {
    if (this.#stops.length) return
    if (this.player.observePlaybackInvalidation)
      this.#stops.push(
        this.player.observePlaybackInvalidation((revision) => {
          this.routes.observePlaybackFacts(null, revision)
          this.buffer?.reset()
        }),
      )
    this.#stops.push(this.content.subscribeEpoch(() => this.reset()))
    this.#stops.push(this.routes.subscribe((event) => this.handleRouteEvent(event)))
    this.#stops.push(
      this.monitor.subscribe((snapshot) => {
        if (!this.#stops.length || !this.#running) return
        this.routes.observePlaybackFacts(snapshot.routingPlayback ?? null)
        if (this.#stops.length && this.#running && !this.settings.get().disabled)
          this.buffer?.tick(snapshot)
      }),
    )
    this.visibility.setEnabled(!this.settings.get().disabled)
    let routeSettings = this.settings.get()
    this.#stops.push(
      this.settings.subscribe((state) => {
        if (state.disabled) this.earlyRetry?.cancel('settings')
        this.visibility.setEnabled(!state.disabled)
        const change = settingsChange(state, routeSettings)
        if (change === 'none') return
        const routeChanged = change === 'route'
        const disabling = state.disabled && !routeSettings.disabled
        routeSettings = state
        if (routeChanged) {
          this.earlyRetry?.cancel('route-policy')
          this.routes.invalidateForUserSetting()
        }
        if (disabling || routeChanged) {
          this.buffer?.reset()
          this.measurement.reset(disabling ? 'disabled' : 'route-policy-changed')
        }
        if (routeChanged) this.recovery.reset()
      }),
    )
  }
  handleRouteEvent(event: DomainEvent): void {
    if (
      event.type === 'recovery' &&
      event.action.action === 'route-fallback' &&
      event.action.kind === 'video' &&
      // The monitor arms its own four-second intent when recoverStartup returns.
      event.action.decision.reason !== 'cold-start-fallback'
    ) {
      const snapshot = this.player.snapshot()
      const request = this.routes.latestRequested('video')
      this.recovery.armRouteFailure(
        'route-failure',
        snapshot,
        () =>
          !!request &&
          this.routes.recoveryEligible(request) &&
          this.routes.latestRequested('video')?.representation === request.representation,
      )
    }
  }
  start(): void {
    this.#running = true
    this.monitor.start()
  }
  stop(): void {
    this.#running = false
    this.buffer?.reset()
    this.routes.observePlaybackFacts(null)
    this.monitor.stop()
  }
  reset(): void {
    this.buffer?.reset()
    this.routes.observePlaybackFacts(null)
    this.monitor.reset()
    this.measurement.reset()
    this.recovery.reset()
    this.player.reset()
  }
  dispose(): void {
    this.#running = false
    for (const stop of [
      ...this.#stops.splice(0).reverse(),
      () => this.buffer?.reset(),
      () => this.routes.observePlaybackFacts(null),
      () => this.earlyRetry?.dispose(),
    ]) {
      try {
        stop()
      } catch {
        /* release other subscriptions */
      }
    }
  }
}

interface RuntimeRoutesPort extends Pick<
  RouteCoordinatorPort,
  | 'subscribe'
  | 'invalidateForUserSetting'
  | 'latestRequested'
  | 'recoveryEligible'
  | 'observePlaybackFacts'
> {}
interface RuntimePlayerPort extends Pick<
  PlayerPort,
  'snapshot' | 'reset' | 'observePlaybackInvalidation'
> {}
interface RuntimeMonitorPort extends Pick<MonitorPort, 'start' | 'stop' | 'reset' | 'subscribe'> {}
interface RuntimeMeasurementPort extends Pick<MeasurementPort, 'reset'> {}
interface RuntimeRecoveryPort extends Pick<RecoveryPort, 'reset' | 'armRouteFailure'> {}
interface RuntimeContentPort extends Pick<PlayurlControllerPort, 'subscribeEpoch'> {}
interface RuntimePort {
  install(): void
  handleRouteEvent(event: DomainEvent): void
  start(): void
  stop(): void
  reset(): void
  dispose(): void
}
