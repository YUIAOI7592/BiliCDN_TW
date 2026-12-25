import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { epochId, generationId, representationId } from '../../../src-v2/domain/model.ts'
import { bufferLimitSeconds } from '../../../src-v2/domain/dynamic-buffer.ts'
import { DynamicBufferController } from '../../../src-v2/application/playback/dynamic-buffer-controller.ts'
import { type MonitorSnapshot } from '../../../src-v2/application/playback/monitor-contracts.ts'
import { PlayerAdapter } from '../../../src-v2/adapters/player/player.ts'
import { playurlResult } from '../../support/playurl.ts'
import { createMutablePlaybackResources, idleControls } from '../../support/player.ts'
import { testScope } from '../../support/scope.ts'

test('V240 buffer caps use original media seconds, combined bps and remaining duration', () => {
  for (const [bps, limit] of [
    [4_000_000, 180],
    [6_000_000, 150],
    [12_000_000, 110],
    [12_180_000, 105],
    [24_000_000, 70],
  ] as const) {
    assert.equal(bufferLimitSeconds(70, bps, 500), limit)
    assert.ok(((limit - 70) * bps) / 8e6 <= 60)
    if (limit > 70) assert.ok(((limit + 20) * bps * 1.2) / 8e6 <= 240)
  }
  assert.equal(bufferLimitSeconds(70, 4e6, 179.999), 175)
  assert.equal(bufferLimitSeconds(70, 4e6, 180), 180)
  assert.equal(bufferLimitSeconds(70, 4e6, 181), 180)
  assert.equal(bufferLimitSeconds(70, 4e6, 65), 70)
  // Total budget binds at 80 s (+20 s retained) at 16 Mbps.
  assert.equal(bufferLimitSeconds(70, 15_999_999, 500), 80)
  assert.equal(bufferLimitSeconds(70, 16_000_000, 500), 80)
  assert.equal(bufferLimitSeconds(70, 16_000_001, 500), 75)
  // Additional budget binds at 80 s extra at 6 Mbps.
  assert.equal(bufferLimitSeconds(70, 5_999_999, 500), 150)
  assert.equal(bufferLimitSeconds(70, 6_000_001, 500), 145)
})

function playerCore(initial = [70, 70, 70]) {
  const values = [...initial]
  const writes: number[][] = []
  const listeners = new Set<() => void>()
  const hooks = {
    read: (_index: number) => {},
    write: (_index: number) => {},
  }
  function read(index: number) {
    hooks.read(index)
    return values[index]!
  }
  function write(index: number, value: number) {
    values[index] = value
    writes.push([index, value])
    hooks.write(index)
  }
  const dash = {
    getBufferTimeAtTopQuality: () => read(1),
    setBufferTimeAtTopQuality: (value: number) => write(1, value),
    getBufferTimeAtTopQualityLongForm: () => read(2),
    setBufferTimeAtTopQualityLongForm: (value: number) => write(2, value),
    on: (event: string, callback: () => void) => {
      if (event === 'quotaExceeded') listeners.add(callback)
    },
    off: (event: string, callback: () => void) => {
      if (event === 'quotaExceeded') listeners.delete(callback)
    },
  }
  return {
    values,
    writes,
    hooks,
    listeners,
    dash,
    getStableBufferTime: () => read(0),
    setStableBufferTime: (value: number) => write(0, value),
    getCorePlayer: () => dash,
  }
}

