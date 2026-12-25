import { challengeOnce } from '../../support/challenge.ts'
import { CatalogSettingsStore } from '../../support/catalog-settings.ts'
import { currentResumePlayer } from '../../support/player.ts'
import { createRuntimeIds } from '../../../src-v2/platform/runtime-ids.ts'
import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { RecoveryController } from '../../../src-v2/application/playback/recovery-controller.ts'
import { PlayerMonitor } from '../../../src-v2/application/playback/player-monitor.ts'
import { RuntimeController } from '../../../src-v2/application/runtime-controller.ts'
import { RouteCoordinator } from '../../../src-v2/application/routing/route-coordinator.ts'
import { TransportContext } from '../../../src-v2/adapters/transport/transport-context.ts'
import { MeasurementController } from '../../../src-v2/application/measurement/measurement-controller.ts'
import { type MeasurementStatus } from '../../../src-v2/application/measurement/measurement-contracts.ts'
import { MeasurementMetaStore } from '../../../src-v2/state/measurement-meta-store.ts'
import { SessionStore } from '../../../src-v2/state/session-store.ts'
import { RestrictionStore } from '../../../src-v2/state/restriction-store.ts'
import { SignedRouteVault } from '../../../src-v2/state/signed-route-vault.ts'
import { EvidenceStore } from '../../../src-v2/state/evidence-store.ts'
import { evidenceMetrics } from '../../../src-v2/domain/evidence.ts'
import {
  type PlayerPort,
  type VideoSnapshot,
} from '../../../src-v2/application/playback/player-contracts.ts'
import { FakeStorage } from '../../support/storage.ts'
import { FakeClock } from '../../support/clock.ts'
import { deferred } from '../../support/deferred.ts'
import { testScope } from '../../support/scope.ts'
import { playurlResult } from '../../support/playurl.ts'
import { monitorRoutes, monitorMeasurement } from '../../support/controllers.ts'
import { rescuePlayerFixture } from '../../support/rescue-player.ts'

const rootUrl = 'https://upos-sz-mirrorali.bilivideo.com/upgcxcode/c/d/2.m4s?k=synthetic'

function recoveryFixture(t: TestContext, initial: Partial<VideoSnapshot> = {}) {
  const scope = testScope(t),
    clock = scope.own(new FakeClock())
  let video: VideoSnapshot = {
    available: true,
    paused: false,
    seeking: false,
    ended: false,
    readyState: 4,
    currentTime: 120,
    duration: 600,
    width: 1920,
    height: 1080,
    playbackRate: 1.5,
    effectiveRate: 1.5,
    bufferAheadSec: 60,
    playableBufferSec: 40,
    bufferedToEnd: false,
    frames: 100,
    mediaError: false,
    coreInitialized: true,
    manifestHasVideo: true,
    ...initial,
  }
  const effects: { seeks: number[]; rates: number[]; plays: number; reloads: number } = {
    seeks: [],
    rates: [],
    plays: 0,
    reloads: 0,
  }
  let play: () => unknown = () => undefined
  const player = {
    snapshot: () => video,
    currentTime: () => video.currentTime,
    controls: idleControls,
    playbackRate: () => video.playbackRate,
    observePlayIntent: () => () => undefined,
    reload: () => {
      effects.reloads++
    },
    seek: (value: number) => {
      effects.seeks.push(value)
    },
    setRate: (value: number) => {
      effects.rates.push(value)
    },
    play: () => {
      effects.plays++
      return play()
    },
    reset: () => undefined,
    syncManifest: () => true,
  } satisfies PlayerPort
  const recovery = scope.own(new RecoveryController(currentResumePlayer(player), clock.now))
  scope.defer(() => recovery.reset())
  const set = (patch: Partial<VideoSnapshot>) => {
    video = { ...video, ...patch }
  }
  recovery.tick(video)
  recovery.armRouteFailure('route-failure', video)
  set({
    readyState: 0,
    width: 0,
    height: 0,
    coreInitialized: false,
    playableBufferSec: initial.playableBufferSec ?? 0,
  })
  clock.advance(4000)
  recovery.tick(video)
  assert.equal(effects.reloads, 1, 'fixture reached a genuine controller reload')
  return {
    scope,
    clock,
    recovery,
    effects,
    set,
    tick: () => recovery.tick(video),
    setPlay: (value: () => unknown) => {
      play = value
    },
  }
}

