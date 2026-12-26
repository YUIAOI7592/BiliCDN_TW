import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { PlayerMonitor } from '../../../src-v2/application/playback/player-monitor.ts'
import { RecoveryController } from '../../../src-v2/application/playback/recovery-controller.ts'
import { type StallRecoveryIntent } from '../../../src-v2/application/playback/recovery-contracts.ts'
import {
  type PlayerPort,
  type VideoSnapshot,
  type PlayerControlSnapshot,
} from '../../../src-v2/application/playback/player-contracts.ts'
import { epochId, generationId, representationId } from '../../../src-v2/domain/model.ts'
import { FakeClock } from '../../support/clock.ts'
import { testScope } from '../../support/scope.ts'
import { currentResumePlayer, idleControls } from '../../support/player.ts'
import { monitorRoutes, monitorMeasurement, monitorRecovery } from '../../support/controllers.ts'

function fixture(
  t: TestContext,
  rate: number,
  realRecovery: boolean,
  network?: { protected: boolean; restored: boolean },
) {
  const scope = testScope(t),
    clock = new FakeClock(),
    rep = representationId('video:rescue')
  let video: VideoSnapshot = {
      available: true,
      paused: false,
      seeking: false,
      ended: false,
      readyState: 4,
      currentTime: 120,
      duration: 3910,
      width: 1280,
      height: 720,
      playbackRate: rate,
      effectiveRate: rate,
      bufferAheadSec: 10,
      playableBufferSec: 10,
      bufferedToEnd: false,
      frames: 100,
      mediaError: false,
      coreInitialized: true,
      manifestHasVideo: true,
    },
    controls = idleControls(),
    active = false
  const effects: string[] = [],
    intents: StallRecoveryIntent[] = []
  const player = currentResumePlayer({
    snapshot: () => video,
    controls: () => controls,
    currentTime: () => video.currentTime,
    playbackRate: () => rate,
    syncManifest: () => true,
    reset() {},
    observePlayIntent: () => () => undefined,
    reload() {
      effects.push('reload')
      video = { ...video, readyState: 0, width: 0, height: 0, coreInitialized: false }
    },
    seek() {
      effects.push('seek')
    },
    setRate() {
      effects.push('rate')
    },
    play() {
      effects.push('play')
    },
  } satisfies PlayerPort)
  const recovery = realRecovery
    ? new RecoveryController(
        player,
        clock.now,
        undefined,
        undefined,
        () => network?.protected === true,
      )
    : null
  const port =
    recovery ??
    monitorRecovery({
      isRecovering: () => active,
    })
  if (!recovery) {
    port.armStall = (_snapshot, intent) => {
      effects.push('arm')
      intents.push(intent)
      active = true
    }
    port.cancelStall = () => {
      active = false
    }
  }
  const monitor = new PlayerMonitor(
    player,
    {
      get: () => ({
        generation: generationId(1),
        epoch: epochId(0),
        representation: rep,
        affinity: null,
        disabled: false,
        lastDecisionId: null,
      }),
    },
    { get: () => ({ disabled: false }) },
    { groupSummary: () => null },
    monitorRoutes({
      latestRequested: () => ({
        generation: generationId(1),
        epoch: epochId(0),
        representation: rep,
        targetHost: 'upos-sz-mirrorali.bilivideo.com',
        routePolicyRevision: 0,
        authorityRevision: 1,
      }),
      networkProtected: (kind) => kind === 'video' && network?.protected === true,
      networkRestored: (kind) => kind === 'video' && network?.restored === true,
      recoveryEligible: () => !network?.protected,
      recover() {
        effects.push('fallback')
        recovery?.armRouteFailure('route-failure', video)
        return { host: 'upos-sz-mirrorbos.bilivideo.com' }
      },
    }),
    monitorMeasurement(),
    port,
    () => true,
    clock.now,
    clock,
    undefined,
    clock.now,
  )
  scope.defer(() => {
    monitor.dispose()
    recovery?.dispose()
    assert.equal(clock.pendingCount, 0)
    clock.dispose()
  })
  monitor.tick()
  clock.advance(1000)
  video = { ...video, currentTime: 120 + rate, frames: 130 }
  monitor.tick()
  clock.advance(1000) // The next tick can confirm no progress rather than duplicate the prior one.
  const start = clock.now()
  const tick = () => monitor.tick(),
    advance = (ms: number) => {
      clock.advance(ms)
      tick()
    }
  return {
    monitor,
    recovery,
    player,
    clock,
    effects,
    intents,
    start,
    tick,
    advance,
    set: (patch: Partial<VideoSnapshot>) => {
      video = { ...video, ...patch }
    },
    controls: (patch: Partial<PlayerControlSnapshot>) => {
      controls = { ...controls, ...patch }
    },
    fallback: () => {
      effects.push('fallback')
      recovery?.armRouteFailure('route-failure', video)
    },
  }
}

