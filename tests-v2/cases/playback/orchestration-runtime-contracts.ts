import { CatalogSettingsStore } from '../../support/catalog-settings.ts'
import { createRuntimeIds } from '../../../src-v2/platform/runtime-ids.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { type TestContext } from 'node:test'
import { playurlResult } from '../../support/playurl.ts'
import { RuntimeController } from '../../../src-v2/application/runtime-controller.ts'
import { PagePlayinfoAdapter } from '../../../src-v2/adapters/playurl/page-playinfo.ts'
import { LifecycleController } from '../../../src-v2/application/lifecycle-controller.ts'
import { ControlCommands } from '../../../src-v2/application/control-commands.ts'
import { RouteCoordinator } from '../../../src-v2/application/routing/route-coordinator.ts'
import { SessionStore } from '../../../src-v2/state/session-store.ts'
import { RestrictionStore } from '../../../src-v2/state/restriction-store.ts'
import { EvidenceStore } from '../../../src-v2/state/evidence-store.ts'
import { SignedRouteVault } from '../../../src-v2/state/signed-route-vault.ts'
import { MeasurementMetaStore } from '../../../src-v2/state/measurement-meta-store.ts'
import { type VideoSnapshot } from '../../../src-v2/application/playback/player-contracts.ts'
import { type NavigationPort } from '../../../src-v2/application/lifecycle-contracts.ts'
import { type DomainEvent } from '../../../src-v2/application/routing/route-contracts.ts'
import {
  decisionId,
  generationId,
  epochId,
  representationId,
  recoveryActionId,
} from '../../../src-v2/domain/model.ts'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { FakeStorage } from '../../support/storage.ts'
import { FakeClock } from '../../support/clock.ts'
import { testScope } from '../../support/scope.ts'
import { deferred } from '../../support/deferred.ts'
import { fixture, media } from '../../support/runtime-fixture.ts'
import { SETTINGS_KEY, defaultSettings } from '../../../src-v2/state/settings-store.ts'

for (const fixedHost of [null, TRUSTED_CATALOG[0]]) {
  test(`V246 settings: reset preserves a new plan created by the final ${fixedHost ? 'fixed' : 'automatic'} notification`, async (t) => {
    const storage = new FakeStorage()
    storage.values.set(SETTINGS_KEY, { ...defaultSettings(0), fixedHost })
    const f = fixture(t, storage)
    const payload = media(7)
    const url = payload.data.dash.video[0]!.base_url
    f.playurl.transform(payload, 'trusted-api', 'fixture', { contentId: '7', requestSequence: 1 })
    const before = f.routes.policyRevision()
    const observed: boolean[] = []
    f.scope.defer(
      f.settings.subscribe((state) => {
        observed.push(state.considerNativeSources)
        if (state.considerNativeSources) f.request(url)
      }),
    )
    const pending = f.commands.resetSettings()
    assert.equal(f.settings.get().considerNativeSources, false)
    await pending
    assert.ok(f.routes.snapshot().activePlan)
    assert.ok(f.routes.latestRequested('video'))
    assert.deepEqual(observed, [false, true])
    assert.equal(f.routes.policyRevision() - before, fixedHost ? 1 : 2)
  })
}

test('V246 settings: ineffective edits keep the plan while actual exclusions revoke it', async (t) => {
  const [host, other] = TRUSTED_CATALOG
  const storage = new FakeStorage()
  storage.values.set(SETTINGS_KEY, defaultSettings(0))
  const f = fixture(t, storage)
  const before = f.routes.policyRevision()
  await f.commands.setCatalogEnabled(other, true)
  assert.equal(f.routes.policyRevision(), before)
  await f.commands.updateSettings({ fixedHost: host })
  const fixed = f.routes.policyRevision()
  assert.equal(fixed, before + 1)
  await f.commands.setCatalogEnabled(other, false)
  await f.commands.updateSettings({ considerNativeSources: false })
  assert.equal(f.routes.policyRevision(), fixed)
  assert.equal(f.settings.get().catalogOverrides[other], false)
  await f.commands.setCatalogEnabled(host, false)
  assert.equal(f.routes.policyRevision(), fixed + 1)
  await f.commands.updateSettings({ fixedHost: null })
  assert.equal(f.routes.policyRevision(), fixed + 2)
  assert.equal(f.routes.isCatalogOnly(), true)
  assert.equal(f.settings.get().catalogOverrides[other], false)
  storage.remote(SETTINGS_KEY, {
    ...f.settings.get(),
    catalogOverrides: { [host]: false, [other]: false },
  })
  assert.equal(f.routes.policyRevision(), fixed + 2)
  await f.commands.setCatalogEnabled(other, true)
  assert.equal(f.routes.policyRevision(), fixed + 3)
})