test('C-01 control: healthy core recovery restores saved position and user rate', (t) => {
  const f = recoveryFixture(t, {
    currentTime: 349.434,
    playbackRate: 2,
    effectiveRate: 2,
    frames: 1000,
    bufferAheadSec: 30,
    playableBufferSec: 15,
    duration: 900,
  })
  f.clock.advance(1000)
  f.tick()
  assert.equal(f.effects.reloads, 1, 'a still-dead core does not loop reload')
  f.set({ readyState: 3, width: 1920, height: 1080, coreInitialized: true, frames: 1 })
  f.clock.advance(1000)
  f.tick()
  assert.deepEqual(f.effects.seeks, [349.434])
  assert.deepEqual(f.effects.rates, [2])
  assert.equal(f.effects.plays, 1)
  assert.equal(f.recovery.snapshot().state, 'waiting')
  f.set({ currentTime: 350.434, frames: 130 })
  f.clock.advance(1000)
  f.tick()
  f.set({ currentTime: 351.434, frames: 160 })
  f.clock.advance(1000)
  f.tick()
  assert.equal(f.recovery.snapshot().state, 'recovered')
})

test('C-01 control: seeking before the core becomes healthy cancels recovery', (t) => {
  const f = recoveryFixture(t)
  f.set({ seeking: true, currentTime: 300 })
  f.tick()
  assert.deepEqual(f.effects.seeks, [])
  assert.equal(f.effects.plays, 0)
  assert.equal(f.recovery.snapshot().reason, 'seek-interrupted')
})

test('C-01 repro: seeking on the first healthy reload snapshot must cancel before restoring', (t) => {
  const f = recoveryFixture(t)
  f.set({
    seeking: true,
    currentTime: 300,
    readyState: 3,
    width: 1920,
    height: 1080,
    coreInitialized: true,
  })
  f.tick()
  assert.deepEqual(
    f.effects.seeks,
    [],
    'recovery must not overwrite the user seek to 300 seconds with the saved 120 seconds',
  )
  assert.equal(f.effects.plays, 0)
  assert.equal(f.recovery.snapshot().reason, 'seek-interrupted')
})

test('C-01 repro: ended on the first healthy reload snapshot must not seek or restart playback', (t) => {
  const f = recoveryFixture(t)
  f.set({
    ended: true,
    paused: true,
    currentTime: 600,
    readyState: 4,
    width: 1920,
    height: 1080,
    coreInitialized: true,
  })
  f.tick()
  assert.deepEqual(f.effects.seeks, [], 'ended playback must not be rewound by recovery')
  assert.equal(f.effects.plays, 0)
  assert.equal(f.recovery.snapshot().reason, 'ended')
})

function routeFixture(scope: ReturnType<typeof testScope>, clock: FakeClock, storage: FakeStorage) {
  const settings = scope.own(new CatalogSettingsStore(storage, clock.now))
  const restrictions = scope.own(new RestrictionStore(storage, clock.now))
  const evidence = scope.own(new EvidenceStore(storage, clock.now))
  const session = new SessionStore(),
    state = session.beginGeneration(false),
    vault = new SignedRouteVault()
  vault.reset(state.generation, state.epoch)
  const representation = vault.register({
    generation: state.generation,
    epoch: state.epoch,
    kind: 'video',
    key: '80:av1',
    height: 1080,
    codec: 'av1',
    bandwidth: 3_000_000,
    urls: [rootUrl],
    source: 'trusted-api',
  })
  assert.ok(representation)
  session.setRepresentation(representation)
  const routes = new RouteCoordinator(
    clock,
    session,
    settings,
    restrictions,
    evidence,
    vault,
    createRuntimeIds(),
  )
  const transport = new TransportContext(
    session,
    settings,
    routes,
    { transform: () => playurlResult(true) },
    {
      willGateStartup: () => false,
      prepareStartup: async () => undefined,
      noteUnpreflighted: () => undefined,
    },
    clock.now,
    createRuntimeIds(),
    clock.now,
  )
  return { session, settings, restrictions, evidence, vault, representation, routes, transport }
}

