import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { PlayerAdapter } from '../../../src-v2/adapters/player/player.ts'
import { RecoveryController } from '../../../src-v2/application/playback/recovery-controller.ts'
import type { SeekRouteIntent } from '../../../src-v2/application/playback/recovery-contracts.ts'
import { FakeClock } from '../../support/clock.ts'
import { testScope } from '../../support/scope.ts'
import { TransportAdapter } from '../../../src-v2/adapters/transport/transport.ts'
import { createTransportHookResources } from '../transport/adapters-resources.ts'
import { installProgressEvent } from '../../support/progress-event.ts'
import { SessionStore } from '../../../src-v2/state/session-store.ts'
import { FakeStorage } from '../../support/storage.ts'
import { CatalogSettingsStore } from '../../support/catalog-settings.ts'
import { RouteCoordinator } from '../../../src-v2/application/routing/route-coordinator.ts'
import { PlayurlController } from '../../../src-v2/application/playurl/playurl-controller.ts'
import { PlayurlAdapter } from '../../../src-v2/adapters/playurl/playurl.ts'
import { EvidenceStore } from '../../../src-v2/state/evidence-store.ts'
import { RestrictionStore } from '../../../src-v2/state/restriction-store.ts'
import { SignedRouteVault } from '../../../src-v2/state/signed-route-vault.ts'
import { createRuntimeIds } from '../../../src-v2/platform/runtime-ids.ts'
import { deferred } from '../../support/deferred.ts'
import { bufferTarget } from '../../../src-v2/domain/dynamic-buffer.ts'

function dragFixture(
  t: TestContext,
  captureSegmentWindow: () => (() => boolean) | null = () => () => true,
) {
  const scope = testScope(t)
  const clock = scope.own(new FakeClock())
  const document = new EventTarget()
  class Hit extends EventTarget {
    constructor(readonly role: 'progress' | 'volume' | 'video' | 'player') {
      super()
    }
    contains(target: unknown) {
      return target instanceof Hit
    }
    closest(selector: string): Hit | null {
      if (selector.includes('.bpx-player-container')) return region
      if (this.role === 'volume' && selector.includes('slider')) return this
      return this.role === 'progress' && selector.includes('.bpx-player-progress') ? this : null
    }
  }
  const region = new Hit('player')
  const progress = new Hit('progress')
  class Pointer extends Event {
    constructor(
      type: string,
      readonly hit: Hit,
      readonly pointerId = 7,
      readonly trusted = true,
    ) {
      super(type)
    }
    override get isTrusted() {
      return this.trusted
    }
    override get target() {
      return this.hit
    }
  }
  for (const [name, value] of Object.entries({
    document,
    window: new EventTarget(),
    Element: Hit,
    HTMLElement: Hit,
    Node: Hit,
    PointerEvent: Pointer,
  }))
    scope.defineGlobal(name, { configurable: true, value })

  const state = {
    lifecycle: 'initial',
    currentVideo: true,
    core: { state: { initialized: true } },
    visible: true,
    active: true,
    protected: false,
    eligible: true,
    ownsTransport: true,
    networkRevision: 0,
    route: null as SeekRouteIntent | null,
    offers: [] as SeekRouteIntent[],
    bufferedTo: 20,
    frames: 5,
    onFrameRead: () => {},
    wakes: 0,
    reloads: 0,
  }
  const video = Object.assign(new Hit('video'), {
    currentTime: 12,
    seeking: false,
    readyState: 1,
    playbackRate: 1,
    paused: false,
    ended: false,
    error: null,
    duration: 200,
    isConnected: true,
    buffered: { length: 1, start: () => 0, end: () => state.bufferedTo },
    getVideoPlaybackQuality: () => {
      state.onFrameRead()
      return { totalVideoFrames: state.frames }
    },
  })
  const sdk = {
    __core: () => state.core,
    seek: (target: number) => {
      video.currentTime = target
      video.seeking = true
    },
    reload: () => {
      state.reloads++
    },
  }
  class Player extends PlayerAdapter {
    protected override player() {
      return sdk
    }
    override video() {
      return state.currentVideo ? (video as unknown as HTMLVideoElement) : null
    }
  }
  const player: Player = new Player(
    {
      lifecycleKey: () => state.lifecycle,
      transform: () => ({
        accepted: true,
        formats: [],
        videoCount: 0,
        audioCount: 0,
        segmentCount: 0,
        upstreamCode: 0,
        reason: null,
      }),
    },
    {
      scheduler: clock,
      now: clock.now,
      isActuallyVisible: () => state.visible,
      subscribeControlLoss: () => () => undefined,
      onSeeking: (wake) => recovery.onSeeking(wake),
      onSeekEnd: () => recovery.cancelSeekWake(),
      onSeekRelease: (intent) => recovery.offerSeekRoute(intent),
      captureSeekStart: () => recovery.captureSeekStart(),
    },
  )
  scope.defer(() => player.reset())
  const recovery: RecoveryController = scope.own(
    new RecoveryController(
      player,
      clock.now,
      () => state.active,
      () => () => state.eligible,
      () => state.protected,
      {
        scheduler: clock,
        monotonicNow: clock.monotonicNow,
        captureSegmentWindow: () => {
          const current = captureSegmentWindow()
          return state.active && current ? () => state.active && current() : null
        },
        captureRoute: () => {
          const revision = state.networkRevision
          return state.ownsTransport
            ? () => state.ownsTransport && state.networkRevision === revision
            : null
        },
        onSeekRoute: (intent) => {
          state.route = intent
          if (intent) state.offers.push(intent)
        },
      },
    ),
  )
  player.controls()
  const send = (type: string, hit = progress, id = 7, trusted = true) =>
    document.dispatchEvent(new Pointer(type, hit, id, trusted))
  const seeking = (target = 75) => {
    video.currentTime = target
    video.seeking = true
    video.dispatchEvent(
      new (class extends Event {
        override get isTrusted() {
          return true
        }
      })('seeking'),
    )
  }
  const drag = (target = 75, end = 'pointerup', hit = progress) => {
    send('pointerdown', hit)
    seeking(target)
    send(end, hit)
  }
  return {
    scope,
    clock,
    state,
    video,
    player,
    sdk,
    recovery,
    send,
    drag,
    seeking,
    volume: new Hit('volume'),
  }
}

