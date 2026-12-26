import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { RecoveryController } from '../../../src-v2/application/playback/recovery-controller.ts'
import {
  type RecoveryPlayerPort,
  type RestoreAttempt,
  type RestoreCommand,
  type RestoreReadback,
} from '../../../src-v2/application/playback/recovery-contracts.ts'
import type {
  PlayerPort,
  VideoSnapshot,
} from '../../../src-v2/application/playback/player-contracts.ts'
import { FakeClock } from '../../support/clock.ts'
import { testScope } from '../../support/scope.ts'
import { idleControls } from '../../support/player.ts'

function fixture(t: TestContext, rate: number, target = 120, reloadAtZero = false) {
  const scope = testScope(t),
    clock = scope.own(new FakeClock())
  const origin = reloadAtZero ? clock.now() : 0,
    now = () => clock.now() - origin
  let active = true,
    pending = false,
    nativeUsed = false,
    effect = true,
    rateEffect = true
  let onRead = () => {}
  let onCommand = (_command: RestoreCommand) => {}
  let onPlay: () => unknown = () => undefined
  const calls: string[] = [],
    controls = { ...idleControls() }
  const video: { -readonly [K in keyof VideoSnapshot]: VideoSnapshot[K] } = {
    available: true,
    paused: false,
    seeking: false,
    ended: false,
    readyState: 4,
    currentTime: target,
    duration: 600,
    width: 1280,
    height: 720,
    playbackRate: rate,
    effectiveRate: rate,
    bufferAheadSec: 30,
    playableBufferSec: 30,
    bufferedToEnd: false,
    frames: 100,
    mediaError: false,
    coreInitialized: true,
    manifestHasVideo: true,
  }
  const records = new Map<
    object,
    { command: RestoreCommand; landing: RestoreReadback['landing'] }
  >()
  const player = {
    controls: () => ({ ...controls }),
    currentTime: () => video.currentTime,
    playbackRate: () => video.playbackRate,
    snapshot: () => ({ ...video }),
    captureResumePosition: () => ({ positionSec: target, proof: null }),
    validateResumePosition: () => true,
    observePlayIntent: () => () => {},
    prepareReload() {
      const revision = controls.reloadRevision
      const valid = () => active && controls.reloadRevision === revision
      return {
        valid,
        dispatch: (commit: () => boolean) => {
          if (!valid() || !commit() || !valid()) throw Error('Fixture reload expired')
          return this.reload()
        },
      }
    },
    reload() {
      calls.push('reload')
      controls.reloadRevision++
      controls.coreReloadRevision = controls.reloadRevision
      Object.assign(video, {
        paused: true,
        currentTime: 0,
        readyState: 0,
        width: 0,
        height: 0,
        coreInitialized: false,
      })
    },
    ownedReload: (revision) => active && revision === controls.reloadRevision,
    seek() {
      throw Error('The controller must use the verified restore port')
    },
    setRate() {
      throw Error('The controller must use the verified restore port')
    },
    play() {
      calls.push('play')
      video.paused = false
      return onPlay()
    },
    performRestore(command) {
      onCommand(command)
      calls.push(`sdk:${command.kind}:${command.value}`)
      const attempt: RestoreAttempt = { kind: command.kind, proof: {} }
      records.set(attempt.proof, { command, landing: null })
      if (command.kind === 'rate' && rateEffect) video.playbackRate = command.value
      return attempt
    },
    readRestore(attempt) {
      onRead()
      const record = records.get(attempt.proof)!
      if (
        record.command.kind === 'position' &&
        !video.seeking &&
        Math.abs(video.currentTime - record.command.value) <= 1
      )
        record.landing ??= { positionSec: video.currentTime, at: now() }
      return {
        owned: active,
        channel: nativeUsed ? 'native' : 'sdk',
        status: pending ? 'pending' : 'settled',
        positionSec: Number.isFinite(video.currentTime) ? video.currentTime : null,
        rate: video.playbackRate,
        paused: video.paused,
        seeking: video.seeking,
        readyState: video.readyState,
        landing: record.landing,
      }
    },
    correctRestore(attempt) {
      calls.push(`native:${attempt.kind}`)
      nativeUsed = true
      const record = records.get(attempt.proof)!
      if (effect && attempt.kind === 'position') video.currentTime = record.command.value
      if (effect && attempt.kind === 'rate') video.playbackRate = record.command.value
    },
  } satisfies RecoveryPlayerPort & Pick<PlayerPort, 'currentTime' | 'reload' | 'seek' | 'setRate'>
  const recovery = new RecoveryController(player, now, () => active)
  scope.defer(() => {
    recovery.dispose()
    assert.equal(clock.pendingCount, 0)
  })
  recovery.tick(video)
  recovery.armStall(video, {
    id: 1,
    startedAt: now() - (reloadAtZero ? 12000 : 0),
    targetSec: target,
    reloadAfterMs: 12000,
    valid: () => active,
  })
  clock.advance(reloadAtZero ? 0 : 12000)
  recovery.tick(video)
  assert.deepEqual(calls, ['reload'])
  Object.assign(video, { readyState: 4, width: 1280, height: 720, coreInitialized: true })
  const tick = (ms = 0) => {
    clock.advance(ms)
    recovery.tick(video)
  }
  return {
    clock,
    onCommand: (fn: (command: RestoreCommand) => void) => {
      onCommand = fn
    },
    recovery,
    video,
    calls,
    tick,
    pending: (value: boolean) => {
      pending = value
    },
    effect: (value: boolean) => {
      effect = value
    },
    rateEffect: (value: boolean) => {
      rateEffect = value
    },
    used: () => {
      nativeUsed = true
    },
    onRead: (fn: () => void) => {
      onRead = fn
    },
    onPlay: (fn: () => unknown) => {
      onPlay = fn
    },
    revoke: () => {
      active = false
    },
  }
}