async function success(f: ReturnType<typeof routeFixture>, clock: FakeClock, bytes: number) {
  const applied = f.routes.apply(rootUrl)
  assert.equal(applied.decision.action, 'rewrite')
  assert.ok(applied.url)
  const started = clock.now(),
    request = f.transport.request(applied, rootUrl, applied.url, started, 'GET')
  clock.advance(100)
  await f.routes.observe(
    f.transport.observation(
      request,
      applied,
      applied.url,
      206,
      bytes,
      started,
      started + 10,
      'success',
      undefined,
      true,
    ),
  )
  return { request, host: applied.decision.host! }
}

test('C-02 control: two requests in one page preserve independent evidence', async (t) => {
  const scope = testScope(t),
    clock = scope.own(new FakeClock()),
    f = routeFixture(scope, clock, new FakeStorage())
  scope.defineGlobal('location', {
    configurable: true,
    value: { href: 'https://www.bilibili.com/video/synthetic' },
  })
  const first = await success(f, clock, 128 * 1024),
    second = await success(f, clock, 256 * 1024)
  assert.equal(first.host, second.host)
  assert.notEqual(first.request.requestId, second.request.requestId)
  assert.equal(f.evidence.get(second.host, 'video')?.samples.length, 2)
  assert.equal(evidenceMetrics(f.evidence.get(second.host, 'video'), clock.now()).state, 'proven')
})

test('C-02 repro: independent page instances must not overwrite matching request serial evidence', async (t) => {
  const scope = testScope(t),
    clock = scope.own(new FakeClock()),
    storage = new FakeStorage()
  scope.defineGlobal('location', {
    configurable: true,
    value: { href: 'https://www.bilibili.com/video/synthetic' },
  })
  const firstPage = routeFixture(scope, clock, storage),
    first = await success(firstPage, clock, 128 * 1024)
  const secondPage = routeFixture(scope, clock, storage),
    second = await success(secondPage, clock, 256 * 1024)
  assert.equal(
    first.host,
    second.host,
    'both independently completed transfers observed the same Catalog host',
  )
  assert.equal(
    secondPage.evidence.get(second.host, 'video')?.samples.length,
    2,
    'a second page request is independent; its local serial must not replace persisted history',
  )
  assert.equal(
    evidenceMetrics(secondPage.evidence.get(second.host, 'video'), clock.now()).state,
    'proven',
  )
})

test('C-02 repro: independent startup controllers must preserve both measurement samples', async (t) => {
  const scope = testScope(t),
    clock = scope.own(new FakeClock()),
    storage = new FakeStorage()
  const firstPage = routeFixture(scope, clock, storage)
  const first = firstPage.routes.startupOptions(rootUrl)?.candidates[0]
  assert.ok(first)
  await firstPage.routes.recordStartupSuccess(first, 128 * 1024, 100, 10)
  clock.advance(100)
  const secondPage = routeFixture(scope, clock, storage)
  const second = secondPage.routes
    .startupOptions(rootUrl)
    ?.candidates.find((candidate) => candidate.host === first.host)
  assert.ok(second)
  await secondPage.routes.recordStartupSuccess(second, 256 * 1024, 100, 10)
  assert.equal(
    secondPage.evidence.get(second.host, 'video')?.samples.length,
    2,
    'startup sample IDs must be unique across independent RouteCoordinator instances',
  )
})

class HeldMeasurementStorage extends FakeStorage {
  readonly completed = deferred<void>()
  readonly gate = deferred<void>()
  readonly wrote = deferred<void>()
  override async withLock<T>(name: string, task: () => T | Promise<T>): Promise<T> {
    if (name === 'measurement') await this.gate.promise
    try {
      return await task()
    } finally {
      if (name === 'measurement') this.completed.resolve()
    }
  }
  override set<T>(key: string, value: T): void {
    super.set(key, value)
    if (key.endsWith('.meta')) this.wrote.resolve()
  }
}

