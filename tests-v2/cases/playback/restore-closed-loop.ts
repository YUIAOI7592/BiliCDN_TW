import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { rescuePlayerFixture } from '../../support/rescue-player.ts'
import { deferred } from '../../support/deferred.ts'
import { sustainedPlayback, type RescueProgressSample } from '../../support/rescue-acceptance.ts'
import {
  advanceRestore,
  type RestorePlan,
} from '../../../src-v2/application/playback/recovery-restore.ts'

test('V246 restore: only consecutive verified steps advance the actual plan', () => {
  const attempt = { kind: 'rate' as const, proof: {} }
  const command = { attempt: null, positionAttempt: null, positionBaseline: null, issuedAt: 0 }
  const steps: RestorePlan['step'][] = [
    { phase: 'position', ...command },
    { phase: 'rate', ...command },
    { phase: 'play', attempt, issuedAt: 1 },
    { phase: 'progress', attempt, issuedAt: 1, progress: { positionSec: 1, at: 2, restoredAt: 1 } },
  ]
  for (const [i, step] of steps.entries())
    for (const [j, next] of steps.entries()) {
      const plan: RestorePlan = {
        targetSec: 1,
        step,
        nativeUsed: { position: false, rate: false },
        channel: 'none',
        result: 'pending',
      }
      assert.equal(advanceRestore(plan, next), j === i + 1)
      assert.equal(plan.step, j === i + 1 ? next : step)
    }
})

function fixture(
  t: TestContext,
  rate: number,
  fault: 'seek' | 'rate' | 'both' | 'none',
  zero = false,
) {
  const f = rescuePlayerFixture(t, rate),
    video = f.video()
  let position = video.currentTime,
    nativeRate = rate,
    target = NaN,
    playAt: number | null = null
  const writes: { kind: string; value: number }[] = [],
    calls = { seek: 0, rate: 0 }
  Object.defineProperty(video, 'currentTime', {
    configurable: true,
    get: () => position,
    set: (value: number) => {
      position = value
      writes.push({ kind: 'position', value })
    },
  })
  Object.defineProperty(video, 'playbackRate', {
    configurable: true,
    get: () => nativeRate,
    set: (value: number) => {
      nativeRate = value
      writes.push({ kind: 'rate', value })
    },
  })
  f.site.seek = function (...args: unknown[]) {
    calls.seek++
    if (fault !== 'seek' && fault !== 'both') video.currentTime = Number(args[0])
  }
  f.site.setPlaybackRate = function (value: number) {
    calls.rate++
    if (fault !== 'rate' && fault !== 'both') video.playbackRate = value
  }
  f.healthy()
  if (zero) {
    video.currentTime = 0
    f.tick()
  }
  target = video.currentTime
  f.recovery.armStall(f.player.snapshot(), {
    id: 1,
    startedAt: f.clock.now(),
    targetSec: target,
    reloadAfterMs: 12000,
    valid: () => true,
  })
  f.returns.reload = () => {
    f.core(null)
    Object.assign(video, {
      paused: true,
      currentTime: 0,
      playbackRate: rate === 1 ? 2 : 1,
      readyState: 0,
      videoWidth: 0,
      videoHeight: 0,
    })
  }
  f.advance(12000)
  f.tick()
  f.core({ state: { initialized: true }, getMpd: () => ({ video: [{}] }) })
  Object.assign(video, { readyState: 4, videoWidth: 1280, videoHeight: 720 })
  writes.length = 0
  f.returns.play = () => {
    video.paused = false
    playAt = f.clock.now()
  }
  const progress = () => {
    if (!video.paused && !video.seeking) {
      video.currentTime += video.playbackRate
      video.frames += 30
    }
    f.advance(1000)
  }
  const sample = (): RescueProgressSample => ({
    at: f.clock.now(),
    position: video.currentTime,
    frames: video.frames,
    rate: video.playbackRate,
    owner: 'same',
    paused: video.paused,
    seeking: video.seeking,
    ended: video.ended,
    error: !!video.error,
    reloadCount: f.recovery.snapshot().reloadCount,
  })
  return { ...f, calls, writes, target, progress, sample, playAt: () => playAt }
}