// Named scenarios create only their prerequisite state; resources belong to this test.

function createRuntimeControlResources() {
  const calls: string[] = []
  const video: VideoSnapshot = {
    available: true,
    paused: false,
    seeking: false,
    ended: false,
    readyState: 4,
    currentTime: 10,
    duration: 100,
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
  }
  let routeListener: (event: DomainEvent) => void = () => undefined
  const routeControl = {
    observePlaybackFacts: () => undefined,
    latestRequested: () => null,
    recoveryEligible: () => true,
    subscribe(listener: (event: DomainEvent) => void) {
      routeListener = listener
      return () => {
        routeListener = () => undefined
      }
    },
    invalidateForUserSetting: () => {
      calls.push('routes.invalidate')
    },
  } satisfies ConstructorParameters<typeof RuntimeController>[1]
  const monitor = {
    subscribe: () => () => undefined,
    start: () => {
      calls.push('monitor.start')
    },
    stop: () => {
      calls.push('monitor.stop')
    },
    reset: () => {
      calls.push('monitor.reset')
    },
  } satisfies ConstructorParameters<typeof RuntimeController>[3]
  return {
    calls,
    video,
    get routeListener() {
      return routeListener
    },
    routeControl,
    monitor,
  }
}

async function createNativeSwitchInvalidatesPlansBeforeCancellingProbeAndRecoveryWork1Context1(
  t: TestContext,
) {
  const scope = testScope(t)
  const clock = scope.own(new FakeClock())
  const storage = new FakeStorage()
  const settings = scope.own(new CatalogSettingsStore(storage, clock.now))
  const block1 = createRuntimeControlResources()
  const { routeControl, video, calls, monitor } = block1
  const runtime = scope.own(
    new RuntimeController(
      settings,
      routeControl,
      {
        snapshot: () => video,
        reset: () => {
          calls.push('player.reset')
        },
      },
      monitor,
      {
        reset: () => {
          calls.push('measurement.reset')
        },
      },
      {
        reset: () => {
          calls.push('recovery.reset')
        },
        armRouteFailure: () => {
          calls.push('recovery.arm')
        },
      },
      {
        setEnabled: () => {
          calls.push('visibility')
        },
      },
      { subscribeEpoch: () => () => undefined },
    ),
  )
  runtime.install()
  runtime.install()
  calls.length = 0
  await settings.update({ considerNativeSources: true })
  return {
    calls,
    clock,
    get routeListener() {
      return block1.routeListener
    },
    runtime,
    settings,
    storage,
  }
}

function createLifecycleResources(t: TestContext) {
  const scope = testScope(t)
  const clock = scope.own(new FakeClock())
  const storage = new FakeStorage()
  const settings = scope.own(new CatalogSettingsStore(storage, clock.now))
  const session = new SessionStore()
  const block1 = createRuntimeControlResources()
  const { calls, monitor } = block1
  const restrictions = scope.own(new RestrictionStore(storage, clock.now))
  const evidence = scope.own(new EvidenceStore(storage, clock.now))
  const meta = new MeasurementMetaStore(storage, clock.now)
  return { scope, clock, storage, settings, session, calls, monitor, restrictions, evidence, meta }
}

async function createClearLearningScenario(t: TestContext) {
  const resources = createLifecycleResources(t)
  const { scope, clock, storage, settings, session, calls, monitor, restrictions, evidence, meta } =
    resources
  const evidenceGate = deferred<void>()
  const commands = new ControlCommands(
    settings,
    {
      clear: async () => {
        calls.push('restrictions.clear')
        await restrictions.clear()
      },
    },
    {
      clear: async () => {
        calls.push('evidence.clear')
        await evidenceGate.promise
        await evidence.clear()
      },
    },
    {
      clear: async () => {
        calls.push('meta.clear')
        await meta.clear()
      },
    },
  )
  calls.length = 0
  await restrictions.add({
    host: TRUSTED_CATALOG[0],
    kind: 'all',
    type: 'black',
    reason: 'user',
    expireAt: clock.now() + 60000,
  })
  return {
    calls,
    clock,
    commands,
    releaseEvidence: evidenceGate.resolve,
    evidence,
    meta,
    monitor,
    restrictions,
    scope,
    session,
    settings,
    storage,
  }
}