async function measurementLockFixture(
  t: TestContext,
  unsafe: boolean | Partial<MeasurementStatus>,
) {
  const scope = testScope(t),
    clock = scope.own(new FakeClock()),
    storage = new HeldMeasurementStorage()
  const f = routeFixture(scope, clock, storage),
    meta = new MeasurementMetaStore(storage, clock.now)
  let probes = 0
  const probed = deferred<void>()
  const measurement = scope.own(
    new MeasurementController(
      f.routes,
      meta,
      {
        read: async () => {
          probes++
          probed.resolve()
          return {
            bytes: 128 * 1024,
            elapsedMs: 100,
            ttfbMs: 10,
            status: 206,
            directRange: true,
            reason: 'measured',
          }
        },
      },
      clock.now,
      clock,
      undefined,
      undefined,
      undefined,
      clock.now,
    ),
  )
  scope.defer(() => storage.gate.resolve())
  const status = {
    generationActive: true,
    representation: f.representation,
    demand: { kind: 'video' as const, requiredMbps: 4, highDemand: false },
    stableProgressTicks: 30,
    stableProgressMs: 30_000,
    progressObservation: 'progress' as const,
    playableBufferSec: 60,
    visible: true,
    seeking: false,
    recovering: false,
    disabled: false,
  }
  measurement.tick(status)
  if (unsafe) measurement.tick({ ...status, ...(unsafe === true ? { visible: false } : unsafe) })
  clock.advance(1234)
  storage.gate.resolve()
  await storage.completed.promise
  if (!unsafe) await probed.promise
  // A microtask checkpoint flushes the lock callback's direct continuation, not a timing delay.
  await Promise.resolve()
  await Promise.resolve()
  return {
    meta,
    probes: () => probes,
    clock,
    measurement,
    routes: f.routes,
    representation: f.representation,
    status,
  }
}

test('C-03 control: safe status on lock acquisition starts a measured round', async (t) => {
  const f = await measurementLockFixture(t, false)
  assert.ok(f.probes() > 0)
  assert.equal(f.meta.get().lastChallengeAt, f.clock.now())
})

test('C-03 repro: hidden while waiting for measurement lock must not consume a ten-minute cooldown', async (t) => {
  const f = await measurementLockFixture(t, true)
  assert.equal(f.probes(), 0, 'unsafe status correctly prevents network work')
  assert.equal(
    f.meta.get().lastChallengeAt,
    0,
    'aborted planning must not charge cross-tab cooldown before any probe starts',
  )
  assert.equal(f.meta.get().catalogCursor, 0)
})

for (const patch of [
  { seeking: true },
  { recovering: true },
  { playableBufferSec: 0 },
  { representation: null },
  { disabled: true },
]) {
  test(`C-03 ${Object.keys(patch)[0]} changes while waiting do not consume cooldown or candidate attempts`, async (t) => {
    const f = await measurementLockFixture(t, patch)
    assert.equal(f.probes(), 0)
    assert.equal(f.meta.get().lastChallengeAt, 0)
    assert.equal(f.meta.get().catalogCursor, 0)
    assert.ok(
      challengeOnce(f.routes, f.representation, false),
      'candidate remains available after cancelled planning',
    )
  })
}