for (const outcome of ['resolve', 'reject'] as const)
  test(`SDK play can reset recovery synchronously before its promise will ${outcome}`, async (t) => {
    const f = fixture(t, 1)
    let readsAfterReset = 0
    f.onPlay(() => {
      f.recovery.reset()
      f.onRead(() => {
        readsAfterReset++
      })
      return outcome === 'resolve' ? Promise.resolve() : Promise.reject(Error('SDK play failed'))
    })
    f.tick()
    f.tick(1000)
    const stateAfterPlay = f.recovery.snapshot().state
    await Promise.resolve()
    assert.equal(f.calls.at(-1), 'play')
    assert.equal(stateAfterPlay, 'healthy')
    assert.equal(f.recovery.snapshot().state, 'healthy')
    assert.equal(f.recovery.isRecovering(), false)
    assert.equal(readsAfterReset, 0)
  })

for (const rate of [1, 2]) {
  test(`SR2-U-R01 Recovery waits 999/1000 ms then confirms native position before rate and play rate=${rate}`, (t) => {
    const f = fixture(t, rate)
    f.tick()
    f.tick(999)
    assert.equal(f.calls.filter((v) => v.startsWith('native:')).length, 0)
    f.tick(1)
    assert.deepEqual(f.calls, [
      'reload',
      'sdk:position:120',
      'native:position',
      `sdk:rate:${rate}`,
      'play',
    ])
    assert.equal(f.recovery.snapshot().state, 'waiting')
    assert.equal(f.recovery.snapshot().restoration?.phase, 'progress')
  })
  test(`SR2-U-R02 pending command never authorizes forced correction rate=${rate}`, (t) => {
    const f = fixture(t, rate)
    f.pending(true)
    f.tick()
    f.tick(5000)
    assert.deepEqual(f.calls, ['reload', 'sdk:position:120'])
    f.video.currentTime = 120
    f.tick()
    assert.equal(
      f.calls.at(-1),
      'play',
      'actual landing can be confirmed while the SDK promise is pending',
    )
  })
  test(`SR2-U-R03 an ineffective correction cannot become recovered from wrong-position frames rate=${rate}`, (t) => {
    const f = fixture(t, rate)
    f.effect(false)
    f.tick()
    f.tick(1000)
    for (let i = 0; i < 13; i++) {
      f.video.currentTime += 0.1
      f.video.frames! += 30
      f.tick(1000)
    }
    assert.notEqual(f.recovery.snapshot().state, 'recovered')
    f.tick(999)
    assert.equal(f.recovery.isRecovering(), true)
    f.tick(1)
    assert.equal(f.recovery.snapshot().reason, 'reload-timeout')
    for (let i = 0; i < 120; i++) f.tick(1000)
    assert.deepEqual(f.calls, ['reload', 'sdk:position:120', 'native:position'])
  })
  test(`SR2-U-R04 native fallback already consumed cannot obtain a second correction rate=${rate}`, (t) => {
    const f = fixture(t, rate)
    f.used()
    f.tick()
    f.tick(1000)
    f.tick(1000)
    assert.deepEqual(f.calls, ['reload', 'sdk:position:120'])
  })
  test(`SR2-U-R05 readback reentry cannot commit rate or play after qualification loss rate=${rate}`, (t) => {
    const f = fixture(t, rate)
    f.onRead(f.revoke)
    f.tick()
    f.tick(1000)
    assert.deepEqual(f.calls, ['reload', 'sdk:position:120'])
    assert.equal(f.recovery.isRecovering(), false)
  })
  test(`SR2-U-R06 a true zero is acknowledged without native correction rate=${rate}`, (t) => {
    const f = fixture(t, rate, 0)
    f.tick()
    assert.deepEqual(f.calls, ['reload', 'sdk:position:0', `sdk:rate:${rate}`, 'play'])
  })
  test(`SR2-U-R07 the existing end-of-media clipping remains exact rate=${rate}`, (t) => {
    const f = fixture(t, rate, 600)
    f.tick()
    f.tick(1000)
    assert.equal(f.video.currentTime, 599.9)
    assert.deepEqual(f.calls, [
      'reload',
      'sdk:position:599.9',
      'native:position',
      `sdk:rate:${rate}`,
      'play',
    ])
  })
}