function bufferFixture(t: TestContext, initial?: number[]) {
  const scope = testScope(t)
  const state = {
    core: playerCore(initial),
    bitrateBps: 4e6,
    samplesMbps: [55, 100, 65],
    current: true,
    visible: true,
    dragging: false,
    video: { ...createMutablePlaybackResources().playerSnapshot, isConnected: true, error: null },
  }
  const sdk = { __core: () => state.core }
  class FixtureAdapter extends PlayerAdapter {
    protected override player() {
      return sdk
    }
    override video() {
      return state.video as unknown as HTMLVideoElement
    }
    override controls() {
      return { ...idleControls(), dragging: state.dragging }
    }
  }
  const player = new FixtureAdapter(
    { transform: () => playurlResult(false), lifecycleKey: () => 'scope' },
    {
      scheduler: { timeout: () => () => undefined },
      isActuallyVisible: () => state.visible,
      subscribeControlLoss: () => () => undefined,
    },
  )
  const controller = new DynamicBufferController(player, () => ({
    bitrateBps: state.bitrateBps,
    samplesMbps: state.samplesMbps,
    current: () => state.current,
  }))
  scope.defer(() => assert.equal(state.core.listeners.size, 0))
  scope.defer(() => player.reset())
  scope.defer(() => controller.reset())
  let tick = 0
  function observe(override: Partial<MonitorSnapshot> = {}, ahead = state.core.values[0]!) {
    const rate = state.video.playbackRate
    tick++
    state.video.bufferAheadSec = ahead
    state.video.playableBufferSec = ahead / rate
    controller.tick({
      video: state.video,
      routingPlayback: {
        generation: generationId(1),
        epoch: epochId(1),
        representation: representationId('test'),
        routePolicyRevision: 1,
        sampledAt: tick * 1000,
        sampledTick: tick * 1000,
        playbackRate: rate,
        playbackRevision: player.playbackRevision(),
        bufferAheadSec: ahead,
        playableBufferSec: ahead / rate,
      },
      stableProgressMs: 10000,
      stableProgressTicks: 10,
      progressObservation: 'progress',
      recoveryActive: false,
      watchdog: 'healthy',
      stallTicks: 0,
      startupRescue: { state: 'not-needed', ageSec: 15 },
      ...override,
    })
  }
  return { state, player, controller, observe }
}

for (const rate of [1, 2]) {
  test(`V240 buffer ${rate}x respects a 20 second SDK starting target and restores it`, (t) => {
    const { state, observe, controller } = bufferFixture(t, [20, 20, 20])
    state.video.playbackRate = rate
    observe()
    assert.deepEqual(state.core.values, [35, 35, 35])
    for (let i = 0; i < 10; i++) observe()
    assert.deepEqual(state.core.values, [140, 140, 140])
    controller.reset()
    assert.deepEqual(state.core.values, [20, 20, 20])
    assert.equal(state.core.listeners.size, 0)
  })

  test(`V240 buffer ${rate}x increases gradually and backs down through consecutive bitrate rises`, (t) => {
    const { state, observe } = bufferFixture(t)
    state.video.playbackRate = rate
    observe()
    assert.deepEqual(state.core.values, [85, 85, 85])
    observe({}, 60)
    assert.deepEqual(state.core.values, [85, 85, 85])
    for (let n = 0; n < 10; n++) observe()
    assert.deepEqual(state.core.values, [180, 180, 180])
    for (const [bps, expected] of [
      [6e6, 150],
      [12.18e6, 105],
      [24e6, 70],
    ] as const) {
      state.bitrateBps = bps
      observe()
      assert.deepEqual(state.core.values, [expected, expected, expected])
    }
    assert.equal(state.core.listeners.size, 0)
  })
}

test('V240 buffer restores each owned field on stop and preserves an intervening site edit', (t) => {
  const { state, controller, observe } = bufferFixture(t, [70, 75, 80])
  observe()
  assert.deepEqual(state.core.values, [85, 90, 95])
  state.core.values[1] = 30
  controller.reset()
  assert.deepEqual(state.core.values, [70, 30, 80])
  assert.equal(state.core.listeners.size, 0)
})

test('V240 buffer no adjustment with unknown, steady, slow, stale or inadequate supply', (t) => {
  const { state, observe } = bufferFixture(t)
  for (const samples of [[], [50, 100], [50, 51, 52], [2, 4, 3], [60, 40, 9], [NaN, 45, 67]]) {
    state.samplesMbps = samples
    observe()
  }
  state.samplesMbps = [25, 40, 50]
  for (const bps of [NaN, 0, Infinity]) {
    state.bitrateBps = bps
    observe()
  }
  state.bitrateBps = 4e6
  state.current = false
  observe()
  assert.deepEqual(state.core.writes, [])
})