const deadCore = { readyState: 0, width: 0, height: 0, coreInitialized: false }
const initializedCore = { readyState: 4, width: 1280, height: 720, coreInitialized: true }
const empty = { bufferAheadSec: 0, playableBufferSec: 0 }

for (const rate of [1, 2]) {
  for (const [name, source, initial, change, initialDelay, delay] of [
    ['dead core', 'route', deadCore, {}, 4000, 4000],
    ['live core', 'route', {}, {}, 30_000, 30_000],
    ['core dies', 'route', {}, deadCore, 30_000, 4000],
    ['core recovers', 'route', deadCore, initializedCore, 4000, 30_000],
    ['cold start', 'startup', empty, {}, 4000, 4000],
    ['buffer restored', 'startup', empty, { playableBufferSec: 1 }, 4000, 30_000],
    ['ordinary stall', 'stall', {}, deadCore, 12_000, 12_000],
    ['long seek', 'stall', { seeking: true }, deadCore, 30_000, 30_000],
  ] as const)
    test(`V247 reload deadline: ${name} at ${rate}x`, (t) => {
      const f = fixture(t, rate, true),
        recovery = f.recovery!,
        sample = f.player.snapshot
      let reads = 0
      f.player.snapshot = () => {
        reads++
        return sample()
      }
      const advance = (ms: number) => {
        f.clock.advance(ms)
        recovery.tick(sample())
      }
      f.set(initial)
      if (source === 'startup') recovery.armStartupFailure(sample())
      else if (source === 'stall')
        recovery.armStall(sample(), {
          id: 1,
          startedAt: f.start,
          targetSec: sample().currentTime,
          reloadAfterMs: initialDelay,
          valid: () => true,
        })
      else recovery.armRouteFailure('route-failure', sample())
      assert.equal(recovery.snapshot().deadlineAt, f.start + initialDelay)
      advance(1000)
      f.set(change)
      const before = reads
      assert.equal(recovery.snapshot().deadlineAt, f.start + initialDelay)
      assert.equal(reads, before, 'reading the estimate must not sample the player')
      advance(2000)
      assert.equal(recovery.snapshot().deadlineAt, f.start + delay)
      advance(delay - 3001)
      assert.deepEqual(f.effects, [])
      assert.equal(recovery.snapshot().deadlineAt, f.clock.now() + 1)
      advance(1)
      assert.deepEqual(f.effects, ['reload'])
      assert.equal(recovery.snapshot().remainingReloads, 1)
      assert.equal(recovery.snapshot().deadlineAt, f.clock.now() + 15_000)
    })
}

test('V247 reload deadline: unavailable samples and reset discard old estimates', (t) => {
  const f = fixture(t, 1, true),
    recovery = f.recovery!
  const stall = {
    startedAt: f.start,
    targetSec: f.player.snapshot().currentTime,
    reloadAfterMs: 12_000,
    valid: () => true,
  }
  f.set({ available: false })
  recovery.armRouteFailure('route-failure', f.player.snapshot())
  assert.equal(recovery.isRecovering(), true)
  assert.equal(recovery.snapshot().deadlineAt, undefined)
  f.set({ available: true, ...deadCore })
  recovery.tick(f.player.snapshot())
  assert.equal(recovery.snapshot().deadlineAt, f.start + 4000)
  f.set({ available: false })
  recovery.tick(f.player.snapshot())
  assert.equal(recovery.snapshot().deadlineAt, undefined)
  f.set(initializedCore)
  recovery.armStall(f.player.snapshot(), { ...stall, id: 1 })
  assert.equal(recovery.snapshot().deadlineAt, undefined)
  f.set({ available: true })
  recovery.tick(f.player.snapshot())
  assert.equal(recovery.snapshot().deadlineAt, f.start + 12_000)
  recovery.reset()
  assert.equal(recovery.snapshot().deadlineAt, undefined)
  recovery.tick(f.player.snapshot())
  recovery.armRouteFailure('watchdog', f.player.snapshot())
  assert.equal(recovery.snapshot().deadlineAt, f.start + 30_000)
  f.set(deadCore)
  recovery.armStall(f.player.snapshot(), { ...stall, id: 2 })
  assert.equal(recovery.snapshot().deadlineAt, f.start + 4000)
  f.controls({ userRevision: 2 })
  f.clock.advance(30_000)
  recovery.tick(f.player.snapshot())
  assert.equal(recovery.snapshot().reason, 'ownership-ended')
  assert.equal(recovery.snapshot().deadlineAt, undefined)
  assert.deepEqual(f.effects, [])
})