test('C-02 startup and challenge samples deduplicate one work item and preserve independent reloads', async (t) => {
  const scope = testScope(t),
    clock = scope.own(new FakeClock()),
    storage = new FakeStorage()
  const first = routeFixture(scope, clock, storage),
    second = routeFixture(scope, clock, storage)
  const a = challengeOnce(first.routes, first.representation, false)
  const b = challengeOnce(second.routes, second.representation, false)
  assert.ok(a && b)
  assert.equal(a.decision.host, b.decision.host)
  await first.routes.recordChallenge(a, 128 * 1024, 100, 10, 'success', null)
  await first.routes.recordChallenge(a, 128 * 1024, 100, 10, 'success', null)
  await second.routes.recordChallenge(b, 128 * 1024, 100, 10, 'success', null)
  assert.equal(second.evidence.get(b.decision.host!, 'video')?.samples.length, 2)
  const startup = second.routes.startupOptions(rootUrl)?.candidates[0]
  assert.ok(startup)
  const before = second.evidence.get(startup.host, 'video')?.samples.length ?? 0
  await second.routes.recordStartupSuccess(startup, 128 * 1024, 100, 10)
  const count = second.evidence.get(startup.host, 'video')?.samples.length
  assert.equal(count, before + 1)
  await second.routes.recordStartupSuccess(startup, 128 * 1024, 100, 10)
  assert.equal(second.evidence.get(startup.host, 'video')?.samples.length, count)
})

test('C-02 runtime IDs use opaque bounded namespaces for every work kind', () => {
  const first = createRuntimeIds((bytes) => bytes.fill(1)),
    second = createRuntimeIds((bytes) => bytes.fill(2))
  const ids = [
    first.next('request'),
    first.next('startup'),
    first.next('challenge'),
    first.next('request'),
    second.next('request'),
  ]
  assert.equal(new Set(ids).size, ids.length)
  assert.ok(ids.every((id) => id.length <= 64 && /^[rsc]:[0-9a-f]{32}:[0-9a-z]+$/.test(id)))
  assert.deepEqual(ids, [
    `r:${'01'.repeat(16)}:1`,
    `s:${'01'.repeat(16)}:2`,
    `c:${'01'.repeat(16)}:3`,
    `r:${'01'.repeat(16)}:4`,
    `r:${'02'.repeat(16)}:1`,
  ])
})

test('C-01 media error on first healthy snapshot prevents all restore side effects', (t) => {
  const f = recoveryFixture(t)
  f.set({ mediaError: true, readyState: 4, width: 1920, coreInitialized: true })
  f.tick()
  assert.deepEqual(f.effects.seeks, [])
  assert.deepEqual(f.effects.rates, [])
  assert.equal(f.effects.plays, 0)
  assert.equal(f.recovery.snapshot().reason, 'media-error')
})

async function playbackRuntime(t: TestContext, rate: number) {
  const p = rescuePlayerFixture(t, rate),
    { clock, scope, player } = p
  const { session, routes, settings, vault, transport } = routeFixture(
    scope,
    clock,
    new FakeStorage(),
  )
  await settings.update({ considerNativeSources: true })
  const applied = routes.apply(rootUrl),
    start = clock.now()
  assert.ok(applied.url)
  const request = transport.request(
    applied,
    rootUrl,
    applied.url,
    start,
    'GET',
    300000,
    'xhr-terminal',
  )
  routes.requestStarted(request)
  transport.noteDispatch(request, true)
  assert.ok(routes.recoveryEligible(request))
  const recovery = scope.own(
    new RecoveryController(
      player,
      clock.now,
      p.environment.isActuallyVisible,
      () => {
        const owner = routes.latestRequested('video')
        return () =>
          !!owner &&
          routes.recoveryEligible(owner) &&
          routes.latestRequested('video')?.representation === owner.representation
      },
      () => routes.networkProtected('video'),
    ),
  )
  const measurement = { ...monitorMeasurement(), reset() {} }
  const monitor = scope.own(
    new PlayerMonitor(
      player,
      session,
      settings,
      vault,
      routes,
      measurement,
      recovery,
      p.environment.isActuallyVisible,
      clock.now,
      clock,
      undefined,
      () => clock.monotonicNow(),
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
      { setEnabled() {} },
      { subscribeEpoch: () => () => {} },
    ),
  )
  runtime.install()
  const fallbacks: number[] = []
  scope.defer(
    routes.subscribe((event) => {
      if (event.type === 'recovery' && event.action.action === 'route-fallback')
        fallbacks.push(clock.now() - start)
    }),
  )
  const video = p.video()
  Object.assign(video, { readyState: 2, currentTime: 0, frames: 1 })
  runtime.start()
  const progress = () => {
    video.currentTime += rate
    video.frames += 30
    clock.advance(1000)
  }
  return { scope, clock, monitor, recovery, video, start, fallbacks, progress, routes, request }
}