test('V240 buffer fill level, visible playback, genuine progress, continuous reserve and end gates', (t) => {
  const { state, observe } = bufferFixture(t, [40, 70, 70])
  observe({}, 31.9)
  state.core.values[0] = 70
  observe({ progressObservation: 'stalled' })
  observe({ stableProgressTicks: 9 })
  observe({ stableProgressMs: 9999 })
  observe({ recoveryActive: true })
  observe({ routingPlayback: null })
  observe({}, 19)
  state.visible = false
  observe()
  state.visible = true
  state.dragging = true
  observe()
  state.dragging = false
  state.video.duration = state.video.currentTime + 74.9
  observe()
  state.video.duration = null
  observe()
  assert.deepEqual(state.core.writes, [])
})

test('V240 buffer latest transfers and actual rate control supply without scaling the data budget', (t) => {
  const { state, observe } = bufferFixture(t)
  state.samplesMbps = [25, 7, 9]
  observe()
  assert.deepEqual(state.core.writes, [])
  state.video.playbackRate = 1
  observe()
  assert.deepEqual(state.core.values, [85, 85, 85])
  state.current = false
  observe()
  assert.deepEqual(state.core.values, [70, 70, 70])
  assert.equal(state.core.listeners.size, 0)
})

test('V240 buffer missing SDK read, write or quota cleanup capabilities prevent all adjustments', (t) => {
  for (const missing of ['getBufferTimeAtTopQualityLongForm', 'setBufferTimeAtTopQuality', 'off']) {
    const { state, observe } = bufferFixture(t)
    Reflect.deleteProperty(state.core.dash, missing)
    observe()
    assert.deepEqual(state.core.writes, [])
    assert.equal(state.core.listeners.size, 0)
  }
})

test('V240 buffer partial setter failure rolls back only committed fields and blocks this core', (t) => {
  const { state, observe } = bufferFixture(t)
  state.core.hooks.write = (index) => {
    if (index === 1 && state.core.values[1] === 85) throw Error('setter threw after mutation')
  }
  observe()
  observe()
  assert.deepEqual(state.core.values, [70, 70, 70])
  assert.deepEqual(state.core.writes, [
    [0, 85],
    [1, 85],
    [0, 70],
    [1, 70],
  ])
  assert.equal(state.core.listeners.size, 0)
})

test('V240 buffer readback mismatch preserves the site value and releases the other fields', (t) => {
  const { state, observe } = bufferFixture(t)
  state.core.hooks.write = (index) => {
    if (index === 1) state.core.values[1] = 32
  }
  observe()
  observe()
  assert.deepEqual(state.core.values, [70, 32, 70])
  assert.deepEqual(state.core.writes, [
    [0, 85],
    [1, 85],
    [0, 70],
  ])
  assert.equal(state.core.listeners.size, 0)
})

test('V240 buffer transient readback exception rechecks the pending write before cleanup', (t) => {
  const { state, observe } = bufferFixture(t)
  let first = true
  state.core.hooks.read = (index) => {
    if (first && index === 1 && state.core.values[1] === 85) {
      first = false
      throw Error('readback')
    }
  }
  observe()
  assert.deepEqual(state.core.values, [70, 70, 70])
  assert.equal(state.core.listeners.size, 0)
})

test('V240 buffer site edit during active adjustment is never overwritten by a later tick', (t) => {
  const { state, observe } = bufferFixture(t)
  observe()
  state.core.values[1] = 95
  observe()
  observe()
  assert.deepEqual(state.core.values, [70, 95, 70])
  assert.equal(state.core.listeners.size, 0)
})

