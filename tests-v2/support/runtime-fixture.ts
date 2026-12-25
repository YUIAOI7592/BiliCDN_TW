import { CatalogSettingsStore } from './catalog-settings.ts'
import { currentResumePlayer } from './player.ts'
import { createRuntimeIds } from '../../src-v2/platform/runtime-ids.ts'
import { type TestContext } from 'node:test'
import { FakeClock } from './clock.ts'
import { FakeStorage } from './storage.ts'
import { testScope } from './scope.ts'
import { SessionStore } from '../../src-v2/state/session-store.ts'
import { RestrictionStore } from '../../src-v2/state/restriction-store.ts'
import { NetworkStore } from '../../src-v2/state/network-store.ts'
import { EvidenceStore } from '../../src-v2/state/evidence-store.ts'
import { MeasurementMetaStore } from '../../src-v2/state/measurement-meta-store.ts'
import { MeasurementController } from '../../src-v2/application/measurement/measurement-controller.ts'
import { SignedRouteVault } from '../../src-v2/state/signed-route-vault.ts'
import { RouteCoordinator } from '../../src-v2/application/routing/route-coordinator.ts'
import { PlayurlController } from '../../src-v2/application/playurl/playurl-controller.ts'
import { PlayurlAdapter } from '../../src-v2/adapters/playurl/playurl.ts'
import { TransportContext } from '../../src-v2/adapters/transport/transport-context.ts'
import { RecoveryController } from '../../src-v2/application/playback/recovery-controller.ts'
import { PlayerMonitor } from '../../src-v2/application/playback/player-monitor.ts'
import { RuntimeController } from '../../src-v2/application/runtime-controller.ts'
import { LifecycleController } from '../../src-v2/application/lifecycle-controller.ts'
import { ControlCommands } from '../../src-v2/application/control-commands.ts'
import {
  type PlayerPort,
  type VideoSnapshot,
} from '../../src-v2/application/playback/player-contracts.ts'
import { type RangeProbePort } from '../../src-v2/application/measurement/measurement-contracts.ts'
import { type TransportSnapshot } from '../../src-v2/domain/transport-model.ts'

export const blankVideo = (): VideoSnapshot => ({
  available: true,
  paused: false,
  seeking: false,
  ended: false,
  readyState: 0,
  currentTime: 120,
  duration: 600,
  width: 0,
  height: 0,
  playbackRate: 2,
  effectiveRate: 2,
  bufferAheadSec: 0,
  playableBufferSec: 0,
  bufferedToEnd: false,
  frames: 0,
  mediaError: false,
  coreInitialized: false,
  manifestHasVideo: true,
})
export const media = (content: number) => ({
  code: 0,
  data: {
    dash: {
      video: [
        {
          id: 80,
          codecid: 7,
          height: 1080,
          bandwidth: 4_000_000,
          base_url: `https://upos-sz-mirrorali.bilivideo.com/upgcxcode/01/02/${content}/${content}-1-30080.m4s?fixture=${content}`,
          backup_url: [],
        },
      ],
      audio: [],
    },
  },
})