for (const rate of [1, 2])
  for (const source of ['controls', 'SDK'])
    test(`V246 SeekRoute pairs the same pre-release ${source} target at ${rate}x`, (t) => {
      const f = dragFixture(t)
      f.video.playbackRate = rate
      f.send('pointerdown')
      if (source === 'SDK') f.sdk.seek(75)
      else {
        f.video.currentTime = 75
        f.video.seeking = true
        f.player.controls()
      }
      f.send('pointerup')
      assert.equal(f.state.offers.length, 0)
      f.clock.advance(5)
      f.seeking(75)
      f.video.addEventListener('seeking', () => f.state.wakes++)
      f.clock.advance(100)
      assert.equal(f.state.wakes, 1)
      assert.equal(f.state.offers.length, 1)
      assert.equal(f.state.route?.current(), true)
      f.seeking(90)
      assert.equal(f.state.offers.length, 1)
      assert.equal(f.state.route, null)
    })

for (const when of ['during', 'after'])
  test(`V246 SeekRoute rejects another SDK seek ${when} the initial frame read`, (t) => {
    const f = dragFixture(t)
    f.send('pointerdown')
    if (when === 'during')
      f.state.onFrameRead = () => {
        f.state.onFrameRead = () => {}
        f.sdk.seek(75)
      }
    f.seeking(75)
    if (when === 'after') f.sdk.seek(75)
    f.send('pointerup')
    assert.equal(f.state.offers.length, 0)
    f.video.addEventListener('seeking', () => f.state.wakes++)
    f.clock.advance(100)
    assert.equal(f.state.wakes, 1)
  })

for (const change of ['target', 'SDK', 'cancel', 'network', 'expiry', 'synthetic', 'reentry'])
  test(`V246 SeekRoute rejects a pre-release target after ${change}`, (t) => {
    const f = dragFixture(t)
    f.send('pointerdown')
    f.video.currentTime = 75
    f.video.seeking = true
    if (change === 'synthetic') f.video.dispatchEvent(new Event('seeking'))
    else f.player.controls()
    f.send(change === 'cancel' ? 'pointercancel' : 'pointerup')
    if (change === 'network') f.state.networkRevision++
    if (change === 'SDK') f.sdk.seek(75)
    f.clock.advance(change === 'expiry' ? 100 : 5)
    if (change === 'reentry')
      f.state.onFrameRead = () => {
        f.state.onFrameRead = () => {}
        f.sdk.seek(75)
      }
    f.seeking(change === 'target' ? 90 : 75)
    assert.equal(f.state.offers.length, 0)
    f.video.addEventListener('seeking', () => f.state.wakes++)
    f.clock.advance(100)
    assert.equal(f.state.wakes, 1)
  })

