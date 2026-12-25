import { CatalogSettingsStore } from '../../support/catalog-settings.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PagePlayinfoAdapter } from '../../../src-v2/adapters/playurl/page-playinfo.ts'
import { PlayerAdapter } from '../../../src-v2/adapters/player/player.ts'
import { clonePlayerManifest } from '../../../src-v2/adapters/player/player-media.ts'
import { VisibilityAdapter } from '../../../src-v2/adapters/visibility.ts'
import { WebRtcAdapter } from '../../../src-v2/adapters/webrtc.ts'
import { RangeProbeAdapter } from '../../../src-v2/adapters/transport/range-probe.ts'
import { BrowserScheduler } from '../../../src-v2/adapters/scheduler.ts'
import { FakeStorage } from '../../support/storage.ts'
import { testScope } from '../../support/scope.ts'
import { deferred } from '../../support/deferred.ts'
import { playurlResult } from '../../support/playurl.ts'

test('CONTROL page hint: strict rejection cannot enter page setter; newer property owner survives dispose', (t) => {
  const scope = testScope(t),
    seen: unknown[] = [],
    page: { __playinfo__?: unknown } = {}
  let current: unknown
  Object.defineProperty(page, '__playinfo__', {
    configurable: true,
    get: () => current,
    set: (value) => {
      current = value
      seen.push(value)
    },
  })
  scope.defineGlobal('unsafeWindow', { configurable: true, value: page })
  const adapter = scope.own(
    new PagePlayinfoAdapter(
      (value) => typeof value === 'object' && value !== null,
      () => true,
    ),
  )
  adapter.install()
  page.__playinfo__ = 'unsupported'
  assert.deepEqual(seen, [])
  const good = { code: 0 }
  page.__playinfo__ = good
  assert.deepEqual(seen, [good])
  const newer = () => 'site-owned'
  Object.defineProperty(page, '__playinfo__', { configurable: true, get: newer })
  adapter.dispose()
  assert.equal(Object.getOwnPropertyDescriptor(page, '__playinfo__')?.get, newer)
})

test('CONTROL WebRTC: disable restores original APIs and newer owner is preserved', async (t) => {
  const scope = testScope(t),
    store = scope.own(new CatalogSettingsStore(new FakeStorage(), () => 100))
  const original = function RTCPeerConnection() {},
    page = { RTCPeerConnection: original }
  scope.defineGlobal('unsafeWindow', { configurable: true, value: page })
  const adapter = scope.own(new WebRtcAdapter(store))
  adapter.install()
  assert.equal(page.RTCPeerConnection, undefined)
  await store.update({ disabled: true })
  assert.equal(page.RTCPeerConnection, original)
  await store.update({ disabled: false })
  assert.equal(page.RTCPeerConnection, undefined)
  const newer = function SitePeer() {}
  Object.defineProperty(page, 'RTCPeerConnection', { configurable: true, value: newer })
  adapter.dispose()
  assert.equal(page.RTCPeerConnection, newer)
})

test('CONTROL visibility: foreground spoof retains actual hidden state and disable restores native state', (t) => {
  const scope = testScope(t)
  class Doc extends EventTarget {
    get hidden() {
      return true
    }
    get visibilityState() {
      return 'hidden'
    }
  }
  const document = new Doc(),
    window = new EventTarget()
  scope.defineGlobal('Document', { configurable: true, value: Doc })
  scope.defineGlobal('document', { configurable: true, value: document })
  scope.defineGlobal('window', { configurable: true, value: window })
  const adapter = scope.own(new VisibilityAdapter())
  adapter.install()
  assert.equal(document.hidden, false)
  assert.equal(document.visibilityState, 'visible')
  assert.equal(adapter.isActuallyVisible(), false)
  adapter.setEnabled(false)
  assert.equal(document.hidden, true)
  assert.equal(document.visibilityState, 'hidden')
})

test('CONTROL player: disconnecting cached video changes snapshot and buffer accounts for playback rate', (t) => {
  const scope = testScope(t)
  const video = (time: number) => ({
    isConnected: true,
    clientWidth: 1280,
    clientHeight: 720,
    currentTime: time,
    duration: 120,
    playbackRate: 2,
    buffered: { length: 1, start: () => time, end: () => time + 20 },
    paused: false,
    seeking: false,
    ended: false,
    readyState: 4,
    videoWidth: 1280,
    videoHeight: 720,
    getVideoPlaybackQuality: () => ({ totalVideoFrames: 500 }),
    error: null,
  })
  const first = video(10),
    second = video(60)
  let videos = [first]
  scope.defineGlobal('document', { configurable: true, value: { querySelectorAll: () => videos } })
  scope.defineGlobal('unsafeWindow', { configurable: true, value: { player: {} } })
  const adapter = new PlayerAdapter(
    { transform: () => playurlResult(true), lifecycleKey: () => '1:0' },
    {
      scheduler: { timeout: () => () => undefined },
      isActuallyVisible: () => true,
      subscribeControlLoss: () => () => undefined,
    },
  )
  scope.defer(() => adapter.reset())
  assert.equal(adapter.snapshot().playableBufferSec, 10)
  first.isConnected = false
  videos = [first, second]
  assert.equal(adapter.snapshot().currentTime, 60)
})