for (const rate of [1, 2]) {
  test(`V246 cold fallback preserves the four-second reload deadline at ${rate}x`, async (t) => {
    const f = await playbackRuntime(t, rate)
    f.clock.advance(14_999)
    assert.deepEqual(f.fallbacks, [])
    f.clock.advance(1)
    assert.deepEqual(f.fallbacks, [15_000])
    assert.equal(f.recovery.snapshot().source, 'startup-failure')
    assert.equal(f.recovery.snapshot().deadlineAt, f.start + 19_000)
    f.clock.advance(3999)
    assert.equal(f.recovery.snapshot().reloadCount, 0)
    f.clock.advance(1)
    assert.equal(f.recovery.snapshot().reloadCount, 1)
    f.clock.advance(45_000)
    assert.equal(f.recovery.snapshot().reloadCount, 1)
    assert.deepEqual(f.fallbacks, [15_000])
  })

  for (const advances of [1, 2])
    test(`V246 stall after ${advances} progress sample${advances === 1 ? '' : 's'} keeps its reload at ${rate}x`, async (t) => {
      const f = await playbackRuntime(t, rate)
      f.progress()
      f.clock.advance(7000)
      const stall = f.monitor.snapshot().stall
      assert.ok(stall)
      assert.equal(stall.reloadAt, f.start + 14_000)
      assert.deepEqual(f.fallbacks, [8000])
      for (let i = 0; i < advances; i++) f.progress()
      const latest = f.video.currentTime
      f.clock.advance(stall.reloadAt - f.clock.now() - 1)
      assert.equal(f.monitor.snapshot().stall?.id, stall.id)
      assert.equal(f.recovery.snapshot().reloadCount, 0)
      f.clock.advance(1)
      assert.equal(f.recovery.snapshot().reloadCount, 1)
      assert.equal(f.recovery.snapshot().savedPositionSec, latest)
      f.clock.advance(45_000)
      assert.deepEqual(f.fallbacks, [8000])
      assert.equal(f.recovery.snapshot().reloadCount, 1)
    })
}

test('V246 transport-initiated startup fallback keeps the regular route intent', async (t) => {
  const f = await playbackRuntime(t, 1)
  assert.ok(f.request.representation)
  const decision = f.routes.recoverStartup(
    f.request.representation,
    { kind: 'video', requiredMbps: 4, highDemand: false },
    f.request.targetHost,
    [],
  )
  assert.equal(decision?.reason, 'startup-stall-fallback')
  assert.deepEqual(f.fallbacks, [0])
  assert.equal(f.recovery.snapshot().source, 'route-failure')
})

test('V246 sustained progress after fallback does not trigger an unused reload', async (t) => {
  const f = await playbackRuntime(t, 2)
  f.progress()
  f.clock.advance(7000)
  f.video.buffered = { length: 1, start: () => 0, end: () => 100 }
  for (let i = 0; i < 20; i++) f.progress()
  assert.deepEqual(f.fallbacks, [8000])
  assert.equal(f.recovery.snapshot().reloadCount, 0)
  assert.equal(f.monitor.snapshot().stall, null)
})

test('V246 stall after progress across a sampling gap retains its original deadline', async (t) => {
  const f = await playbackRuntime(t, 2)
  f.progress()
  f.clock.advance(7000)
  f.clock.monotonicNow = () => f.clock.now() + 2000
  f.progress()
  assert.equal(f.monitor.snapshot().progressObservation, 'gap-progress')
  f.clock.advance(5000)
  assert.equal(f.recovery.snapshot().reloadCount, 1)
  assert.equal(f.recovery.snapshot().savedPositionSec, f.video.currentTime)
  assert.deepEqual(f.fallbacks, [8000])
})