export function fixture(
  t: TestContext,
  storage: FakeStorage = new FakeStorage(),
  probe?: RangeProbePort,
  visibility: { setEnabled(enabled: boolean): void } = { setEnabled: () => undefined },
  readStartupSeeking?: () => boolean | null,
) {
  const scope = testScope(t),
    clock = scope.own(new FakeClock())
  const settings = scope.own(new CatalogSettingsStore(storage, clock.now))
  const restrictions = scope.own(new RestrictionStore(storage, clock.now))
  const network = scope.own(new NetworkStore(storage, clock.now))
  const evidence = scope.own(new EvidenceStore(storage, clock.now, undefined, network))
  const meta = new MeasurementMetaStore(storage, clock.now)
  const session = new SessionStore(),
    vault = new SignedRouteVault()
  const routes = new RouteCoordinator(
    clock,
    session,
    settings,
    restrictions,
    evidence,
    vault,
    createRuntimeIds(),
  )
  const content = new PlayurlController(session, vault, routes)
  const playurl = new PlayurlAdapter(content)
  let video = blankVideo(),
    navigationKey = '/video/initial'
  let onNavigate: () => void = () => undefined
  const calls = { seeks: [] as number[], rates: [] as number[], plays: 0, reloads: 0, resets: 0 }
  const player: PlayerPort = {
    controls: idleControls,
    snapshot: () => video,
    currentTime: () => video.currentTime,
    playbackRate: () => video.playbackRate,
    syncManifest: () => false,
    observePlayIntent: () => () => undefined,
    reload: () => {
      calls.reloads++
    },
    seek: (value) => {
      calls.seeks.push(value)
      video = { ...video, currentTime: value, seeking: false }
    },
    setRate: (value) => {
      calls.rates.push(value)
      video = { ...video, playbackRate: value, effectiveRate: value }
    },
    play: () => {
      calls.plays++
    },
    reset: () => {
      calls.resets++
    },
  }
  const recovery = scope.own(new RecoveryController(currentResumePlayer(player), clock.now))
  const measurement = probe
    ? scope.own(
        new MeasurementController(
          routes,
          meta,
          probe,
          clock.now,
          clock,
          undefined,
          undefined,
          settings,
          clock.now,
          undefined,
          readStartupSeeking,
        ),
      )
    : {
        holdNetworkQuery: () => () => undefined,
        reset: () => undefined,
        cancel: () => undefined,
        tick: () => undefined,
        startupFallbackHosts: () => [],
        snapshot: () => ({
          state: 'idle' as const,
          reason: 'fixture',
          host: null,
        }),
      }
  const monitor = scope.own(
    new PlayerMonitor(
      player,
      session,
      settings,
      vault,
      routes,
      measurement,
      recovery,
      () => true,
      clock.now,
      clock,
      undefined,
      clock.now,
    ),
  )
  const runtime = scope.own(
    new RuntimeController(
      settings,
      routes,
      player,
      monitor,
      measurement,
      recovery,
      visibility,
      content,
    ),
  )
  const lifecycle = scope.own(
    new LifecycleController(
      session,
      settings,
      vault,
      routes,
      playurl,
      { install: () => undefined, dispose: () => undefined },
      runtime,
      clock.now,
      {
        key: () => navigationKey,
        subscribe: (listener) => {
          onNavigate = listener
          return () => {
            onNavigate = () => undefined
          }
        },
      },
      clock,
    ),
  )
  runtime.install()
  lifecycle.start()
  const commands = new ControlCommands(settings, restrictions, evidence, meta, routes, {
    setEnabled: (enabled) => network.setEnabled(enabled),
    hold: () => measurement.holdNetworkQuery(),
  })
  const transport = {
    snapshot: (): TransportSnapshot => ({
      enteredFetch: 0,
      enteredXhr: 0,
      mediaRecognized: 0,
      nativeCalled: 0,
      responseObserved: 0,
      blocked: 0,
      lastMediaRequest: null,
      lastBlocked: null,
      lastPlayurl: null,
      hookState: 'installed',
      hookReason: 'fixture',
      fetchInstalled: true,
      xhrInstalled: true,
      note: '',
    }),
  }
  const deps = {
    network,
    settings,
    restrictions,
    evidence,
    session,
    routes,
    measurement,
    monitor,
    recovery,
    commands,
    transport,
    now: clock.now,
  }
  const request = (url: string): void => {
    scope.defineGlobal('location', {
      configurable: true,
      value: new URL('https://www.bilibili.com/video/synthetic'),
    })
    const applied = routes.apply(url, 'video')
    if (!applied || !applied.url) throw new Error('Fixture requires an authorized route')
    const context = new TransportContext(
      session,
      settings,
      routes,
      playurl,
      {
        willGateStartup: () => false,
        prepareStartup: async () => undefined,
        noteUnpreflighted: () => undefined,
      },
      clock.now,
      createRuntimeIds(),
      clock.now,
    )
    const started = context.request(applied, url, applied.url, clock.now(), 'GET')
    routes.requestStarted(started)
  }
  return {
    scope,
    clock,
    content,
    runtime,
    settings,
    session,
    vault,
    routes,
    playurl,
    recovery,
    measurement,
    lifecycle,
    calls,
    commands,
    deps,
    request,
    setVideo: (next: VideoSnapshot) => {
      video = next
    },
    navigate: () => {
      navigationKey = '/video/next'
      onNavigate()
    },
    video: () => video,
  }
}
import { idleControls } from './player.ts'