for (const rate of [1, 2]) {
  test(`V241 SeekRoute busy release admits one early request without a wake at ${rate}x`, (t) => {
    const traffic = trafficFixture(t)
    const f = dragFixture(t, traffic.capture)
    f.video.playbackRate = rate
    const old = traffic.open(videoUrl)
    old.send()
    f.send('pointerdown')
    f.send('pointerup')
    assert.equal(f.state.offers.length, 0)
    f.clock.advance(5)
    f.seeking()
    f.video.addEventListener('seeking', () => f.state.wakes++)
    const route = f.state.route
    assert.ok(route)
    assert.equal(route.rate, rate)
    assert.equal(f.clock.pendingCount, 1)
    f.clock.advance(2)
    old.abort()
    f.clock.advance(32)
    assert.equal(route.current(), true)
    const next = traffic.open(videoUrl)
    next.send()
    f.clock.advance(5000)
    assert.equal(route.current(), true)
    assert.equal(f.state.offers.length, 1)
    assert.equal(f.state.wakes, 0)
    assert.equal(next.nativeSends, 1)
    next.abort()
    f.video.seeking = false
    f.video.dispatchEvent(new Event('seeked'))
    assert.equal(route.current(), false)
    assert.equal(f.state.route, null)
  })
}

test('V241 SeekRoute buffered data while saving ends eligibility but preserves the delivered target', (t) => {
  const f = dragFixture(t)
  f.drag()
  const intent = f.state.route
  assert.ok(intent && intent.current())
  // Append completes after consumer EOF and before native seeked.
  f.state.bufferedTo = 100
  f.video.readyState = 3
  assert.equal(intent.current(), false)
  assert.equal(intent.owned?.(), true)
  f.video.currentTime = 105
  assert.equal(intent.owned?.(), false)
})

for (const change of [
  'normal',
  'jumped',
  'new seek',
  'core',
  'network',
  'rate',
  'another gesture',
] as const)
  test(`V241 SeekRoute after successful delivery still owns only the same landing: ${change}`, (t) => {
    const f = dragFixture(t)
    f.drag()
    const intent = f.state.route
    assert.ok(intent && intent.current())
    f.video.seeking = false
    f.video.readyState = 4
    f.state.bufferedTo = 100
    if (change === 'jumped') f.video.currentTime = 110
    f.video.dispatchEvent(
      new (class extends Event {
        override get isTrusted() {
          return true
        }
      })('seeked'),
    )
    assert.equal(intent.current(), false)
    if (change === 'new seek') f.seeking(90)
    if (change === 'core') f.state.core = { state: { initialized: true } }
    if (change === 'network') f.state.networkRevision++
    if (change === 'rate') f.video.playbackRate = 2
    if (change === 'another gesture') f.send('pointerdown')
    assert.equal(intent.owned?.() === true, change === 'normal')
    f.video.addEventListener('seeking', () => f.state.wakes++)
    f.clock.advance(100)
    assert.equal(f.state.wakes, change === 'new seek' ? 1 : 0)
    assert.equal(f.clock.pendingCount, 0)
  })

for (const first of ['release', 'seeking']) {
  for (const rate of [1, 2])
    for (const delay of [99, 100, 101])
      test(`V249 SeekRoute pairing after ${first} by ${delay} ms at ${rate}x`, (t) => {
        const f = dragFixture(t)
        f.video.playbackRate = rate
        const wakes: number[] = []
        const onSeeking = (event: Event) => {
          if (!event.isTrusted) wakes.push(f.clock.now())
        }
        f.video.addEventListener('seeking', onSeeking)
        f.scope.defer(() => f.video.removeEventListener('seeking', onSeeking))
        f.send('pointerdown')
        const nativeAt = f.clock.now() + (first === 'release' ? delay : 0)
        if (first === 'release') f.send('pointerup')
        else f.seeking()
        f.clock.advance(delay)
        assert.equal(f.state.offers.length, 0)
        if (first === 'release') f.seeking()
        else f.send('pointerup')

        const paired = delay === 99
        assert.equal(f.state.offers.length, paired ? 1 : 0)
        const route = f.state.route
        assert.equal(route?.rate, paired ? rate : undefined)
        assert.equal(route?.current(), paired ? true : undefined)
        f.clock.advance(200)
        assert.deepEqual(wakes, [nativeAt + 100])
        assert.equal(f.state.route, route)
        assert.equal(f.clock.pendingCount, 0)
        f.recovery.reset()
        assert.equal(f.state.route, null)
        if (route) assert.equal(route.current(), false)
      })

  test(`V241 SeekRoute activity after ${first} keeps routing and only counts since seeking`, (t) => {
    let revision = 0
    const f = dragFixture(t, () => {
      const captured = revision
      return () => captured === revision
    })
    f.send('pointerdown')
    if (first === 'release') f.send('pointerup')
    else f.seeking()
    assert.equal(f.state.offers.length, 0)
    revision++
    f.clock.advance(99)
    if (first === 'release') f.seeking()
    else f.send('pointerup')
    f.video.addEventListener('seeking', () => f.state.wakes++)
    assert.equal(f.state.route?.current(), true)
    assert.equal(f.clock.pendingCount, 1)
    f.clock.advance(200)
    assert.equal(f.state.wakes, first === 'seeking' ? 0 : 1)
    assert.equal(f.state.offers.length, 1)
  })

  for (const condition of ['expired', 'switched']) {
    test(`V241 SeekRoute rejects ${condition} pairing after ${first}`, (t) => {
      const f = dragFixture(t, () => null)
      f.send('pointerdown')
      if (first === 'release') f.send('pointerup')
      else f.seeking()
      if (condition === 'expired') f.clock.advance(100)
      else f.state.networkRevision++
      if (first === 'release') f.seeking()
      else f.send('pointerup')
      assert.equal(f.state.offers.length, 0)
      assert.equal(f.clock.pendingCount, 0)
    })
  }
}