test('V226 R08: rate restoration validates the old-rate interval before accepting its new baseline', (t) => {
  const f = fixture(t, 2)
  f.video.currentTime = 120
  f.video.playbackRate = 1
  f.video.paused = false
  f.onCommand((command) => {
    if (command.kind === 'rate') {
      f.clock.advance(5000)
      f.video.currentTime += 5
    }
  })
  f.tick()
  assert.equal(f.recovery.snapshot().state, 'waiting')
  assert.equal(f.recovery.snapshot().restoration?.phase, 'progress')
  assert.equal(f.video.currentTime, 125)
  assert.equal(f.video.playbackRate, 2)
  assert.equal(f.calls.filter((v) => v === 'play').length, 1)
})

for (const position of [NaN, 123])
  test(`V226 R07: rate correction waits for a valid position baseline position=${position}`, (t) => {
    const f = fixture(t, 2)
    f.video.currentTime = 120
    f.video.playbackRate = 1
    f.rateEffect(false)
    f.tick()
    assert.equal(f.recovery.snapshot().restoration?.phase, 'rate')
    f.video.currentTime = position
    f.tick(1000)
    assert.equal(f.calls.includes('native:rate'), false)
    f.video.currentTime = 120
    f.tick(1000)
    assert.equal(f.calls.filter((call) => call === 'native:rate').length, 1)
    assert.equal(f.video.playbackRate, 2)
  })

test('V2218 recovery: a submitted reload at time zero keeps ownership and restores in order', (t) => {
  const f = fixture(t, 2, 0, true)
  assert.equal(f.recovery.snapshot().state, 'reloading')
  assert.equal(f.recovery.snapshot().deadlineAt, 15000)
  assert.equal(f.recovery.snapshot().nextAction, 'await-core')
  f.tick()
  assert.deepEqual(f.calls, ['reload', 'sdk:position:0', 'sdk:rate:2', 'play'])
  assert.equal(f.recovery.snapshot().restoration?.phase, 'progress')
  assert.equal(f.recovery.snapshot().remainingReloads, 1)
})

test('V2218 recovery: a submitted reload at time zero retains the fifteen second deadline', (t) => {
  const f = fixture(t, 1, 120, true)
  f.pending(true)
  f.tick(14999)
  assert.equal(f.recovery.isRecovering(), true)
  f.tick(1)
  assert.equal(f.recovery.snapshot().reason, 'reload-timeout')
  assert.equal(f.recovery.snapshot().remainingReloads, 1)
  assert.deepEqual(f.calls, ['reload', 'sdk:position:120'])
})