test('V246 stall after brief progress cannot reload a paused player', async (t) => {
  const f = await playbackRuntime(t, 2)
  f.progress()
  f.clock.advance(7000)
  f.progress()
  f.video.paused = true
  f.clock.advance(45_000)
  assert.equal(f.recovery.snapshot().reloadCount, 0)
  assert.equal(f.monitor.snapshot().stall, null)
  assert.deepEqual(f.fallbacks, [8000])
})

test('V246 cold fallback yields to natural playback before its deadline', async (t) => {
  const f = await playbackRuntime(t, 2)
  f.clock.advance(15_000)
  for (let i = 0; i < 6; i++) f.progress()
  assert.deepEqual(f.fallbacks, [15_000])
  assert.equal(f.recovery.snapshot().reloadCount, 0)
  assert.equal(f.recovery.snapshot().state, 'recovered')
})

test('V246 cold fallback cannot adopt a pause during route notification', async (t) => {
  const f = await playbackRuntime(t, 1)
  f.scope.defer(
    f.routes.subscribe((event) => {
      if (event.type === 'recovery' && event.action.action === 'route-fallback')
        f.video.paused = true
    }),
  )
  f.clock.advance(19_000)
  assert.deepEqual(f.fallbacks, [15_000])
  assert.equal(f.recovery.snapshot().reloadCount, 0)
  assert.equal(f.recovery.isRecovering(), false)
})

function stalledStartup(t: TestContext, initialPosition: number, progressing = false) {
  const scope = testScope(t),
    clock = scope.own(new FakeClock()),
    storage = new FakeStorage(),
    f = routeFixture(scope, clock, storage)
  let video: VideoSnapshot = {
    available: true,
    paused: false,
    seeking: false,
    ended: false,
    readyState: 0,
    currentTime: initialPosition,
    duration: 600,
    width: 0,
    height: 0,
    playbackRate: 1,
    effectiveRate: 1,
    bufferAheadSec: 0,
    playableBufferSec: 0,
    bufferedToEnd: false,
    frames: 0,
    mediaError: false,
    coreInitialized: false,
    manifestHasVideo: true,
  }
  let reloads = 0,
    startupFallbacks = 0,
    watchdogFallbacks = 0
  const player = {
    snapshot: () => video,
    currentTime: () => video.currentTime,
    controls: idleControls,
    playbackRate: () => video.playbackRate,
    observePlayIntent: () => () => undefined,
    reload: () => {
      reloads++
    },
    seek: () => undefined,
    setRate: () => undefined,
    play: () => undefined,
    reset: () => undefined,
    syncManifest: () => true,
  } satisfies PlayerPort
  const recovery = scope.own(new RecoveryController(currentResumePlayer(player), clock.now))
  scope.defer(() => recovery.reset())
  const start = clock.now(),
    state = f.session.get()
  const routes = monitorRoutes({
    recoveryEligible: () => true,
    firstMediaAt: () => start,
    latestRequested: () => ({
      routePolicyRevision: 0,
      generation: state.generation,
      epoch: state.epoch,
      representation: f.representation,
      targetHost: 'upos-sz-mirrorali.bilivideo.com',
    }),
    recover: () => {
      watchdogFallbacks++
      recovery.armRouteFailure('route-failure', video)
    },
    recoverStartup: () => {
      startupFallbacks++
      return { host: 'upos-sz-mirrorcos.bilivideo.com' }
    },
  })
  const monitor = scope.own(
    new PlayerMonitor(
      player,
      f.session,
      f.settings,
      f.vault,
      routes,
      monitorMeasurement(),
      recovery,
      () => true,
      clock.now,
      clock,
      undefined,
      clock.now,
    ),
  )
  monitor.tick()
  for (let i = 0; i < 19; i++) {
    clock.advance(1000)
    if (progressing)
      video = {
        ...video,
        currentTime: video.currentTime + 1,
        readyState: 4,
        width: 1920,
        height: 1080,
        coreInitialized: true,
        frames: (video.frames ?? 0) + 30,
        playableBufferSec: 40,
      }
    monitor.tick()
  }
  return { reloads, startupFallbacks, watchdogFallbacks, snapshot: monitor.snapshot() }
}