for (const rate of [1, 2]) {
  for (const outcome of ['progress', 'gap', 'timeout', 'resolved', 'finished'] as const)
    test(`V247 SDK play settlement after first progress: ${outcome} at ${rate}x`, async (t) => {
      const f = fixture(t, rate, 'none'),
        pending = deferred<void>()
      f.returns.play = () => {
        f.video().paused = false
        return pending.promise
      }
      f.tick()
      assert.equal(f.recovery.snapshot().restoration?.phase, 'progress')
      f.progress()
      const first = f.recovery.snapshot()
      assert.equal(first.state, 'waiting')
      assert.equal(first.deadlineAt, f.clock.now() + 15_000)
      if (outcome === 'finished') f.progress()
      if (outcome === 'resolved') pending.resolve()
      else pending.reject(Error('synthetic late play rejection'))
      await pending.promise.catch(() => {})
      assert.equal(f.video().paused, false)
      if (outcome !== 'finished') assert.deepEqual(f.recovery.snapshot(), first)
      if (outcome === 'timeout') {
        f.advance(14_999)
        assert.equal(f.recovery.snapshot().state, 'waiting')
        f.advance(1)
        assert.equal(f.recovery.snapshot().state, 'failed')
        assert.equal(f.recovery.snapshot().reason, 'progress-not-sustained')
      } else {
        if (outcome === 'gap') {
          f.advance(1000)
          f.progress()
          assert.equal(f.recovery.snapshot().state, 'waiting')
          assert.equal(f.recovery.snapshot().deadlineAt, first.deadlineAt)
        }
        if (outcome !== 'finished') f.progress()
        assert.equal(f.recovery.snapshot().reason, 'recovered')
      }
      assert.equal(f.recovery.snapshot().source, 'stall')
      assert.equal(f.recovery.snapshot().remainingReloads, 1)
      assert.deepEqual(f.calls, { seek: 1, rate: 1 })
      assert.deepEqual(
        f.effects.map((e) => e.method),
        ['reload', 'play'],
      )
    })

  test(`V247 rejected SDK play with a paused video still reports pause at ${rate}x`, async (t) => {
    const f = fixture(t, rate, 'none'),
      pending = deferred<void>()
    f.returns.play = () => pending.promise
    f.tick()
    assert.equal(f.video().paused, true)
    assert.equal(f.recovery.snapshot().restoration?.phase, 'play')
    pending.reject(Error('synthetic blocked play'))
    await pending.promise.catch(() => {})
    assert.equal(f.recovery.snapshot().state, 'recovered-paused')
    assert.equal(f.recovery.snapshot().reason, 'play-rejected')
    assert.equal(f.video().paused, true)
    assert.deepEqual(f.calls, { seek: 1, rate: 1 })
    assert.deepEqual(
      f.effects.map((e) => e.method),
      ['reload', 'play'],
    )
  })

  test(`V246 delayed SDK play waits for real progress at ${rate}x`, async (t) => {
    const f = fixture(t, rate, 'none'),
      pending = deferred<void>()
    f.returns.play = () => pending.promise
    f.tick()
    f.clock.advance(1000 / rate + 1)
    assert.equal(f.video().paused, true)
    assert.equal(f.video().currentTime, f.target)
    f.video().paused = false
    pending.resolve()
    await pending.promise
    assert.equal(f.recovery.snapshot().state, 'waiting')
    assert.equal(f.recovery.snapshot().restoration?.phase, 'progress')
    f.progress()
    assert.equal(f.recovery.snapshot().state, 'waiting')
    f.progress()
    assert.equal(f.recovery.snapshot().reason, 'recovered')
    assert.equal(f.effects.filter((e) => e.method === 'play').length, 1)
  })
  for (const change of ['backwards', 'ahead', 'rate', 'owner'])
    test(`V246 delayed SDK play rejects ${change} at ${rate}x`, async (t) => {
      const f = fixture(t, rate, 'none'),
        pending = deferred<void>()
      f.returns.play = () => pending.promise
      f.tick()
      f.clock.advance(2000)
      f.video().paused = false
      if (change === 'backwards') f.video().currentTime = f.target - 1.01
      if (change === 'ahead') f.video().currentTime = f.target + 2 * rate + 1.01
      if (change === 'rate') f.video().playbackRate = 3
      if (change === 'owner') f.pointer()
      pending.resolve()
      await pending.promise
      f.tick()
      assert.equal(f.recovery.snapshot().state, 'failed')
      assert.equal(
        f.recovery.snapshot().reason,
        change === 'owner' ? 'ownership-ended' : 'restore-mismatch',
      )
      assert.equal(f.effects.filter((e) => e.method === 'play').length, 1)
    })
  for (const fault of ['seek', 'rate', 'both', 'none'] as const)
    test(`SR2-I01 native verified restoration corrects ${fault} within six ticks and sustains fifteen seconds rate=${rate}`, (t) => {
      const f = fixture(t, rate, fault)
      f.tick()
      if (fault === 'none') assert.equal(f.recovery.snapshot().state, 'waiting')
      for (let i = 0; i < 6; i++) f.progress()
      assert.equal(f.recovery.snapshot().state, 'recovered')
      assert.equal(f.recovery.snapshot().reason, 'recovered')
      assert.equal(f.recovery.snapshot().savedPositionSec, f.target)
      assert.equal(f.video().playbackRate, rate)
      assert.notEqual(f.playAt(), null)
      const expected = f.target + (rate * (f.clock.now() - f.playAt()!)) / 1000
      assert.ok(
        Math.abs(f.video().currentTime - expected) <= 0.000001,
        'actual native position must follow the saved target',
      )
      assert.deepEqual(f.calls, { seek: 1, rate: 1 })
      assert.equal(f.effects.filter((e) => e.method === 'play').length, 1)
      assert.equal(f.effects.filter((e) => e.method === 'reload').length, 1)
      assert.equal(f.writes.filter((w) => w.kind === 'position' && w.value === f.target).length, 1)
      assert.equal(f.writes.filter((w) => w.kind === 'rate' && w.value === rate).length, 1)
      const tail = [f.sample()],
        before = f.effects.length
      for (let i = 0; i < 15; i++) {
        f.progress()
        tail.push(f.sample())
      }
      assert.equal(sustainedPlayback(tail, rate), true)
      assert.equal(f.effects.length, before)
    })
  test(`SR2-I02 ignored seek at an already correct zero needs no native correction rate=${rate}`, (t) => {
    const f = fixture(t, rate, 'seek', true)
    f.tick()
    for (let i = 0; i < 6; i++) f.progress()
    assert.equal(f.recovery.snapshot().state, 'recovered')
    assert.equal(f.writes.filter((w) => w.kind === 'position' && w.value === 0).length, 0)
    assert.deepEqual(f.calls, { seek: 1, rate: 1 })
  })
  test(`SR2-I03 asynchronous seek does not permit early rate or play rate=${rate}`, async (t) => {
    const f = fixture(t, rate, 'seek'),
      pending = deferred<void>()
    f.site.seek = function () {
      f.video().seeking = true
      return pending.promise
    }
    f.tick()
    assert.equal(f.calls.rate, 0)
    assert.equal(f.effects.filter((e) => e.method === 'play').length, 0)
    f.advance(999)
    assert.equal(f.calls.rate, 0)
    f.video().currentTime = f.target
    f.video().seeking = false
    f.video().dispatchEvent(new Event('seeked'))
    pending.resolve()
    await Promise.resolve()
    await Promise.resolve()
    f.advance(1)
    for (let i = 0; i < 3; i++) f.progress()
    assert.equal(f.recovery.snapshot().state, 'recovered')
    assert.equal(f.video().playbackRate, rate)
  })
  test(`SR2-I04 ignored seek correction observes the 999/1000 ms boundary rate=${rate}`, (t) => {
    const f = fixture(t, rate, 'seek')
    f.tick()
    f.advance(999)
    assert.equal(f.writes.length, 0)
    assert.equal(f.calls.rate, 0)
    f.advance(1)
    assert.equal(f.writes.filter((w) => w.kind === 'position').length, 1)
    assert.equal(f.calls.rate, 1)
    assert.equal(f.effects.filter((e) => e.method === 'play').length, 1)
  })
  test(`SR2-I09 wrong speed after play cannot turn frame progress into recovered rate=${rate}`, (t) => {
    const f = fixture(t, rate, 'none')
    f.tick()
    f.video().playbackRate = rate === 1 ? 2 : 1
    f.progress()
    assert.equal(f.recovery.snapshot().state, 'failed')
    assert.equal(f.recovery.snapshot().reason, 'restore-mismatch')
    assert.equal(f.recovery.snapshot().restoration?.result, 'mismatch')
    assert.equal(f.effects.filter((e) => e.method === 'reload').length, 1)
  })
  test(`SR2-I10 a new operation in the SDK play getter blocks the stale call rate=${rate}`, (t) => {
    const f = fixture(t, rate, 'none')
    let called = 0,
      reads = 0
    const setRate = f.site.setPlaybackRate
    f.site.setPlaybackRate = (value) => {
      setRate(value)
      // Install after the tick's observer rebinding, at the actual restore boundary.
      Object.defineProperty(f.site, 'play', {
        configurable: true,
        get() {
          reads++
          f.pointer()
          return () => {
            called++
            f.video().paused = false
          }
        },
      })
    }
    f.tick()
    assert.ok(reads > 0, 'the SDK play getter must run before cancellation is accepted')
    assert.equal(called, 0)
    assert.equal(f.video().paused, true)
    assert.equal(f.recovery.isRecovering(), false)
  })
  test(`SR2-I11 cached SDK rate cannot conceal a wrong native playback rate=${rate}`, (t) => {
    const f = fixture(t, rate, 'none')
    f.tick()
    f.site.getPlaybackRate = () => rate
    f.video().playbackRate = rate === 1 ? 2 : 1
    for (let i = 0; i < 3; i++) f.progress()
    assert.notEqual(f.recovery.snapshot().state, 'recovered')
    assert.equal(f.recovery.snapshot().reason, 'restore-mismatch')
  })
  test(`SR2-I12 unknown native rate after play cannot be replaced by the SDK cache rate=${rate}`, (t) => {
    const f = fixture(t, rate, 'none')
    f.tick()
    f.site.getPlaybackRate = () => rate
    Object.defineProperty(f.video(), 'playbackRate', { configurable: true, get: () => NaN })
    for (let i = 0; i < 3; i++) {
      f.video().currentTime += rate
      f.video().frames += 30
      f.advance(1000)
    }
    assert.notEqual(f.recovery.snapshot().state, 'recovered')
    assert.equal(
      f.recovery.isRecovering(),
      true,
      'unknown facts keep the original bounded wait: ' + JSON.stringify(f.recovery.snapshot()),
    )
  })
  test(`SR2-I13 advancing SDK cache cannot supply missing native time progress rate=${rate}`, (t) => {
    const f = fixture(t, rate, 'none')
    f.tick()
    let cached = f.target
    f.site.getCurrentTime = () => cached
    for (let i = 0; i < 3; i++) {
      cached += rate
      f.video().frames += 30
      f.advance(1000)
    }
    assert.notEqual(f.recovery.snapshot().state, 'recovered')
    assert.equal(f.recovery.isRecovering(), true, JSON.stringify(f.recovery.snapshot()))
    assert.equal(f.video().currentTime, f.target)
  })
  test(`SR2-I14 failed native correction is not erased by wrong-position playback rate=${rate}`, (t) => {
    const f = fixture(t, rate, 'seek'),
      video = f.video()
    const position = Object.getOwnPropertyDescriptor(video, 'currentTime')!
    let corrections = 0
    Object.defineProperty(video, 'currentTime', {
      ...position,
      set() {
        corrections++
      },
    })
    f.tick()
    f.advance(1000)
    f.advance(14_000)
    assert.equal(f.recovery.snapshot().reason, 'reload-timeout')
    video.paused = false
    video.playbackRate = rate
    for (let i = 0; i < 120; i++) {
      position.set!.call(video, video.currentTime + 0.1)
      video.frames += 30
      f.advance(1000)
      assert.notEqual(f.recovery.snapshot().state, 'recovered')
    }
    assert.equal(
      corrections,
      1,
      'the ineffective correction cannot obtain another attempt after termination',
    )
    assert.equal(f.effects.filter((e) => e.method === 'reload').length, 1)
    assert.equal(f.effects.filter((e) => e.method === 'play').length, 0)
  })
  test(`SR2-I15 a recurrence in the fifteen-second tail is rejected despite recovered state rate=${rate}`, (t) => {
    const f = fixture(t, rate, 'both')
    f.tick()
    for (let i = 0; i < 6; i++) f.progress()
    assert.equal(f.recovery.snapshot().state, 'recovered')
    const samples = [f.sample()],
      calls = f.effects.length
    for (let i = 0; i < 15; i++) {
      if (i === 7) f.advance(1000)
      else f.progress()
      samples.push(f.sample())
    }
    assert.equal(sustainedPlayback(samples, rate), false)
    assert.equal(f.effects.length, calls)
  })
  test(`SR2-I16 pending SDK rate cannot force native correction before settlement rate=${rate}`, async (t) => {
    const f = fixture(t, rate, 'rate'),
      pending = deferred<void>()
    f.site.setPlaybackRate = () => {
      f.calls.rate++
      return pending.promise
    }
    f.tick()
    f.advance(1000)
    assert.equal(f.writes.filter((row) => row.kind === 'rate').length, 0)
    assert.equal(f.effects.filter((e) => e.method === 'play').length, 0)
    pending.resolve()
    await Promise.resolve()
    await Promise.resolve()
    f.advance(1)
    assert.equal(f.writes.filter((row) => row.kind === 'rate').length, 1)
    for (let i = 0; i < 3; i++) f.progress()
    assert.equal(f.recovery.snapshot().state, 'recovered')
    assert.equal(f.calls.rate, 1)
  })
  for (const kind of ['position', 'rate'] as const) {
    test(`SR2-I05 ineffective native ${kind} correction is used once and expires rate=${rate}`, (t) => {
      const f = fixture(t, rate, kind === 'position' ? 'seek' : 'rate'),
        video = f.video()
      const key = kind === 'position' ? 'currentTime' : 'playbackRate'
      const before = Object.getOwnPropertyDescriptor(video, key)!
      let corrections = 0
      Object.defineProperty(video, key, {
        ...before,
        set() {
          corrections++
        },
      })
      f.tick()
      f.advance(1000)
      assert.equal(corrections, 1)
      assert.equal(f.effects.filter((e) => e.method === 'play').length, 0)
      f.advance(13_999)
      assert.equal(f.recovery.isRecovering(), true)
      f.advance(1)
      assert.equal(f.recovery.snapshot().reason, 'reload-timeout')
      for (let i = 0; i < 120; i++) f.advance(1000)
      assert.equal(corrections, 1)
      assert.equal(f.effects.filter((e) => e.method === 'reload').length, 1)
      assert.notEqual(f.recovery.snapshot().state, 'recovered')
    })
    test(`SR2-I06 new operation inside native ${kind} correction blocks later effects rate=${rate}`, (t) => {
      const f = fixture(t, rate, kind === 'position' ? 'seek' : 'rate'),
        video = f.video()
      const key = kind === 'position' ? 'currentTime' : 'playbackRate'
      const before = Object.getOwnPropertyDescriptor(video, key)!
      Object.defineProperty(video, key, {
        ...before,
        set(value: number) {
          before.set!.call(video, value)
          f.pointer()
        },
      })
      f.tick()
      f.advance(1000)
      assert.equal(f.effects.filter((e) => e.method === 'play').length, 0)
      if (kind === 'position') assert.equal(f.calls.rate, 0)
      assert.equal(f.recovery.isRecovering(), false)
    })
  }
  test(`SR2-I07 pending SDK seek cannot force a native write or survive reset rate=${rate}`, async (t) => {
    const f = fixture(t, rate, 'seek'),
      pending = deferred<void>()
    let started = 0
    f.site.seek = () => {
      started++
      return pending.promise
    }
    f.tick()
    assert.equal(started, 1)
    assert.equal(f.recovery.isRecovering(), true)
    f.advance(1000)
    f.advance(5000)
    assert.deepEqual(f.writes, [])
    assert.equal(f.calls.rate, 0)
    f.recovery.reset()
    pending.reject(new Error('old SDK work'))
    await Promise.resolve()
    await Promise.resolve()
    assert.equal(f.recovery.snapshot().state, 'healthy')
    f.advance(1000)
    assert.deepEqual(f.writes, [])
    assert.equal(f.effects.filter((e) => e.method === 'play').length, 0)
    assert.equal(f.recovery.isRecovering(), false)
  })
  for (const value of [NaN, Infinity])
    test(`SR2-I08 unknown native ${String(value)} cannot acknowledge restoration rate=${rate}`, (t) => {
      const f = fixture(t, rate, 'seek'),
        video = f.video()
      Object.defineProperty(video, 'currentTime', {
        configurable: true,
        get: () => value,
        set() {
          throw Error('unknown cannot authorize a write')
        },
      })
      f.tick()
      f.advance(1000)
      assert.equal(f.calls.rate, 0)
      assert.equal(f.effects.filter((e) => e.method === 'play').length, 0)
      assert.notEqual(f.recovery.snapshot().state, 'recovered')
    })
}