test('V241 SeekRoute outlives the timer until a second seek or network change', (t) => {
  const f = dragFixture(t)
  f.drag()
  const first = f.state.route
  assert.ok(first)
  f.clock.advance(500)
  assert.equal(first.current(), true)
  f.seeking(85)
  assert.equal(first.current(), false)
  assert.equal(f.state.route, null)
  f.drag(95)
  const second = f.state.offers[1]
  assert.ok(second)
  assert.equal(second.current(), true)
  f.state.networkRevision++
  assert.equal(second.current(), false)
  assert.equal(f.state.offers.length, 2)
})

test('V241 SeekRoute missing route ownership cannot prevent the ordinary wake', (t) => {
  const f = dragFixture(t)
  f.state.ownsTransport = false
  f.drag()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.clock.advance(100)
  assert.equal(f.state.wakes, 1)
  assert.equal(f.state.offers.length, 0)
})

test('V241 SeekRoute a busy release does not block a later native seek', (t) => {
  const traffic = trafficFixture(t)
  const f = dragFixture(t, traffic.capture)
  const old = traffic.open(videoUrl)
  old.send()
  f.send('pointerdown')
  f.send('pointerup')
  old.abort()
  assert.equal(traffic.capture()?.(), true)
  f.clock.advance(5)
  f.seeking()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  assert.equal(f.state.route?.current(), true)
  assert.equal(f.clock.pendingCount, 1)
  f.clock.advance(200)
  assert.equal(f.state.wakes, 1)
})

test('V241 SeekRoute a rate change during a frame read revokes the trial immediately', (t) => {
  const f = dragFixture(t)
  f.drag()
  const first = f.state.route
  assert.ok(first)
  f.state.onFrameRead = () => {
    f.video.playbackRate = 2
  }
  assert.equal(first.current(), false)
})

test('V241 SeekRoute a failed release reading vetoes only the route', (t) => {
  const f = dragFixture(t)
  f.send('pointerdown')
  f.seeking()
  f.state.onFrameRead = () => {
    f.state.onFrameRead = () => {}
    throw Error('unavailable')
  }
  f.send('pointerup')
  assert.equal(f.state.offers.length, 0)
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.clock.advance(100)
  assert.equal(f.state.wakes, 1)
  assert.equal(f.state.offers.length, 0)
})

test('V241 SeekRoute recovery revokes the previous offer and excludes new drags', (t) => {
  const f = dragFixture(t)
  f.drag()
  const first = f.state.route
  assert.ok(first)
  f.recovery.armStall(f.player.snapshot(), {
    id: 1,
    startedAt: f.clock.now(),
    targetSec: f.video.currentTime,
    valid: () => true,
  })
  assert.equal(f.recovery.isRecovering(), true)
  assert.equal(first.current(), false)
  f.drag(100)
  assert.equal(f.state.offers.length, 1)
  assert.equal(f.state.route, null)
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.clock.advance(100)
  assert.equal(f.state.wakes, 1)
  assert.equal(f.clock.pendingCount, 0)
})

for (const rate of [1, 2]) {
  test(`V240 SeekKick wakes once after 100 ms without a segment request at ${rate}x`, (t) => {
    const { video, player, state, clock, recovery, drag, send } = dragFixture(t)
    video.playbackRate = rate
    drag()
    const controls = player.controls()
    const before = recovery.snapshot()
    video.addEventListener('seeking', () => state.wakes++)
    clock.advance(99)
    assert.equal(state.wakes, 0)
    clock.advance(1)
    assert.equal(state.wakes, 1)
    send('pointerup')
    clock.advance(1000)
    assert.equal(state.wakes, 1)
    assert.equal(state.reloads, 0)
    assert.equal(video.currentTime, 75)
    assert.deepEqual(player.controls(), controls)
    assert.deepEqual(recovery.snapshot(), before)
  })
}