test('V247 reload deadline: protection blocks a due reload and preserves its budget', (t) => {
  const network = { protected: false, restored: false }
  const f = fixture(t, 2, true, network),
    recovery = f.recovery!
  f.set(deadCore)
  recovery.armRouteFailure('route-failure', f.player.snapshot())
  network.protected = true
  f.clock.advance(4000)
  recovery.tick(f.player.snapshot())
  assert.deepEqual(f.effects, [])
  assert.equal(recovery.snapshot().remainingReloads, 2)
  assert.equal(recovery.snapshot().deadlineAt, f.start + 4000)
  network.protected = false
  f.clock.advance(1000)
  recovery.tick(f.player.snapshot())
  assert.deepEqual(f.effects, ['reload'])
  assert.equal(recovery.snapshot().deadlineAt, f.clock.now() + 15_000)
  assert.equal(recovery.snapshot().remainingReloads, 1)
})

test('V231 monitor: network protection retains the stall origin and reloads the restored route only once', (t) => {
  const network = { protected: true, restored: false }
  const f = fixture(t, 1, true, network)
  f.tick()
  f.advance(6000)
  f.advance(6000)
  assert.equal(f.monitor.snapshot().stall?.action, 'waiting')
  assert.deepEqual(f.effects, [])
  network.protected = false
  network.restored = true
  f.advance(1000)
  assert.deepEqual(f.effects, [])
  f.advance(1000)
  assert.deepEqual(f.effects, ['reload'])
  assert.equal(f.recovery!.snapshot().reloadCount, 1)
})

test('V231 monitor: protection after arming saves the reload and natural progress ends the stall', (t) => {
  const network = { protected: false, restored: false }
  const f = fixture(t, 1, true, network)
  f.tick()
  f.advance(6000)
  assert.deepEqual(f.effects, ['fallback'])
  network.protected = true
  f.advance(6000)
  f.advance(1000)
  assert.equal(f.recovery!.snapshot().reloadCount, 0)
  network.protected = false
  network.restored = true
  f.set({ currentTime: 123, frames: 160 })
  f.advance(1000)
  f.set({ currentTime: 124, frames: 190 })
  f.advance(1000)
  assert.deepEqual(f.effects, ['fallback'])
})

