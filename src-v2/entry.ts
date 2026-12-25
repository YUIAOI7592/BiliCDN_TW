import { createControlReadModel } from './ui/control-read-model.ts'
import { RangeProbeAdapter } from './adapters/transport/range-probe.ts'
import { ZoneReader } from './adapters/network-zone.ts'
import { NetworkStore } from './state/network-store.ts'
import { DynamicBufferController } from './application/playback/dynamic-buffer-controller.ts'
import { PlayurlController } from './application/playurl/playurl-controller.ts'
import { RuntimeController } from './application/runtime-controller.ts'
import { EarlyRetryController } from './application/routing/early-retry-controller.ts'
import { ControlCommands } from './application/control-commands.ts'
import { MeasurementMetaStore } from './state/measurement-meta-store.ts'
import { TampermonkeyStorage } from './platform/storage.ts'
import { createRuntimeIds } from './platform/runtime-ids.ts'
import { SettingsStore } from './state/settings-store.ts'
import { RestrictionStore } from './state/restriction-store.ts'
import { EvidenceStore } from './state/evidence-store.ts'
import { SessionStore } from './state/session-store.ts'
import { SignedRouteVault } from './state/signed-route-vault.ts'
import { RouteCoordinator } from './application/routing/route-coordinator.ts'
import { MeasurementController } from './application/measurement/measurement-controller.ts'
import { RecoveryController } from './application/playback/recovery-controller.ts'
import { PlayerMonitor } from './application/playback/player-monitor.ts'
import { LifecycleController } from './application/lifecycle-controller.ts'
import { PlayurlAdapter } from './adapters/playurl/playurl.ts'
import { PlayerAdapter } from './adapters/player/player.ts'
import { PagePlayinfoAdapter } from './adapters/playurl/page-playinfo.ts'
import { TransportAdapter } from './adapters/transport/transport.ts'
import { VisibilityAdapter } from './adapters/visibility.ts'
import { WebRtcAdapter } from './adapters/webrtc.ts'
import { ControlCenter } from './ui/control-center.ts'
import { PlayerPanel } from './ui/player-panel.ts'
import { BrowserScheduler } from './adapters/scheduler.ts'
import { BrowserNavigation } from './adapters/navigation.ts'
export const start = (): void => {
  const now = (): number => Date.now()
  const monotonicNow: () => number | null = (() => {
    try {
      return performance.now.bind(performance)
    } catch {
      return () => null
    }
  })()
  const clock = { now, monotonicNow }
  const scheduler = new BrowserScheduler()
  const storage = new TampermonkeyStorage()
  const settings = new SettingsStore(storage, now)
  const restrictions = new RestrictionStore(storage, now)
  const ids = createRuntimeIds()
  const network = new NetworkStore(storage, now)
  const evidence = new EvidenceStore(storage, now, ids, network)
  const session = new SessionStore()
  const vault = new SignedRouteVault()
  const routes = new RouteCoordinator(clock, session, settings, restrictions, evidence, vault, ids)
  const meta = new MeasurementMetaStore(storage, now, ids, (host, kind) =>
    evidence.readCurrentControl(host, kind),
  )
  const content: PlayurlController = new PlayurlController(session, vault, routes, () =>
    measurement.notePlaybackInfo(),
  )
  const playurl = new PlayurlAdapter(content)
  const visibility = new VisibilityAdapter()
  const player: PlayerAdapter = new PlayerAdapter(playurl, {
    scheduler,
    now,
    onSeekRelease: (intent, reason) => recovery.offerSeekKick(intent, reason),
    captureSeekStart: () => recovery.captureSeekStart(),
    isActuallyVisible: () => visibility.isActuallyVisible(),
    subscribeControlLoss: (listener) => visibility.subscribeControlLoss(listener),
  })
  const buffer = new DynamicBufferController(player, (facts) => routes.bufferSupply(facts))
  const recovery: RecoveryController = new RecoveryController(
    player,
    now,
    () => !settings.get().disabled && visibility.isActuallyVisible(),
    () => {
      const request = routes.latestRequested('video')
      return () =>
        !!request &&
        routes.recoveryEligible(request) &&
        routes.latestRequested('video')?.representation === request.representation
    },
    () => routes.networkProtected('video'),
    {
      scheduler,
      monotonicNow,
      captureRoute: () => {
        const revision = network.revision()
        const owns = network.grouped() && transport.captureSeekOwnership()
        return owns ? () => owns() && revision === network.revision() : null
      },
      onSeekRoute: (intent) => routes.offerSeekRoute(intent),
      captureQuiet: () => {
        const revision = network.revision()
        const quiet = transport.captureSeekQuiet()
        return quiet ? () => quiet() && revision === network.revision() : null
      },
    },
  )
  const nativeFetch = unsafeWindow.fetch.bind(unsafeWindow)
  const measurement = new MeasurementController(
    routes,
    meta,
    new RangeProbeAdapter(nativeFetch, monotonicNow),
    now,
    scheduler,
    vault,
    Math.random,
    settings,
    monotonicNow,
    ids,
    () => player.readStartupSeeking(),
    () => visibility.isActuallyVisible(),
    {
      reader: new ZoneReader(nativeFetch),
      groups: network,
      allowed: () => settings.networkQueryAllowed(),
    },
  )
  const transport = new TransportAdapter(
    session,
    settings,
    routes,
    playurl,
    measurement,
    now,
    ids,
    routes,
    monotonicNow,
  )
  const earlyRetry = new EarlyRetryController(
    {
      alternatives: (request, demand) => routes.earlyRetryAlternatives(request, demand),
      prepare: (request, host, demand) => routes.prepareEarlyRetry(request, host, demand),
      revoke: (permit) => routes.revokeEarlyRetry(permit),
    },
    transport,
    now,
  )
  const monitor = new PlayerMonitor(
    player,
    session,
    settings,
    vault,
    routes,
    measurement,
    recovery,
    () => visibility.isActuallyVisible(),
    now,
    scheduler,
    earlyRetry,
    monotonicNow,
  )
  const runtime = new RuntimeController(
    settings,
    routes,
    player,
    monitor,
    measurement,
    recovery,
    visibility,
    content,
    earlyRetry,
    buffer,
  )
  let lifecycle: LifecycleController | null = null
  const pagePlayinfo = new PagePlayinfoAdapter(
    (payload, serial) => lifecycle?.acceptPageAssignment(payload, serial),
    () => !settings.get().disabled && routes.isCatalogOnly(),
  )
  lifecycle = new LifecycleController(
    session,
    settings,
    vault,
    routes,
    playurl,
    pagePlayinfo,
    runtime,
    now,
    new BrowserNavigation(),
    scheduler,
    monotonicNow,
  )
  const webRtc = new WebRtcAdapter(settings)
  const commands = new ControlCommands(settings, restrictions, evidence, meta, routes, {
    setEnabled: (enabled) => network.setEnabled(enabled),
    hold: () => measurement.holdNetworkQuery(),
  })
  const version = GM_info?.script?.version ?? '未知'
  const center = new ControlCenter({
    version,
    commands,
    now,
    model: createControlReadModel({
      network,
      settings,
      restrictions,
      session,
      routes,
      measurement,
      monitor,
      recovery,
      transport,
      earlyRetry,
    }),
  })
  const panel = new PlayerPanel(center, settings, session, monitor)

  const noteConnectivity = (online: boolean): void => {
    routes.noteConnectivity(online)
    measurement.noteConnectivity(online)
  }
  const connection = (event: Event): void => {
    if (event.isTrusted) noteConnectivity(event.type === 'online')
  }
  try {
    network.subscribeRevision(() => {
      routes.networkChanged()
      measurement.networkChanged()
      recovery.cancelSeekKick()
      buffer.reset()
    })
    network.subscribe(() => measurement.networkPreferenceChanged())
    noteConnectivity(typeof navigator === 'undefined' || navigator.onLine !== false)
    window.addEventListener('online', connection)
    window.addEventListener('offline', connection)
    transport.install()
    runtime.install()
    webRtc.install()
    lifecycle.start()
  } catch {
    // Without content lifecycle tracking, withdraw all installed product hooks.
    for (const release of [
      () => window.removeEventListener('online', connection),
      () => window.removeEventListener('offline', connection),
      () => lifecycle.dispose(),
      () => runtime.dispose(),
      () => transport.dispose(),
      () => webRtc.dispose(),
      () => monitor.dispose(),
      () => measurement.dispose(),
      () => recovery.dispose(),
      () => player.reset(),
      () => visibility.dispose(),
      () => evidence.dispose(),
      () => network.dispose(),
      () => restrictions.dispose(),
      () => settings.dispose(),
    ]) {
      try {
        release()
      } catch {
        /* release the remaining owners */
      }
    }
    return
  }
  panel.start()
  try {
    GM_registerMenuCommand('⚙️ 開啟 BiliCDN 控制中心', () => center.show())
  } catch {
    /* optional */
  }
}

start()