test('V240 integration switching networks revokes the waiting drag without touching site traffic', (t) => {
  const traffic = trafficFixture(t)
  const f = dragFixture(t, traffic.capture)
  f.drag()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.clock.advance(99)
  assert.equal(f.clock.pendingCount, 1)
  f.state.networkRevision++
  f.recovery.cancelSeekKick()
  const xhr = traffic.open(audioUrl)
  xhr.send()
  f.clock.advance(200)
  assert.equal(f.clock.pendingCount, 0)
  assert.equal(f.state.wakes, 0)
  assert.equal(xhr.sent, true)
  assert.equal(xhr.nativeSends, 1)
  assert.equal(xhr.readyState, 3)
  assert.equal(f.recovery.snapshot().reloadCount, 0)
})

for (const rate of [1, 2]) {
  test(`V240 integration a completed drag into the extra buffer at ${rate}x needs no wake`, (t) => {
    const f = dragFixture(t)
    f.video.playbackRate = rate
    const targets = [20, 20, 20]
    const dash = {
      getBufferTimeAtTopQuality: () => targets[1],
      setBufferTimeAtTopQuality: (v: number) => (targets[1] = v),
      getBufferTimeAtTopQualityLongForm: () => targets[2],
      setBufferTimeAtTopQualityLongForm: (v: number) => (targets[2] = v),
      on: () => {},
      off: () => {},
    }
    Object.assign(f.state.core, {
      getCorePlayer: () => dash,
      getStableBufferTime: () => targets[0],
      setStableBufferTime: (v: number) => (targets[0] = v),
    })
    const target = bufferTarget(
      { bitrateBps: 4e6, samplesMbps: [40, 100, 60], current: () => true },
      rate,
      20,
      180,
    )
    assert.ok(target)
    f.player.adjustBuffer(target, rate, () => true)
    assert.deepEqual(targets, [35, 35, 35])
    f.state.bufferedTo = f.video.currentTime + targets[0]!
    f.drag(40)
    assert.equal(f.state.offers.length, 0)
    f.video.addEventListener('seeking', () => f.state.wakes++)
    f.clock.advance(50)
    f.video.seeking = false
    f.clock.advance(200)
    assert.equal(f.state.wakes, 0)
    assert.equal(f.state.reloads, 0)
    f.player.resetBuffer()
    assert.deepEqual(targets, [20, 20, 20])
  })
}

test('V240 SeekKick clocks from native seeking without waiting for release', (t) => {
  const f = dragFixture(t)
  f.send('pointerdown')
  f.seeking()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.clock.advance(99)
  assert.equal(f.state.wakes, 0)
  f.clock.advance(1)
  assert.equal(f.state.wakes, 1)
  f.send('pointerup')
  f.clock.advance(100)
  assert.equal(f.state.offers.length, 0)
  assert.equal(f.state.wakes, 1)
})

test('V240 SeekKick accepts a native seek just after pointer release', (t) => {
  const f = dragFixture(t)
  f.send('pointerdown')
  f.send('pointerup')
  f.clock.advance(5)
  f.seeking()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.clock.advance(99)
  assert.equal(f.state.wakes, 0)
  f.clock.advance(1)
  assert.equal(f.state.wakes, 1)
})

test('V240 SeekKick handles a late native seek without reviving the expired route', (t) => {
  const f = dragFixture(t)
  f.send('pointerdown')
  f.send('pointerup')
  f.clock.advance(101)
  f.seeking()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.clock.advance(200)
  assert.equal(f.state.wakes, 1)
  assert.equal(f.state.offers.length, 0)
})

for (const [name, act] of Object.entries({
  cancel: (f) => f.drag(80, 'pointercancel'),
  lost: (f) => f.drag(80, 'lostpointercapture'),
  volume: (f) => f.drag(80, 'pointerup', f.volume),
  untrusted: (f) => {
    f.send('pointerdown')
    f.video.currentTime = 70
    f.video.seeking = true
    f.video.dispatchEvent(new Event('seeking'))
    f.send('pointerup', undefined, 7, false)
    f.send('pointerup', undefined, 8)
  },
  buffered: (f) => f.drag(15),
  rateUnknown: (f) => {
    f.video.playbackRate = NaN
    f.drag()
  },
  rateUnsupported: (f) => {
    f.video.playbackRate = 1.5
    f.drag()
  },
  noTarget: (f) => {
    f.send('pointerdown')
    f.send('pointerup')
  },
  syntheticSeeking: (f) => {
    f.send('pointerdown')
    f.video.currentTime = 80
    f.video.seeking = true
    f.video.dispatchEvent(new Event('seeking'))
    f.send('pointerup')
  },
} satisfies Record<string, (f: ReturnType<typeof dragFixture>) => void>)) {
  test(`V240 SeekKick follows native seeking when routing rejects ${name}`, (t) => {
    const f = dragFixture(t)
    act(f)
    assert.equal(f.state.offers.length, 0)
    f.video.addEventListener('seeking', () => f.state.wakes++)
    const nativeSeek = !['untrusted', 'noTarget', 'syntheticSeeking'].includes(name)
    assert.equal(f.clock.pendingCount, nativeSeek ? 1 : 0)
    f.clock.advance(200)
    assert.equal(f.state.wakes, nativeSeek ? 1 : 0)
    assert.equal(f.clock.pendingCount, 0)
  })
}