test('CONTROL player: a connected zero-area cache is retained until a visible replacement exists', (t) => {
  const scope = testScope(t)
  const first = { isConnected: true, clientWidth: 1280, clientHeight: 720 }
  const second = { isConnected: true, clientWidth: 0, clientHeight: 720 }
  let videos = [first]
  scope.defineGlobal('document', { configurable: true, value: { querySelectorAll: () => videos } })
  const adapter = new PlayerAdapter(
    { transform: () => playurlResult(true), lifecycleKey: () => '1:0' },
    {
      scheduler: { timeout: () => () => undefined },
      isActuallyVisible: () => true,
      subscribeControlLoss: () => () => undefined,
    },
  )
  scope.defer(() => adapter.reset())
  assert.equal(adapter.video(), first)
  first.clientWidth = 0
  videos = [second]
  assert.equal(adapter.video(), first)
  second.clientWidth = 640
  assert.equal(adapter.video(), second)
})

test('V2227 F3 player MPD reads only the four original source positions', () => {
  const backups = ['', 'x'.repeat(16385), 'https://example.test/fourth.m4s']
  Object.defineProperty(backups, 'slice', {
    get() {
      assert.fail('the adapter must read raw positions without invoking SDK array methods')
    },
  })
  let fifthReads = 0
  Object.defineProperty(backups, 3, {
    get() {
      fifthReads++
      return 'https://example.test/fifth.m4s'
    },
  })
  const clone = clonePlayerManifest({ video: [{ baseUrl: '', backupUrl: backups }] })
  assert.equal(fifthReads, 0)
  assert.ok(JSON.stringify(clone).includes('fourth.m4s'))
  assert.ok(!JSON.stringify(clone).includes('fifth.m4s'))
  const row = clone?.video[0]
  assert.equal(row?.base_url, '')
  assert.deepEqual(row?.backup_url, ['', '', 'https://example.test/fourth.m4s'])
  assert.equal(
    clonePlayerManifest({ video: [{ baseUrl: '', backupUrl: ['', '', '', 'too-late'] }] }),
    null,
  )
})

test('CONTROL player: manifest observation clones bounded media without exposing SDK extra fields', (t) => {
  const scope = testScope(t),
    payloads: unknown[] = []
  const makeEntry = (index: number) => ({
    baseUrl: `https://cdn.example.net/synthetic-${index}.m4s`,
    backupUrl: Array.from(
      { length: 6 },
      (_, backup) => `https://cdn.example.net/backup-${backup}.m4s`,
    ),
    id: index,
    codecId: 13,
    codec: 'synthetic-codec',
    bitrate: 1000,
    privateSdkField: { signedPayload: 'synthetic-private' },
  })
  const mpd = {
    video: Array.from({ length: 130 }, (_, index) => makeEntry(index)),
    audio: Array.from({ length: 66 }, (_, index) => makeEntry(index)),
  }
  const original = structuredClone(mpd)
  scope.defineGlobal('unsafeWindow', {
    configurable: true,
    value: { player: { __core: () => ({ getMpd: () => mpd }) } },
  })
  const adapter = new PlayerAdapter(
    {
      transform: (payload) => {
        payloads.push(payload)
        return playurlResult(true)
      },
      lifecycleKey: () => '1:0',
    },
    {
      scheduler: { timeout: () => () => undefined },
      isActuallyVisible: () => true,
      subscribeControlLoss: () => () => undefined,
    },
  )
  scope.defer(() => adapter.reset())
  assert.equal(adapter.syncManifest(), true)
  const payload = payloads[0] as {
    code: number
    data: { dash: { video: Record<string, unknown>[]; audio: Record<string, unknown>[] } }
  }
  assert.equal(payload.code, 0)
  assert.equal(payload.data.dash.video.length, 128)
  assert.equal(payload.data.dash.audio.length, 64)
  assert.deepEqual(payload.data.dash.video[0], {
    base_url: 'https://cdn.example.net/synthetic-0.m4s',
    backup_url: [0, 1, 2].map((index) => `https://cdn.example.net/backup-${index}.m4s`),
    id: 0,
    codecid: 13,
    codecs: 'synthetic-codec',
    width: undefined,
    height: undefined,
    bandwidth: 1000,
  })
  assert.notEqual(payload.data.dash.video[0], mpd.video[0])
  assert.deepEqual(mpd, original)
})