async function checkClearLearningOrder(t: TestContext): Promise<void> {
  const base = await createClearLearningScenario(t)

  assert.strictEqual(
    base.restrictions.has(TRUSTED_CATALOG[0], 'audio', 'black'),
    true,
    'UI blacklist remains applicable to audio',
  )
  base.meta.update({ catalogCursor: 2, lastChallengeAt: base.clock.now() })
  await base.evidence.record(TRUSTED_CATALOG[0], 'video', {
    requestId: 'clear-learning-positive',
    at: base.clock.now(),
    source: 'transport',
    outcome: 'success',
    throughputMbps: 10,
    ttfbMs: 10,
    failureKind: null,
  })
  assert.ok(base.evidence.get(TRUSTED_CATALOG[0], 'video'))
  base.calls.length = 0
  const pending = base.commands.clearLearning()
  base.scope.defer(() => {
    base.releaseEvidence()
    return pending
  })
  assert.deepEqual(
    base.calls,
    ['evidence.clear'],
    'later stores must wait for evidence persistence',
  )
  base.releaseEvidence()
  await pending
  assert.equal(base.evidence.get(TRUSTED_CATALOG[0], 'video'), null)
  assert.equal(base.restrictions.has(TRUSTED_CATALOG[0], 'audio', 'black'), false)
  assert.strictEqual(
    base.calls.join(','),
    'evidence.clear,restrictions.clear,meta.clear',
    'learning clear order is application-owned',
  )
  assert.strictEqual(
    base.storage.values.has('bilicdn.v2.meta'),
    true,
    'measurement metadata clear is confirmed in its existing key',
  )
  assert.deepEqual(base.meta.get(), { catalogCursor: 0, lastChallengeAt: 0 })
}

test('nested page hints retain the latest accepted assignment when the adapter is released', (t) => {
  const scope = testScope(t),
    page: { __playinfo__?: unknown } = {},
    first = {},
    latest = {}
  scope.defineGlobal('unsafeWindow', { configurable: true, value: page })
  const adapter = scope.own(
    new PagePlayinfoAdapter(
      (payload) => {
        if (payload === first) page.__playinfo__ = latest
        return true
      },
      () => true,
    ),
  )
  adapter.install()
  page.__playinfo__ = first
  adapter.dispose()
  assert.equal(page.__playinfo__, latest)
})

async function checkLifecycleOwnership(t: TestContext): Promise<void> {
  const base = createLifecycleResources(t)
  const vault = new SignedRouteVault(),
    routes = new RouteCoordinator(
      base.clock,
      base.session,
      base.settings,
      base.restrictions,
      base.evidence,
      vault,
      createRuntimeIds(),
    )
  let pageKey = '/video/a',
    transformed = 0,
    accept = true
  let navigationListener: () => void = () => undefined
  const navigation: NavigationPort = {
    key: () => pageKey,
    subscribe(listener) {
      navigationListener = listener
      return () => {
        navigationListener = () => undefined
      }
    },
  }
  const lifecycle = base.scope.own(
    new LifecycleController(
      base.session,
      base.settings,
      vault,
      routes,
      {
        transform: () => {
          transformed++
          return playurlResult(accept)
        },
      },
      { install: () => undefined, dispose: () => undefined },
      base.monitor,
      base.clock.now,
      navigation,
      base.clock,
    ),
  )
  assert.strictEqual(typeof location, 'undefined', 'lifecycle contract has no browser globals')
  lifecycle.start()
  const initial = base.session.get().generation
  lifecycle.start()
  assert.strictEqual(base.session.get().generation, initial, 'lifecycle installation is idempotent')
  lifecycle.acceptPageAssignment({})
  base.clock.advance(0)
  assert.strictEqual(transformed, 1, 'accepted page assignment is not ingested twice by microtask')
  pageKey = '/video/b'
  navigationListener()
  assert.ok(
    base.session.get().generation !== initial,
    'navigation observation advances generation without browser API access',
  )
  await base.settings.update({ disabled: true })

  assert.strictEqual(base.session.get().disabled, true, 'disable starts a disabled generation')
  await base.settings.update({ disabled: false })
  accept = false
  lifecycle.acceptPageAssignment({})
  const beforeDispose = transformed
  lifecycle.dispose()
  base.clock.advance(0)
  assert.strictEqual(
    transformed,
    beforeDispose,
    'disposed lifecycle ignores queued page assignments',
  )
}