for (const rate of [1, 2]) {
  test(`I-T05 later dead-core route intent retains its four-second deadline rate=${rate}`, (t) => {
    const f = fixture(t, rate, true)
    f.tick()
    f.advance(5000)
    f.set({ readyState: 0, width: 0, height: 0, coreInitialized: false })
    f.fallback()
    f.advance(1000)
    assert.equal(f.recovery?.snapshot().deadlineAt, f.start + 9000)
    f.advance(2999)
    assert.equal(f.effects.filter((effect) => effect === 'reload').length, 0)
    f.advance(1)
    assert.equal(f.effects.filter((effect) => effect === 'reload').length, 1)
    assert.equal(f.effects.filter((effect) => effect === 'fallback').length, 1)
  })
  test(`U-T02 ordinary stall fallback at 5999/6000 rate=${rate}`, (t) => {
    const f = fixture(t, rate, false)
    f.tick()
    f.advance(5999)
    assert.deepEqual(f.effects, [])
    f.advance(1)
    assert.deepEqual(f.effects, ['arm', 'fallback'])
    assert.equal(f.intents[0]?.startedAt, f.start)
    assert.equal(f.intents[0]?.reloadAfterMs, 12000)
  })
  for (const pending of [false, true])
    test(`U-T03 long seek grace 14999/15000 pending=${pending} rate=${rate}`, (t) => {
      const f = fixture(t, rate, false)
      f.set({ seeking: !pending })
      f.controls({ pendingSeekGoal: pending })
      f.tick()
      f.advance(1000)
      f.advance(14999)
      assert.deepEqual(f.effects, [])
      f.advance(1)
      assert.deepEqual(f.effects, ['arm', 'fallback'])
      assert.equal(f.intents[0]?.reloadAfterMs, 30000)
    })
  test(`U-T04 promotion keeps original start and never downgrades rate=${rate}`, (t) => {
    const f = fixture(t, rate, false)
    f.tick()
    f.advance(5000)
    f.set({ seeking: true })
    f.tick()
    f.advance(1000)
    assert.deepEqual(f.effects, [])
    f.set({ seeking: false })
    f.advance(9000)
    assert.deepEqual(f.effects, [], 'seek completion only establishes the new comparison baseline')
    f.advance(1000)
    assert.deepEqual(f.effects, ['arm', 'fallback'])
    assert.equal(f.intents[0]?.startedAt, f.start)
    assert.equal(f.intents[0]?.reloadAfterMs, 30000)
  })
  test(`U-T05 one progress blip retains the original stall deadline rate=${rate}`, (t) => {
    const f = fixture(t, rate, false)
    f.tick()
    f.advance(5999)
    f.set({ currentTime: 121 + rate, frames: 160 })
    f.tick()
    f.advance(1)
    assert.deepEqual(
      f.effects,
      [],
      'new motion cannot authorize fallback at a short sample boundary',
    )
    f.advance(1000)
    assert.deepEqual(
      f.effects,
      ['arm', 'fallback'],
      'one progress blip preserves the original stall deadline',
    )
  })
  test(`I-T01 ordinary 6/12/15 ends once at 27000 rate=${rate}`, (t) => {
    const f = fixture(t, rate, true)
    f.tick()
    f.advance(5999)
    assert.deepEqual(f.effects, [])
    f.advance(1)
    assert.deepEqual(f.effects, ['fallback'])
    f.advance(5999)
    assert.equal(
      f.effects.some((effect) => effect === 'reload'),
      false,
    )
    f.advance(1)
    assert.deepEqual(f.effects, ['fallback', 'reload'])
    f.advance(14999)
    assert.equal(f.recovery?.isRecovering(), true)
    f.advance(1)
    assert.equal(f.recovery?.snapshot().reason, 'reload-timeout')
    for (let i = 0; i < 120; i++) f.advance(1000)
    assert.deepEqual(f.effects, ['fallback', 'reload'])
  })
  test(`I-T02 early transport fallback shares episode and reload quota rate=${rate}`, (t) => {
    const f = fixture(t, rate, true)
    f.tick()
    f.advance(1000)
    f.fallback()
    f.tick()
    assert.equal(f.recovery?.snapshot().deadlineAt, f.clock.now() + 30_000)
    f.advance(5000)
    assert.equal(f.recovery?.snapshot().deadlineAt, f.start + 12_000)
    assert.equal(f.effects.filter((e) => e === 'fallback').length, 1)
    f.advance(6000)
    assert.equal(f.effects.filter((e) => e === 'reload').length, 1)
    assert.equal(f.recovery?.snapshot().reloadCount, 1)
  })
  test(`I-T03 already armed ordinary stall promotes without another fallback rate=${rate}`, (t) => {
    const f = fixture(t, rate, true)
    f.tick()
    f.advance(6000)
    f.set({ seeking: true })
    f.controls({ seekRevision: 1 })
    f.advance(1000)
    f.set({ seeking: false })
    f.advance(8000)
    assert.equal(f.effects.filter((e) => e === 'fallback').length, 1)
    f.advance(14999)
    assert.equal(f.effects.includes('reload'), false)
    f.advance(1)
    assert.equal(f.effects.filter((e) => e === 'reload').length, 1)
  })
  test(`I-T04 one-second scheduler bounds phase delay rate=${rate}`, (t) => {
    const f = fixture(t, rate, true)
    f.tick()
    f.clock.advance(250)
    f.monitor.start()
    f.clock.advance(5750)
    assert.deepEqual(f.effects, [])
    f.clock.advance(250)
    assert.deepEqual(f.effects, ['fallback'])
    f.clock.advance(6000)
    assert.deepEqual(f.effects, ['fallback', 'reload'])
    f.clock.advance(15000)
    assert.equal(f.recovery?.snapshot().reason, 'reload-timeout')
    assert.equal(f.clock.now() - f.start, 27250)
  })
}