for (const [name, act] of Object.entries({
  paused: (f) => {
    f.video.paused = true
  },
  sufficientData: (f) => {
    f.video.readyState = 3
  },
  covered: (f) => {
    f.state.bufferedTo = 75
  },
  frame: (f) => {
    f.state.frames++
  },
  position: (f) => {
    f.video.currentTime++
  },
  seeked: (f) => {
    f.video.seeking = false
  },
  content: (f) => {
    f.state.lifecycle = 'replaced'
  },
  video: (f) => {
    f.state.currentVideo = false
  },
  core: (f) => {
    f.state.core = { state: { initialized: true } }
  },
  stoppedCore: (f) => {
    f.state.core.state.initialized = false
  },
  invalidRanges: (f) => {
    f.video.buffered.length = -1
  },
  invalidDuration: (f) => {
    f.video.duration = NaN
  },
  staleEvent: (f) => f.video.dispatchEvent(new Event('seeked')),
  hidden: (f) => {
    f.state.visible = false
  },
  disabled: (f) => {
    f.state.active = false
  },
  network: (f) => {
    f.state.protected = true
  },
  policy: (f) => {
    f.state.eligible = false
  },
  drag: (f) => f.send('pointerdown'),
  reset: (f) => f.recovery.reset(),
  disposed: (f) => f.recovery.dispose(),
  rateRoundTrip: (f) => {
    f.video.playbackRate = 2
    f.video.dispatchEvent(new Event('ratechange'))
    f.video.playbackRate = 1
    f.video.dispatchEvent(new Event('ratechange'))
  },
  reentrant: (f) => {
    f.state.onFrameRead = () => f.recovery.cancelSeekKick()
  },
  unreadable: (f) => {
    f.state.onFrameRead = () => {
      throw Error('unavailable')
    }
  },
} satisfies Record<string, (f: ReturnType<typeof dragFixture>) => void>)) {
  test(`V240 SeekKick is independent of route withdrawal after ${name}`, (t) => {
    const f = dragFixture(t)
    f.drag()
    const route = f.state.route
    assert.ok(route)
    f.video.addEventListener('seeking', () => f.state.wakes++)
    assert.equal(f.clock.pendingCount, 1)
    f.clock.advance(99)
    act(f)
    assert.equal(route.current(), false)
    f.clock.advance(200)
    assert.equal(route.current(), false)
    const cancelled = ['seeked', 'content', 'video', 'disabled', 'reset', 'disposed', 'reentrant']
    assert.equal(f.state.wakes, cancelled.includes(name) ? 0 : 1)
    assert.equal(f.clock.pendingCount, 0)
    assert.equal(f.state.reloads, 0)
  })
}

const host = 'https://upos-sz-mirrorali.bilivideo.com/upgcxcode/a/b/'
const videoUrl = host + '1000-1-30080.m4s'
const audioUrl = host + '1000-1-30280.m4s'
function trafficFixture(t: TestContext, response?: () => Promise<Response>) {
  const scope = testScope(t),
    clock = scope.own(new FakeClock())
  const { fakeWindow, FakeXhr } = createTransportHookResources()
  if (response) fakeWindow.fetch = response
  installProgressEvent(scope)
  scope.defineGlobal('unsafeWindow', { configurable: true, value: fakeWindow })
  scope.defineGlobal('location', {
    configurable: true,
    value: new URL('https://www.bilibili.com/video/BVsynthetic'),
  })
  const store = new FakeStorage(),
    session = new SessionStore(),
    vault = new SignedRouteVault()
  const state = session.beginGeneration()
  vault.reset(state.generation, state.epoch)
  const ids = createRuntimeIds((input) => input.fill(5))
  const settings = scope.own(new CatalogSettingsStore(store, clock.now))
  const routes = new RouteCoordinator(
    clock,
    session,
    settings,
    scope.own(new RestrictionStore(store, clock.now)),
    scope.own(new EvidenceStore(store, clock.now)),
    vault,
    ids,
  )
  const playurl = new PlayurlAdapter(new PlayurlController(session, vault, routes))
  const gate = deferred<void>()
  const control = { waiting: false }
  const transport = scope.own(
    new TransportAdapter(
      session,
      settings,
      routes,
      playurl,
      {
        willGateStartup: () => control.waiting,
        prepareStartup: () => gate.promise,
        noteUnpreflighted: () => {},
      },
      clock.now,
      ids,
      undefined,
      clock.monotonicNow,
    ),
  )
  transport.install()
  const capture = () => transport.captureSegmentWindow()
  assert.equal(capture()?.(), true)
  const open = (url: string) => {
    const xhr = new FakeXhr()
    xhr.holdAtLoading = true
    scope.defer(() => xhr.abort())
    xhr.open('GET', url)
    return xhr
  }
  return { session, fakeWindow, gate, control, open, capture, transport }
}