test('C-04 control: zero-position startup stall submits fallback and reloads once', (t) => {
  const f = stalledStartup(t, 0)
  assert.equal(f.startupFallbacks, 1)
  assert.equal(f.reloads, 1)
})

test('C-04 control: resumed playback with real progress does not rescue startup', (t) => {
  const f = stalledStartup(t, 120, true)
  assert.equal(f.startupFallbacks, 0)
  assert.equal(f.reloads, 0)
})

test('C-04 repro: a nonzero resume position alone must not count as observed startup progress', (t) => {
  const f = stalledStartup(t, 120)
  assert.equal(
    f.startupFallbacks,
    1,
    'a constant initial 120-second position with no frames or buffer still needs startup rescue',
  )
  assert.equal(f.reloads, 1)
})

test('C-05 control: current restore play rejection reports recovered-paused', async (t) => {
  const f = recoveryFixture(t),
    play = deferred<void>()
  f.setPlay(() => play.promise)
  f.set({ readyState: 3, width: 1920, height: 1080, coreInitialized: true })
  f.tick()
  play.reject(new Error('synthetic autoplay rejection'))
  await Promise.resolve()
  assert.equal(f.recovery.snapshot().state, 'recovered-paused')
  assert.equal(f.recovery.snapshot().reason, 'play-rejected')
})

test('C-05 control: reset invalidates a pending restore play rejection', async (t) => {
  const f = recoveryFixture(t),
    play = deferred<void>()
  f.setPlay(() => play.promise)
  f.set({ readyState: 3, width: 1920, height: 1080, coreInitialized: true })
  f.tick()
  f.recovery.reset()
  play.reject(new Error('synthetic old-lifecycle rejection'))
  await Promise.resolve()
  assert.equal(f.recovery.snapshot().state, 'healthy')
})

test('C-05 repro: old restore play rejection must not overwrite a later completed recovery', async (t) => {
  const f = recoveryFixture(t),
    firstPlay = deferred<void>()
  f.setPlay(() => firstPlay.promise)
  f.set({ readyState: 3, width: 1920, height: 1080, coreInitialized: true })
  f.tick()
  f.set({ currentTime: 121, frames: 130 })
  f.clock.advance(1000)
  f.tick()
  f.set({ currentTime: 122, frames: 160 })
  f.clock.advance(1000)
  f.tick()
  assert.equal(f.recovery.snapshot().state, 'recovered')
  f.clock.advance(90_000)
  f.setPlay(() => undefined)
  f.set({ currentTime: 220, readyState: 4 })
  f.tick()
  // Route failure after the reload breaker has expired creates a distinct action in the same lifecycle.
  f.recovery.armRouteFailure('watchdog', {
    available: true,
    paused: false,
    seeking: false,
    ended: false,
    readyState: 4,
    currentTime: 220,
    duration: 600,
    width: 1920,
    height: 1080,
    playbackRate: 1.5,
    effectiveRate: 1.5,
    bufferAheadSec: 0,
    playableBufferSec: 0,
    bufferedToEnd: false,
    frames: 100,
    mediaError: false,
    coreInitialized: true,
    manifestHasVideo: true,
  })
  f.set({ readyState: 0, width: 0, height: 0, coreInitialized: false })
  f.clock.advance(4000)
  f.tick()
  f.set({ readyState: 3, width: 1920, height: 1080, coreInitialized: true })
  f.tick()
  f.set({ currentTime: 221, frames: 190 })
  f.clock.advance(1000)
  f.tick()
  f.set({ currentTime: 222, frames: 220 })
  f.clock.advance(1000)
  f.tick()
  assert.equal(f.effects.reloads, 2)
  assert.equal(f.recovery.snapshot().state, 'recovered')
  firstPlay.reject(new Error('synthetic old-action rejection'))
  await Promise.resolve()
  assert.equal(
    f.recovery.snapshot().state,
    'recovered',
    'the previous action no longer owns current recovery status',
  )
  assert.equal(f.recovery.snapshot().savedPositionSec, 220)
})
import { idleControls } from '../../support/player.ts'