test('V240 buffer quota event restores retained fields and defers to the site for this core', (t) => {
  const { state, observe } = bufferFixture(t)
  observe()
  state.core.values[0] = 30
  const [quota] = state.core.listeners
  quota!()
  assert.deepEqual(state.core.values, [30, 70, 70])
  state.core.values[0] = 70
  observe()
  assert.deepEqual(state.core.values, [70, 70, 70])
  assert.equal(state.core.listeners.size, 0)
})

test('V240 buffer core replacement does not write either core, late quota cannot affect new owner', (t) => {
  const { state, observe } = bufferFixture(t)
  observe()
  const old = state.core
  const [quota] = old.listeners
  state.core = playerCore()
  observe()
  assert.equal(old.listeners.size, 0)
  assert.equal(old.writes.length, 3)
  assert.deepEqual(state.core.writes, [])
  observe()
  quota!()
  assert.deepEqual(state.core.values, [85, 85, 85])
  assert.equal(state.core.listeners.size, 1)
})

test('V240 buffer content reset releases only the still-current lease and rejects late events', (t) => {
  const { state, player, observe } = bufferFixture(t)
  observe()
  const [quota] = state.core.listeners
  player.reset()
  assert.deepEqual(state.core.values, [70, 70, 70])
  assert.equal(state.core.listeners.size, 0)
  observe()
  quota!()
  assert.deepEqual(state.core.values, [85, 85, 85])
})

test('V240 buffer reentrant reset during a setter prevents any further increase', (t) => {
  const { state, controller, observe } = bufferFixture(t)
  state.core.hooks.write = () => controller.reset()
  observe()
  assert.deepEqual(state.core.writes, [
    [0, 85],
    [0, 70],
  ])
  assert.equal(state.core.listeners.size, 0)
})

test('V240 buffer reentrant route loss on SDK read prevents adjustment', (t) => {
  const { state, observe } = bufferFixture(t)
  state.core.hooks.read = () => {
    state.current = false
  }
  observe()
  assert.deepEqual(state.core.writes, [])
  assert.equal(state.core.listeners.size, 0)
})

test('V240 buffer invalid media time and malformed player targets cannot justify a raise', (t) => {
  const { state, observe } = bufferFixture(t)
  state.video.currentTime = -1
  observe()
  state.video.currentTime = 10
  for (const value of [NaN, Infinity, -1, 0]) {
    state.core.values[1] = value
    observe()
  }
  assert.deepEqual(state.core.writes, [])
})

test('V240 buffer supply variability threshold includes 25 percent of peak and both fast transfers', (t) => {
  const { state, observe } = bufferFixture(t)
  state.samplesMbps = [10, 12, 9.999]
  observe()
  state.samplesMbps = [15.01, 20, 16]
  observe()
  assert.deepEqual(state.core.writes, [])
  state.samplesMbps = [15, 20, 16]
  observe()
  assert.deepEqual(state.core.values, [85, 85, 85])
  state.samplesMbps = [20, 9.99, 20]
  observe()
  assert.deepEqual(state.core.values, [70, 70, 70])
  state.samplesMbps = [20, 10, 10]
  observe()
  assert.deepEqual(state.core.values, [85, 85, 85])
})

test('V240 buffer late SDK write to a prior field is detected before completing the adjustment', (t) => {
  const { state, observe } = bufferFixture(t)
  state.core.hooks.write = (index) => {
    if (index === 2) state.core.values[0] = 45
  }
  observe()
  assert.deepEqual(state.core.values, [45, 70, 70])
  assert.equal(state.core.listeners.size, 0)
})

test('V240 buffer synchronous quota during a setter revokes remaining fields', (t) => {
  const { state, observe } = bufferFixture(t)
  state.core.hooks.write = () => {
    for (const quota of state.core.listeners) quota()
  }
  observe()
  observe()
  assert.deepEqual(state.core.writes, [
    [0, 85],
    [0, 70],
  ])
  assert.equal(state.core.listeners.size, 0)
})