async function checkNativeSwitchInvalidatesPlansBeforeCancellingProbeAndRecoveryWork1(
  t: TestContext,
): Promise<void> {
  const base =
    await createNativeSwitchInvalidatesPlansBeforeCancellingProbeAndRecoveryWork1Context1(t)

  assert.strictEqual(
    base.calls.join(','),
    'visibility,routes.invalidate,measurement.reset,recovery.reset',
    'Native switch invalidates plans before cancelling probe and recovery work',
  )
  base.calls.length = 0
  base.storage.remote('bilicdn.v2.settings', {
    ...base.settings.get(),
    considerNativeSources: false,
    updatedAt: base.settings.get().updatedAt + 1,
  })
  assert.strictEqual(
    base.calls.join(','),
    'visibility,routes.invalidate,measurement.reset,recovery.reset',
    'remote settings use the same coordination path',
  )
  base.calls.length = 0
  base.storage.remote('bilicdn.v2.settings', {
    ...base.settings.get(),
    blockHttpDns: false,
    earlyRetryEnabled: false,
    blockWebRtc: false,
    updatedAt: base.settings.get().updatedAt + 1,
  })
  assert.strictEqual(
    base.calls.join(','),
    'visibility',
    'unrelated setting does not reset route or recovery',
  )
  base.runtime.reset()
  assert.strictEqual(
    base.calls.slice(1).join(','),
    'monitor.reset,measurement.reset,recovery.reset,player.reset',
    'generation reset has one explicit owner and order',
  )
  const fallback: DomainEvent = {
    type: 'recovery',
    at: base.clock.now(),
    action: {
      action: 'route-fallback',
      id: recoveryActionId('test-recovery'),
      kind: 'video',
      identity: {
        generation: generationId(1),
        epoch: epochId(0),
        representation: representationId('test-rep'),
        authorityRevision: 1,
        kind: 'video',
      },
      decision: {
        action: 'pass',
        target: { type: 'request' },
        id: decisionId('fallback'),
        reason: 'test',
        routeType: 'root-original',
        host: TRUSTED_CATALOG[0],
        ranking: [],
      },
    },
  }
  base.calls.length = 0
  base.routeListener(fallback)
  assert.strictEqual(
    base.calls.join(','),
    'recovery.arm',
    'fallback arms only application-owned recovery',
  )
  base.runtime.dispose()
  base.calls.length = 0
  base.routeListener(fallback)
  assert.strictEqual(base.calls.length, 0, 'runtime disposal removes routing subscription')
}

test('V2222 failed lifecycle startup abandons subscriptions and queued work', (t) => {
  const { scope, clock, settings, session, calls, monitor } = createLifecycleResources(t)
  const failure = new Error('settings subscription failed during startup')
  const disposeFailure = new Error('page playinfo cleanup failed')
  let navigate = () => {},
    path = '/video/old',
    transformations = 0
  const lifecycle = scope.own(
    new LifecycleController(
      session,
      {
        get: () => settings.get(),
        subscribe: () => {
          throw failure
        },
      },
      { reset: () => calls.push('vault.reset') },
      { resetEpoch: () => calls.push('routes.reset') },
      {
        transform: () => {
          transformations++
          return playurlResult(false)
        },
      },
      {
        install: () => {
          lifecycle.acceptPageAssignment({})
        },
        dispose: () => {
          calls.push('playinfo.dispose')
          if (calls.filter((call) => call === 'playinfo.dispose').length === 1) throw disposeFailure
        },
      },
      monitor,
      clock.now,
      {
        key: () => path,
        subscribe(listener) {
          navigate = listener
          return () => {
            calls.push('navigation.unsubscribe')
          }
        },
      },
      clock,
    ),
  )
  assert.throws(
    () => lifecycle.start(),
    (error) => error === failure,
  )
  assert.deepEqual(calls.slice(-3), ['navigation.unsubscribe', 'playinfo.dispose', 'monitor.stop'])
  const before = session.get()
  const started = calls.filter((call) => call === 'monitor.start').length
  path = '/video/new'
  navigate()
  clock.advance(0)
  assert.equal(session.get(), before)
  assert.equal(calls.filter((call) => call === 'monitor.start').length, started)
  assert.equal(lifecycle.acceptPageAssignment({}), false)
  assert.equal(transformations, 1)
})

test(
  'Native switch invalidates plans before cancelling probe and recovery work [1]',
  { timeout: 5000 },
  async (t) => {
    await checkNativeSwitchInvalidatesPlansBeforeCancellingProbeAndRecoveryWork1(t)
  },
)

test(
  'clear learning awaits each store before starting the next [2]',
  { timeout: 5000 },
  async (t) => {
    await checkClearLearningOrder(t)
  },
)

test(
  'lifecycle installation, navigation, disable and disposal retain ownership [3]',
  { timeout: 5000 },
  async (t) => {
    await checkLifecycleOwnership(t)
  },
)