test('CONTROL player: rejected manifests retry while accepted fingerprints follow lifecycle and reset', (t) => {
  const scope = testScope(t)
  let accepted = false,
    lifecycle = '1:0',
    calls = 0
  const mpd = { video: [{ base_url: 'https://cdn.example.net/synthetic.m4s' }] }
  const core = { getMpd: () => mpd }
  scope.defineGlobal('unsafeWindow', {
    configurable: true,
    value: { player: { __core: () => core } },
  })
  const adapter = new PlayerAdapter(
    {
      transform: () => {
        calls++
        return playurlResult(accepted)
      },
      lifecycleKey: () => lifecycle,
    },
    {
      scheduler: { timeout: () => () => undefined },
      isActuallyVisible: () => true,
      subscribeControlLoss: () => () => undefined,
    },
  )
  scope.defer(() => adapter.reset())
  assert.equal(adapter.syncManifest(), false)
  accepted = true
  assert.equal(adapter.syncManifest(), true)
  assert.equal(adapter.syncManifest(), true)
  assert.equal(calls, 2)
  lifecycle = '1:1'
  assert.equal(adapter.syncManifest(), true)
  assert.equal(calls, 3)
  adapter.reset()
  assert.equal(adapter.syncManifest(), true)
  assert.equal(calls, 4)
})

test('CONTROL range: native body read failure is rejected as evidence and lock released', async (t) => {
  const scope = testScope(t),
    body = new ReadableStream<Uint8Array>({
      pull(c) {
        c.error(new Error('synthetic body failure'))
      },
    })
  scope.defer(async () => {
    if (!body.locked) await body.cancel().catch(() => undefined)
  })
  const response = new Response(body, { status: 206 })
  Object.defineProperty(response, 'url', {
    value: 'https://upos-sz-mirrorali.bilivideo.com/test.m4s',
  })
  const probe = new RangeProbeAdapter(
    async () => response,
    () => 100,
  )
  const result = await probe.read({
    url: response.url,
    host: 'upos-sz-mirrorali.bilivideo.com',
    signal: new AbortController().signal,
    limit: 65536,
    completionReason: 'enough',
  })
  assert.equal(result.directRange, false)
  assert.equal(result.reason, 'network')
  assert.equal(body.locked, false)
})

test('CONTROL scheduler: cancelling pending timer leaves only the completion signal', async (t) => {
  const scope = testScope(t),
    scheduler = new BrowserScheduler(),
    done = deferred<void>()
  let calls = 0
  const cancel = scheduler.timeout(() => calls++, 0)
  scope.defer(cancel)
  cancel()
  scope.defer(scheduler.timeout(() => done.resolve(), 0))
  await done.promise
  assert.equal(calls, 0)
})

test('V242 MPD: loss and replacement of the core retire an otherwise identical manifest', (t) => {
  const scope = testScope(t)
  const original = { video: [{ base_url: 'https://cdn.example.net/synthetic.m4s' }] }
  let calls = 0,
    retired = 0,
    mpd: unknown = original
  let core = { getMpd: () => mpd }
  scope.defineGlobal('unsafeWindow', {
    configurable: true,
    value: { player: { __core: () => core } },
  })
  const adapter = new PlayerAdapter(
    {
      transform: () => {
        calls++
        return playurlResult(true)
      },
      lifecycleKey: () => '1:0',
      retirePlayerManifest: () => {
        retired++
      },
    },
    {
      scheduler: { timeout: () => () => undefined },
      isActuallyVisible: () => true,
      subscribeControlLoss: () => () => undefined,
    },
  )
  scope.defer(() => adapter.reset())
  assert.ok(adapter.syncManifest())
  assert.ok(adapter.syncManifest())
  assert.equal(calls, 1)
  core = { getMpd: () => mpd }
  assert.ok(adapter.syncManifest())
  assert.equal(retired, 1)
  assert.equal(calls, 2)
  mpd = { video: [], audio: [] }
  assert.equal(adapter.syncManifest(), false)
  assert.equal(retired, 2)
  mpd = original
  assert.ok(adapter.syncManifest())
  assert.equal(calls, 3)
  mpd = null
  assert.equal(adapter.syncManifest(), false)
  assert.equal(retired, 3)
  mpd = { video: [{ base_url: '', backup_url: ['https://cdn.example.net/backup.m4s'] }] }
  assert.equal(adapter.syncManifest(), false)
  assert.equal(calls, 3)
})
