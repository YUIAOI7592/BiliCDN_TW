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
import { NetworkStore } from '../../../src-v2/state/network-store.ts'
import { SharedEvidenceStorage } from '../../support/shared-evidence-storage.ts'
import { bufferTarget } from '../../../src-v2/domain/dynamic-buffer.ts'

function dragFixture(
  t: TestContext,
  captureQuiet: () => (() => boolean) | null = () => () => true,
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
    core: { state: { initialized: true } },
    visible: true,
    active: true,
    protected: false,
    eligible: true,
    grouped: true,
    groupRevision: 0,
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
    reload: () => {
      state.reloads++
    },
  }
  class Player extends PlayerAdapter {
    protected override player() {
      return sdk
    }
    override video() {
      return video as unknown as HTMLVideoElement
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
      onSeekRelease: (intent, reason) => recovery.offerSeekKick(intent, reason),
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
        captureQuiet,
        captureRoute: () => {
          const revision = state.groupRevision
          return state.grouped ? () => state.grouped && state.groupRevision === revision : null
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
  return { clock, state, video, player, recovery, send, drag, seeking, volume: new Hit('volume') }
}

for (const rate of [1, 2]) {
  test(`V241 SeekRoute busy release admits one early request without a wake at ${rate}x`, (t) => {
    const traffic = trafficFixture(t)
    const f = dragFixture(t, traffic.quiet)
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
    assert.equal(f.clock.pendingCount, 0)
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
    assert.equal(f.clock.pendingCount, 0)
    assert.equal(intent.current(), false)
    if (change === 'new seek') f.seeking(90)
    if (change === 'core') f.state.core = { state: { initialized: true } }
    if (change === 'network') f.state.groupRevision++
    if (change === 'rate') f.video.playbackRate = 2
    if (change === 'another gesture') f.send('pointerdown')
    assert.equal(intent.owned?.() === true, change === 'normal')
    f.clock.advance(100)
    assert.equal(f.state.wakes, 0)
  })

for (const first of ['release', 'seeking']) {
  test(`V241 SeekRoute activity after ${first} only vetoes the wake`, (t) => {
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
    assert.equal(f.clock.pendingCount, 0)
    f.clock.advance(200)
    assert.equal(f.state.wakes, 0)
    assert.equal(f.state.offers.length, 1)
  })

  for (const condition of ['expired', 'switched']) {
    test(`V241 SeekRoute rejects ${condition} pairing after ${first}`, (t) => {
      const f = dragFixture(t, () => null)
      f.send('pointerdown')
      if (first === 'release') f.send('pointerup')
      else f.seeking()
      if (condition === 'expired') f.clock.advance(100)
      else f.state.groupRevision++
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
  f.state.groupRevision++
  assert.equal(second.current(), false)
  assert.equal(f.state.offers.length, 2)
})

test('V241 SeekRoute group absence cannot prevent the ordinary wake', (t) => {
  const f = dragFixture(t)
  f.state.grouped = false
  f.drag()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.clock.advance(100)
  assert.equal(f.state.wakes, 1)
  assert.equal(f.state.offers.length, 0)
})

test('V241 SeekRoute a busy release cannot become wakeable when the old request ends', (t) => {
  const traffic = trafficFixture(t)
  const f = dragFixture(t, traffic.quiet)
  const old = traffic.open(videoUrl)
  old.send()
  f.send('pointerdown')
  f.send('pointerup')
  old.abort()
  assert.equal(traffic.quiet()?.(), true)
  f.clock.advance(5)
  f.seeking()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  assert.equal(f.state.route?.current(), true)
  assert.equal(f.clock.pendingCount, 0)
  f.clock.advance(200)
  assert.equal(f.state.wakes, 0)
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

test('V241 SeekRoute a failed release reading cannot be retried to arm the wake', (t) => {
  const f = dragFixture(t)
  f.send('pointerdown')
  f.seeking()
  f.state.onFrameRead = () => {
    f.state.onFrameRead = () => {}
    throw Error('unavailable')
  }
  f.send('pointerup')
  assert.equal(f.state.offers.length, 0)
  assert.equal(f.clock.pendingCount, 0)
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
  const scope = testScope(t)
  const traffic = trafficFixture(t)
  const f = dragFixture(t, traffic.quiet)
  const network = scope.own(new NetworkStore(new SharedEvidenceStorage(), f.clock.now))
  scope.defer(network.subscribeRevision(() => f.recovery.cancelSeekKick()))
  assert.equal(network.select('a'.repeat(64)), true)
  f.drag()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.clock.advance(99)
  assert.equal(f.clock.pendingCount, 1)
  assert.equal(network.select('b'.repeat(64)), true)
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
  test(`V240 integration a drag into the filled extra buffer at ${rate}x needs no wake`, (t) => {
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
    f.video.addEventListener('seeking', () => f.state.wakes++)
    f.clock.advance(200)
    assert.equal(f.state.wakes, 0)
    assert.equal(f.state.reloads, 0)
    f.player.resetBuffer()
    assert.deepEqual(targets, [20, 20, 20])
  })
}

test('V240 SeekKick clocks from native seeking and requires a trusted release', (t) => {
  const f = dragFixture(t)
  f.send('pointerdown')
  f.seeking()
  f.clock.advance(40)
  f.send('pointerup')
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.clock.advance(59)
  assert.equal(f.state.wakes, 0)
  f.clock.advance(1)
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

test('V240 SeekKick ignores a late unrelated native seek after release', (t) => {
  const f = dragFixture(t)
  f.send('pointerdown')
  f.send('pointerup')
  f.clock.advance(101)
  f.seeking()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.clock.advance(200)
  assert.equal(f.state.wakes, 0)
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
  test(`V240 SeekKick rejects ${name} before arming`, (t) => {
    const f = dragFixture(t)
    act(f)
    assert.equal(f.state.offers.length, 0)
    f.video.addEventListener('seeking', () => f.state.wakes++)
    assert.equal(f.clock.pendingCount, 0)
    f.clock.advance(200)
    assert.equal(f.state.wakes, 0)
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
  test(`V240 SeekKick withdraws after ${name} while waiting`, (t) => {
    const f = dragFixture(t)
    f.drag()
    const route = f.state.route
    assert.ok(route)
    f.video.addEventListener('seeking', () => f.state.wakes++)
    assert.equal(f.clock.pendingCount, 1)
    f.clock.advance(99)
    act(f)
    f.clock.advance(200)
    assert.equal(route.current(), false)
    assert.equal(f.state.wakes, 0)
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
  const quiet = () => transport.captureSeekQuiet()
  assert.equal(quiet()?.(), true)
  const open = (url: string) => {
    const xhr = new FakeXhr()
    xhr.holdAtLoading = true
    scope.defer(() => xhr.abort())
    xhr.open('GET', url)
    return xhr
  }
  return { session, fakeWindow, gate, control, open, quiet, transport }
}

for (const at of [99, 100, 101]) {
  test(`V240 SeekKick native media work at ${at} ms obeys submission order`, (t) => {
    const traffic = trafficFixture(t)
    const xhr = traffic.open(audioUrl)
    const f = dragFixture(t, traffic.quiet)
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
    assert.equal(traffic.quiet(), null)
    xhr.abort()
    assert.equal(traffic.quiet()?.(), true)
  })
}

test('V240 SeekKick blocks parallel Fetch and XHR gates and a reused replacement independently', async (t) => {
  const f = trafficFixture(t)
  const before = f.quiet()
  const xhr = f.open(audioUrl)
  f.control.waiting = true
  const request = f.fakeWindow.fetch(videoUrl)
  assert.equal(f.quiet(), null)
  xhr.send()
  assert.equal(xhr.nativeSends, 0)
  xhr.abort()
  assert.equal(f.quiet(), null)
  xhr.open('GET', audioUrl)
  xhr.send()
  xhr.open('GET', videoUrl)
  f.control.waiting = false
  xhr.send()
  f.gate.resolve()
  await request
  assert.equal(xhr.nativeSends, 1)
  assert.equal(f.quiet(), null)
  xhr.abort()
  assert.equal(before?.(), false)
  assert.equal(f.quiet()?.(), true)
})

test('V240 SeekKick keeps the Fetch reader busy through cancellation and ignores retired generations', async (t) => {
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
  const response = await f.fakeWindow.fetch(videoUrl)
  assert.equal(f.quiet(), null)
  const cancelled = response.body!.cancel()
  assert.equal(f.quiet(), null)
  f.session.beginGeneration()
  const old = f.quiet()
  assert.equal(old?.(), true)
  const active = f.open(audioUrl)
  active.send()
  cancel.resolve()
  await cancelled
  assert.equal(old?.(), false)
  assert.equal(f.quiet(), null)
  active.abort()
  const last = f.quiet()
  f.transport.dispose()
  assert.equal(last?.(), false)
  assert.equal(f.quiet(), null)
})

test('V240 SeekKick short media delivery invalidates the release even before the 100 ms check', async (t) => {
  const traffic = trafficFixture(t, async () => new Response(new Uint8Array(12)))
  const f = dragFixture(t, traffic.quiet)
  f.drag()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.clock.advance(99)
  const response = await traffic.fakeWindow.fetch(videoUrl)
  assert.equal(traffic.quiet(), null)
  assert.equal((await response.arrayBuffer()).byteLength, 12)
  assert.equal(traffic.quiet()?.(), true)
  f.clock.advance(1)
  assert.equal(f.state.wakes, 0)
})

test('V240 SeekKick an aborted Fetch gate cannot authorize the previous drag', async (t) => {
  const traffic = trafficFixture(t)
  const f = dragFixture(t, traffic.quiet)
  traffic.control.waiting = true
  const request = traffic.fakeWindow.fetch(videoUrl)
  f.drag()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  assert.equal(f.clock.pendingCount, 0)
  const reason = new Error('waiter cancelled')
  traffic.gate.reject(reason)
  await assert.rejects(request, (error) => error === reason)
  assert.equal(traffic.quiet()?.(), true)
  f.clock.advance(200)
  assert.equal(f.state.wakes, 0)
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

test('V240 SeekKick network ownership is rechecked after a reentrant frame read', (t) => {
  const traffic = trafficFixture(t)
  const f = dragFixture(t, traffic.quiet)
  const xhr = traffic.open(videoUrl)
  f.drag()
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.state.onFrameRead = () => {
    if (!xhr.sent) xhr.send()
  }
  f.clock.advance(100)
  assert.equal(xhr.nativeSends, 1)
  assert.equal(f.state.wakes, 0)
})

test('V240 SeekKick hook displacement revokes transport observation', (t) => {
  const traffic = trafficFixture(t)
  const current = traffic.quiet()
  traffic.fakeWindow.fetch = async () => new Response(null)
  assert.equal(current?.(), false)
  assert.equal(traffic.quiet(), null)
})

test('V240 SeekKick an untrusted load at LOADING cannot prove that the transport is idle', (t) => {
  const f = trafficFixture(t)
  const xhr = f.open(videoUrl)
  xhr.send()
  assert.equal(xhr.readyState, 3)
  xhr.dispatchEvent(new Event('load'))
  assert.equal(f.quiet(), null)
  xhr.open('GET', audioUrl)
  assert.equal(f.quiet()?.(), true)
})

test('V240 SeekKick a segment completed between seeking and release still vetoes the wake', (t) => {
  const traffic = trafficFixture(t)
  const f = dragFixture(t, traffic.quiet)
  const xhr = traffic.open(videoUrl)
  f.send('pointerdown')
  f.seeking()
  xhr.send()
  xhr.abort()
  assert.equal(traffic.quiet()?.(), true)
  f.send('pointerup')
  f.video.addEventListener('seeking', () => f.state.wakes++)
  f.clock.advance(100)
  assert.equal(f.state.wakes, 0)
  assert.equal(xhr.nativeSends, 1)
})