for (const at of [99, 100, 101]) {
  test(`V240 SeekKick native media work at ${at} ms obeys submission order`, (t) => {
    const traffic = trafficFixture(t)
    const xhr = traffic.open(audioUrl)
    const f = dragFixture(t, traffic.capture)
    const before = traffic.capture()
    const seen: string[] = []
    f.clock.timeout(() => {
      seen.push('request')
      xhr.send()
    }, at)
    f.drag()
    f.video.addEventListener('seeking', () => seen.push('wake'))
    f.clock.advance(101)
    assert.deepEqual(seen, at > 100 ? ['wake', 'request'] : ['request'])
    assert.equal(xhr.nativeSends, 1)
    assert.equal(xhr.sent, true)
    assert.equal(before?.(), false)
    const after = traffic.capture()
    xhr.abort()
    assert.equal(after?.(), true)
  })
}

test('V240 SeekKick counts dispatched Fetch and XHR but ignores pending gates and reuse', async (t) => {
  const f = trafficFixture(t)
  const before = f.capture()
  const xhr = f.open(audioUrl)
  f.control.waiting = true
  const request = f.fakeWindow.fetch(videoUrl)
  assert.equal(before?.(), true)
  xhr.send()
  assert.equal(xhr.nativeSends, 0)
  xhr.abort()
  assert.equal(before?.(), true)
  xhr.open('GET', audioUrl)
  xhr.send()
  xhr.open('GET', videoUrl)
  assert.equal(before?.(), true)
  f.control.waiting = false
  xhr.send()
  assert.equal(before?.(), false)
  const afterXhr = f.capture()
  assert.equal(afterXhr?.(), true)
  f.gate.resolve()
  await request
  assert.equal(xhr.nativeSends, 1)
  assert.equal(afterXhr?.(), false)
  xhr.abort()
  assert.equal(f.capture()?.(), true)
})

test('V240 SeekKick ignores an old Fetch reader and its cancellation across generations', async (t) => {
  const cancel = deferred<void>()
  const f = trafficFixture(
    t,
    async () =>
      new Response(
        new ReadableStream({
          cancel: () => cancel.promise,
        }),
      ),
  )
  const before = f.capture()
  const response = await f.fakeWindow.fetch(videoUrl)
  assert.equal(before?.(), false)
  const during = f.capture()
  const cancelled = response.body!.cancel()
  assert.equal(during?.(), true)
  f.session.beginGeneration()
  assert.equal(during?.(), false)
  const old = f.capture()
  assert.equal(old?.(), true)
  const active = f.open(audioUrl)
  active.send()
  const current = f.capture()
  cancel.resolve()
  await cancelled
  assert.equal(old?.(), false)
  assert.equal(current?.(), true)
  active.abort()
  const last = f.capture()
  f.transport.dispose()
  assert.equal(last?.(), false)
  assert.equal(f.capture(), null)
})

test('V240 SeekKick short media delivery vetoes the wake even before the 100 ms check', async (t) => {
  const traffic = trafficFixture(t, async () => new Response(new Uint8Array(12)))
  const f = dragFixture(t, traffic.capture)
  const before = traffic.capture()
  f.drag()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.clock.advance(99)
  const response = await traffic.fakeWindow.fetch(videoUrl)
  assert.equal(before?.(), false)
  const after = traffic.capture()
  assert.equal((await response.arrayBuffer()).byteLength, 12)
  assert.equal(after?.(), true)
  f.clock.advance(1)
  assert.equal(f.state.wakes, 0)
})

test('V240 SeekKick an aborted Fetch gate leaves the native seek window intact', async (t) => {
  const traffic = trafficFixture(t)
  const f = dragFixture(t, traffic.capture)
  traffic.control.waiting = true
  const request = traffic.fakeWindow.fetch(videoUrl)
  f.drag()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  assert.equal(f.clock.pendingCount, 1)
  const reason = new Error('waiter cancelled')
  traffic.gate.reject(reason)
  await assert.rejects(request, (error) => error === reason)
  assert.equal(traffic.capture()?.(), true)
  f.clock.advance(200)
  assert.equal(f.state.wakes, 1)
})

test('V240 SeekKick only the last consecutive drag may trigger one event', (t) => {
  const f = dragFixture(t)
  f.drag()
  f.clock.advance(75)
  f.drag(120)
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.clock.advance(25)
  assert.equal(f.state.wakes, 0)
  f.clock.advance(75)
  assert.equal(f.state.wakes, 1)
  assert.equal(f.video.currentTime, 120)
})

test('V240 SeekKick observes a segment sent during a reentrant route frame read', (t) => {
  const traffic = trafficFixture(t)
  const f = dragFixture(t, traffic.capture)
  const xhr = traffic.open(videoUrl)
  f.drag()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.state.onFrameRead = () => {
    if (!xhr.sent) xhr.send()
  }
  assert.equal(f.state.route?.current(), true)
  f.clock.advance(100)
  assert.equal(xhr.nativeSends, 1)
  assert.equal(f.state.wakes, 0)
})

test('V240 SeekKick hook displacement revokes transport observation', (t) => {
  const traffic = trafficFixture(t)
  const f = dragFixture(t, traffic.capture)
  f.seeking()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  const current = traffic.capture()
  traffic.fakeWindow.fetch = async () => new Response(null)
  assert.equal(current?.(), false)
  assert.equal(traffic.capture(), null)
  f.clock.advance(100)
  assert.equal(f.state.wakes, 0)
})

test('V240 SeekKick an untrusted load at LOADING cannot erase an observed send', (t) => {
  const f = trafficFixture(t)
  const before = f.capture()
  const xhr = f.open(videoUrl)
  xhr.send()
  const after = f.capture()
  assert.equal(xhr.readyState, 3)
  xhr.dispatchEvent(new Event('load'))
  assert.equal(before?.(), false)
  xhr.open('GET', audioUrl)
  assert.equal(after?.(), true)
})

test('V240 SeekKick a segment completed between seeking and release still vetoes the wake', (t) => {
  const traffic = trafficFixture(t)
  const f = dragFixture(t, traffic.capture)
  const xhr = traffic.open(videoUrl)
  f.send('pointerdown')
  f.seeking()
  xhr.send()
  xhr.abort()
  assert.equal(traffic.capture()?.(), true)
  f.send('pointerup')
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.clock.advance(100)
  assert.equal(f.state.wakes, 0)
  assert.equal(xhr.nativeSends, 1)
})

test('V245 SeekKick starts at native seeking without a pointer or a rate whitelist', (t) => {
  const f = dragFixture(t)
  f.video.playbackRate = 1.5
  f.seeking()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.clock.advance(99)
  assert.equal(f.state.wakes, 0)
  f.clock.advance(1)
  assert.equal(f.state.wakes, 1)
  f.clock.advance(500)
  assert.equal(f.state.wakes, 1)
  assert.equal(f.state.offers.length, 0)
  assert.equal(f.state.reloads, 0)
  assert.equal(f.video.currentTime, 75)
})

test('V245 SeekKick ignores an older XHR in flight and a Fetch still waiting to send', async (t) => {
  const traffic = trafficFixture(t)
  const f = dragFixture(t, traffic.capture)
  const old = traffic.open(audioUrl)
  old.send()
  f.seeking()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  traffic.control.waiting = true
  const pending = traffic.fakeWindow.fetch(videoUrl)
  f.clock.advance(100)
  assert.equal(f.state.wakes, 1)
  assert.equal(old.readyState, 3)
  assert.equal(old.nativeSends, 1)
  traffic.gate.resolve()
  await pending
  f.clock.advance(100)
  assert.equal(f.state.wakes, 1)
})

test('V245 SeekKick restarts at the latest native seek even at the same position', (t) => {
  const f = dragFixture(t)
  f.seeking(12)
  f.clock.advance(75)
  f.seeking(12)
  f.video.addEventListener('seeking', () => f.state.wakes++)
  assert.equal(f.clock.pendingCount, 1)
  f.clock.advance(99)
  assert.equal(f.state.wakes, 0)
  f.clock.advance(1)
  assert.equal(f.state.wakes, 1)
  assert.equal(f.clock.pendingCount, 0)
})
