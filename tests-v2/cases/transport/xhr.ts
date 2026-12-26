import { CatalogSettingsStore } from '../../support/catalog-settings.ts'
import { installProgressEvent } from '../../support/progress-event.ts'
import { createRuntimeIds } from '../../../src-v2/platform/runtime-ids.ts'
import { test, type TestContext } from 'node:test'
import { getEventListeners } from 'node:events'
import assert from 'node:assert/strict'
import { TransportAdapter } from '../../../src-v2/adapters/transport/transport.ts'
import { PlayurlAdapter } from '../../../src-v2/adapters/playurl/playurl.ts'
import { PlayurlController } from '../../../src-v2/application/playurl/playurl-controller.ts'
import { RouteCoordinator } from '../../../src-v2/application/routing/route-coordinator.ts'
import { SessionStore } from '../../../src-v2/state/session-store.ts'
import { RestrictionStore } from '../../../src-v2/state/restriction-store.ts'
import { EVIDENCE_KEY, EvidenceStore } from '../../../src-v2/state/evidence-store.ts'
import { SignedRouteVault } from '../../../src-v2/state/signed-route-vault.ts'
import { testScope } from '../../support/scope.ts'
import { deferred } from '../../support/deferred.ts'
import { FakeStorage } from '../../support/storage.ts'
import { SharedEvidenceStorage } from '../../support/shared-evidence-storage.ts'
import { startupAbortFixture } from '../../support/startup-abort.ts'
import { type StartupGate } from '../../../src-v2/adapters/transport/transport-ports.ts'
import { MeasurementController } from '../../../src-v2/application/measurement/measurement-controller.ts'
import {
  MEASUREMENT_META_KEY,
  MeasurementMetaStore,
} from '../../../src-v2/state/measurement-meta-store.ts'
import {
  type RangeProbePort,
  type RangeProbeResult,
} from '../../../src-v2/application/measurement/measurement-contracts.ts'
import { FakeClock } from '../../support/clock.ts'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
const originalUrl =
  'https://upos-sz-mirrorali.bilivideo.com/upgcxcode/11/22/1000/1000-1-30080.m4s?test=synthetic'
const apiUrl = 'https://api.bilibili.com/x/player/wbi/playurl?cid=1000'
const payload = (sourceUrl = originalUrl) => ({
  code: 0,
  data: {
    dash: {
      video: [
        {
          id: 80,
          codecid: 7,
          height: 1080,
          bandwidth: 1_000_000,
          base_url: sourceUrl,
          backup_url: [],
        },
      ],
      audio: [],
    },
  },
})

interface TimeoutRetryCase {
  readonly native: boolean
  readonly mpd?: boolean
  readonly fixed?: boolean
  readonly sourceUrl: string
  readonly storage: SharedEvidenceStorage
  readonly alternative: string
}

async function fixture(
  t: TestContext,
  mode: boolean | TimeoutRetryCase = true,
  gate = false,
  fetchResponse?: (url: string) => Promise<Response>,
  startup?: StartupGate,
  probe?: RangeProbePort,
  readStartupSeeking?: () => boolean | null,
) {
  const scope = testScope(t),
    timeoutCase = typeof mode === 'boolean' ? null : mode,
    native = typeof mode === 'boolean' ? mode : mode.native,
    clock = probe || timeoutCase ? scope.own(new FakeClock()) : null,
    now = clock?.now ?? (() => 2_000_000_000_000)
  installProgressEvent(scope)
  class NativeNetworkEvent extends Event {
    override get isTrusted() {
      return true
    }
  }
  // Minimal native state model follows https://xhr.spec.whatwg.org/#the-abort()-method.
  // Unlike existing FakeXhr, abort() before native send does not invent terminal events.
  class NativeXhr extends EventTarget {
    constructor() {
      super()
      scope.defer(() => this.abort())
    }
    #state = 0
    get readyState() {
      return this.#state
    }
    #status = 0
    get status() {
      return this.#status
    }
    set status(value: number) {
      this.#status = value
    }
    responseHeaders: Record<string, string> = {}
    getResponseHeader(name: string) {
      return this.responseHeaders[name.toLowerCase()] ?? null
    }
    #responseURL = ''
    get responseURL() {
      return this.#responseURL
    }
    set responseURL(value: string) {
      this.#responseURL = value
    }
    syncMode = false
    #responseType: XMLHttpRequestResponseType = ''
    #timeout = 0
    #cancelNativeTimeout: (() => void) | undefined
    #credentials = false
    onRestore: ((option: 'responseType' | 'timeout' | 'credentials' | 'header') => void) | null =
      null
    sendError: Error | null = null
    successfulOpens = 0
    get responseType() {
      return this.#responseType
    }
    set responseType(value: XMLHttpRequestResponseType) {
      if (this.syncMode)
        throw new DOMException(
          'Window synchronous XHR responseType cannot be set',
          'InvalidAccessError',
        )
      this.#responseType = value
      this.onRestore?.('responseType')
    }
    get timeout() {
      return this.#timeout
    }
    set timeout(value: number) {
      if (this.syncMode)
        throw new DOMException('Window synchronous XHR timeout cannot be set', 'InvalidAccessError')
      this.#timeout = value
      this.onRestore?.('timeout')
    }
    get withCredentials() {
      return this.#credentials
    }
    set withCredentials(value: boolean) {
      this.#credentials = value
      this.onRestore?.('credentials')
    }
    method = ''
    url = ''
    nativeSends = 0
    sentTimeouts: number[] = []
    sentUrls: string[] = []
    sentAt: number[] = []
    onOpen: (() => void) | null = null
    sendInvoked = false
    user: string | null = null
    password: string | null = null
    headers: [string, string][] = []
    raw = JSON.stringify(payload())
    open(
      method: string,
      url: string | URL,
      _async?: boolean,
      _user?: string | null,
      _password?: string | null,
    ) {
      if (arguments.length < 2) throw new TypeError('open requires method and URL')
      const normalizedMethod = `${method}`
      if (/[^\x00-\xff]/.test(normalizedMethod)) throw new TypeError('method must be a ByteString')
      const normalizedUrl = `${url}`.toWellFormed(),
        async = arguments.length < 3 ? true : Boolean(_async)
      const user = _user == null ? null : `${_user}`.toWellFormed(),
        password = _password == null ? null : `${_password}`.toWellFormed()
      if (!/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(normalizedMethod))
        throw new DOMException('invalid method', 'SyntaxError')
      if (/^(CONNECT|TRACE|TRACK)$/i.test(normalizedMethod))
        throw new DOMException('forbidden method', 'SecurityError')
      let parsed: URL
      try {
        parsed = new URL(normalizedUrl, 'https://www.bilibili.com/')
      } catch {
        throw new DOMException('invalid URL', 'SyntaxError')
      }
      if (!async && (this.timeout !== 0 || this.responseType !== '')) {
        // Chrome 154 resets the native object to UNSENT before this Window error,
        // without terminal events. Measured independently in the BR-02 browser harness.
        this.#state = 0
        this.sendInvoked = false
        throw new DOMException('synchronous options', 'InvalidAccessError')
      }
      const changed = this.#state !== 1
      this.#cancelNativeTimeout?.()
      this.successfulOpens++
      this.method = /^(DELETE|GET|HEAD|OPTIONS|POST|PUT)$/i.test(normalizedMethod)
        ? normalizedMethod.toUpperCase()
        : normalizedMethod
      this.url = parsed.href
      this.#state = 1
      this.sendInvoked = false
      this.syncMode = !async
      this.status = 0
      this.responseURL = ''
      this.responseHeaders = {}
      this.user = user
      this.password = password
      this.headers = []
      this.onOpen?.()
      if (changed) this.dispatchEvent(new Event('readystatechange'))
    }
    send(_body?: unknown) {
      if (this.readyState !== 1 || this.sendInvoked)
        throw new DOMException('send invalid state', 'InvalidStateError')
      if (this.sendError) throw this.sendError
      this.sendInvoked = true
      this.nativeSends++
      this.sentTimeouts.push(this.timeout)
      this.sentUrls.push(this.url)
      this.sentAt.push(now())
      if (timeoutCase && clock && this.timeout > 0) {
        this.#cancelNativeTimeout = clock.timeout(() => {
          this.#state = 4
          this.sendInvoked = false
          this.status = 0
          this.responseURL = ''
          this.dispatchEvent(new NativeNetworkEvent('readystatechange'))
          this.dispatchEvent(new NativeNetworkEvent('timeout'))
          this.dispatchEvent(new NativeNetworkEvent('loadend'))
        }, this.timeout)
      }
    }
    abort() {
      this.#cancelNativeTimeout?.()
      if (
        (this.readyState === 1 && this.sendInvoked) ||
        this.readyState === 2 ||
        this.readyState === 3
      ) {
        this.#state = 4
        this.sendInvoked = false
        this.status = 0
        this.dispatchEvent(new Event('readystatechange'))
        this.dispatchEvent(new NativeNetworkEvent('abort'))
        this.dispatchEvent(new Event('loadend'))
      }
      if (this.readyState === 4) this.#state = 0
    }
    setRequestHeader(_name: string, _value: string) {
      if (this.readyState !== 1 || this.sendInvoked)
        throw new DOMException('header invalid state', 'InvalidStateError')
      this.headers.push([_name, _value])
      this.onRestore?.('header')
    }
    complete() {
      this.#cancelNativeTimeout?.()
      this.#state = 4
      this.sendInvoked = false
      this.status = 200
      this.responseURL = this.url
      this.dispatchEvent(new Event('readystatechange'))
      this.dispatchEvent(new Event('load'))
      this.dispatchEvent(new Event('loadend'))
    }
    receiveHeaders(
      status = 200,
      headers: Record<string, string> = {},
      finalUrl = this.responseURL,
    ) {
      this.responseHeaders = headers
      this.responseURL = finalUrl
      this.#state = 2
      this.status = status
      this.dispatchEvent(new NativeNetworkEvent('readystatechange'))
    }
    failNative() {
      this.#cancelNativeTimeout?.()
      this.#state = 4
      this.sendInvoked = false
      this.status = 0
      this.responseURL = ''
      this.dispatchEvent(new NativeNetworkEvent('readystatechange'))
      this.dispatchEvent(new NativeNetworkEvent('error'))
      this.dispatchEvent(new NativeNetworkEvent('loadend'))
    }
    completeNative(bytes: number) {
      const progress = new ProgressEvent('progress', { loaded: bytes })
      Object.defineProperty(progress, 'isTrusted', { value: true })
      this.#state = 3
      this.dispatchEvent(progress)
      this.#cancelNativeTimeout?.()
      this.#state = 4
      this.sendInvoked = false
      this.dispatchEvent(new NativeNetworkEvent('readystatechange'))
      this.dispatchEvent(new NativeNetworkEvent('load'))
      this.dispatchEvent(new NativeNetworkEvent('loadend'))
    }
    get response(): unknown {
      return this.responseType === 'json' ? JSON.parse(this.raw) : this.raw
    }
    get responseText(): string {
      if (this.responseType !== '' && this.responseType !== 'text')
        throw new DOMException('not text', 'InvalidStateError')
      return this.raw
    }
  }
  const storage = timeoutCase?.storage ?? new FakeStorage(),
    settings = scope.own(new CatalogSettingsStore(storage, now))
  const sourceHost = timeoutCase ? new URL(timeoutCase.sourceUrl).hostname : null
  await settings.update({
    considerNativeSources: native,
    ...(timeoutCase
      ? {
          fixedHost: timeoutCase.fixed ? sourceHost : null,
          catalogOverrides: Object.fromEntries(
            TRUSTED_CATALOG.map((host) => [
              host,
              host === timeoutCase.alternative || host === sourceHost,
            ]),
          ),
        }
      : {}),
  })
  const session = new SessionStore(),
    state = session.beginGeneration(false),
    vault = new SignedRouteVault()
  vault.reset(state.generation, state.epoch)
  const restrictions = scope.own(new RestrictionStore(storage, now)),
    evidence = scope.own(new EvidenceStore(storage, now, createRuntimeIds()))
  const routes = new RouteCoordinator(
    { now, monotonicNow: now },
    session,
    settings,
    restrictions,
    evidence,
    vault,
    createRuntimeIds(),
  )
  const playurl = new PlayurlAdapter(new PlayurlController(session, vault, routes))
  const accepted = playurl.transform(
    payload(timeoutCase?.sourceUrl),
    timeoutCase?.mpd ? 'player-mpd' : 'trusted-api',
    'initial',
  )
  assert.equal(accepted.accepted, true)
  const wait = deferred<void>(),
    fetchCalls: string[] = []
  const nativeFetch: typeof fetch = async (input) => {
    const url = input instanceof Request ? input.url : String(input)
    fetchCalls.push(url)
    if (fetchResponse) return await fetchResponse(url)
    return new Response(url.includes('/playurl') ? JSON.stringify(payload()) : null, {
      status: 200,
    })
  }
  const nativeOpen = NativeXhr.prototype.open
  const fakeWindow = { fetch: nativeFetch, XMLHttpRequest: NativeXhr }
  scope.defineGlobal('unsafeWindow', { configurable: true, value: fakeWindow })
  scope.defineGlobal('location', {
    configurable: true,
    value: new URL('https://www.bilibili.com/video/BVsynthetic'),
  })
  const measurement = probe
    ? scope.own(
        new MeasurementController(
          routes,
          new MeasurementMetaStore(storage, now),
          probe,
          now,
          clock!,
          undefined,
          () => 0,
          settings,
          now,
          undefined,
          readStartupSeeking,
        ),
      )
    : (startup ?? {
        willGateStartup: () => gate,
        prepareStartup: () => wait.promise,
        noteUnpreflighted: () => undefined,
      })
  const transport = scope.own(
    new TransportAdapter(
      session,
      settings,
      routes,
      playurl,
      measurement,
      now,
      createRuntimeIds(),
      timeoutCase ? routes : undefined,
      now,
    ),
  )
  transport.install()
  scope.defer(() => wait.resolve())
  // Production LifecycleController.#beginGeneration resets these same state owners.
  const advanceGeneration = () => {
    const next = session.beginGeneration(false)
    vault.reset(next.generation, next.epoch)
    routes.resetEpoch()
  }
  return {
    scope,
    clock,
    storage,
    vault,
    measurement,
    session,
    settings,
    restrictions,
    evidence,
    routes,
    playurl,
    now,
    fakeWindow,
    NativeXhr,
    nativeOpen,
    wait,
    transport,
    fetchCalls,
    advanceGeneration,
  }
}

const blockedUrl = 'https://upos-sz-mirrorcosov.bilivideo.com/live-bvc/test/blocked.m4s'
const ordinaryUrl = 'https://example.invalid/synthetic-control'

for (const variant of ['dolby', 'flac'] as const) {
  test(`V246 Vault: refreshed audio backup recovers after ${variant} stops sharing it`, async (t) => {
    const f = await fixture(t, false)
    const source = originalUrl.replace('30080', '30280')
    const audio = (url: string) => ({
      id: 30280,
      bandwidth: 192000,
      base_url: url,
      backup_url: [] as string[],
    })
    const ingest = (sequence: number, variantUrl: string, ordinary = source) => {
      const row = audio(ordinary)
      const dash = { audio: [row], [variant]: { audio: audio(variantUrl) } }
      const result = f.playurl.transform({ code: 0, data: { dash } }, 'trusted-api', undefined, {
        contentId: '1000',
        requestSequence: sequence,
      })
      assert.equal(result.accepted, true)
      return row
    }
    const shared = ingest(1, source)
    const backup = shared.backup_url[0]!
    assert.ok(backup)
    assert.equal(f.vault.match(backup).status, 'ambiguous')
    const replacement = source + '&revision=2'
    ingest(2, replacement)
    const owner = f.vault.match(backup).context
    assert.ok(owner)
    assert.equal(f.vault.outputRole(owner.representation, backup), null)
    const fresh = ingest(3, replacement)
    assert.equal(fresh.backup_url[0], backup)
    assert.equal(f.vault.match(backup).context, owner)
    assert.equal(f.vault.outputRole(owner.representation, backup)?.role, 'backup')
    assert.equal(f.vault.exactEntry(owner, backup), null)
    await f.fakeWindow.fetch(backup, { headers: { Range: 'bytes=0-65535' } })
    assert.deepEqual(f.fetchCalls, [backup])
    ingest(4, source)
    assert.equal(f.vault.match(backup).status, 'ambiguous')
    assert.equal(f.vault.outputRole(owner.representation, backup), null)
    ingest(5, replacement, source + '&revision=3')
    assert.equal(f.vault.wasPlayerOutput(backup), false)
  })
}

for (const mode of ['catalog', 'native', 'restricted', 'disabled'] as const) {
  test(`V246 Fetch: content change during startup respects ${mode}`, async (t) => {
    const probes = startupProbe()
    const f = await fixture(t, mode !== 'catalog', false, undefined, undefined, probes.probe)
    assert.ok(f.measurement instanceof MeasurementController)
    const before = f.session.get()
    const pending = f.fakeWindow.fetch(originalUrl)
    assert.equal(f.measurement.snapshot().startup?.state, 'running')
    assert.equal(f.fetchCalls.length, 0)
    const next = payload(originalUrl.replaceAll('1000', '2000'))
    assert.equal(f.playurl.transform(next, 'trusted-api').accepted, true)
    assert.equal(f.session.get().generation, before.generation)
    assert.notEqual(f.session.get().epoch, before.epoch)
    if (mode === 'restricted')
      await f.restrictions.add({
        host: new URL(originalUrl).hostname,
        type: 'black',
        kind: 'all',
        reason: 'user',
        expireAt: f.now() + 60_000,
      })
    if (mode === 'disabled') await f.settings.update({ disabled: true })
    f.measurement.reset()
    probes.complete()
    if (mode === 'catalog' || mode === 'restricted') {
      await assert.rejects(pending, /blocked .*media request/)
      assert.equal(f.fetchCalls.length, 0)
    } else {
      await pending
      assert.deepEqual(f.fetchCalls, [originalUrl])
    }
    assert.equal(f.transport.snapshot().lastMediaRequest, null)
    assert.equal(f.clock!.pendingCount, 0)
  })
}

for (const kind of ['ordinary', 'playurl'] as const) {
  test(`V246 XHR: ${kind} completion skips media headers and retains accounting`, async (t) => {
    const f = await fixture(t, false)
    const xhr = new f.NativeXhr()
    let reads = 0
    xhr.getResponseHeader = () => {
      reads++
      return null
    }
    xhr.open('GET', kind === 'playurl' ? apiUrl : ordinaryUrl)
    xhr.send()
    assert.equal(getEventListeners(xhr, 'progress').length, 0)
    xhr.complete()
    assert.equal(reads, 0)
    assert.equal(xhr.nativeSends, 1)
    assert.equal(f.transport.snapshot().responseObserved, 1)
    assert.equal(f.transport.snapshot().lastMediaRequest, null)
    assert.equal(getEventListeners(xhr, 'progress').length, 0)
    if (kind === 'playurl') {
      assert.equal(JSON.parse(xhr.responseText).code, 0)
      assert.equal(f.transport.snapshot().lastPlayurl?.accepted, true)
    } else assert.equal(xhr.responseText, xhr.raw)
    xhr.open('GET', originalUrl)
    xhr.send()
    assert.equal(getEventListeners(xhr, 'progress').length, 1)
    xhr.complete()
    assert.equal(reads, 2)
    assert.equal(f.transport.snapshot().responseObserved, 2)
    assert.ok(f.transport.snapshot().lastMediaRequest?.responseObserved)
  })
}

for (const mode of ['native', 'catalog', 'fixed'] as const) {
  for (const transport of ['Fetch', 'XHR'] as const) {
    test(`V234 HTTPDNS ${transport} dispatches once without media authorization or learning (${mode})`, async (t) => {
      const url = 'https://httpdns.bilivideo.com/resolve'
      const untrusted = 'https://upos-sz-mirrorali.bilivideo.com/upgcxcode/test/dns/new.m4s'
      const body = JSON.stringify(payload(untrusted))
      const response = new Response(body)
      const f = await fixture(t, mode !== 'catalog', false, async () => response)
      if (mode === 'fixed') {
        await f.settings.update({ fixedHost: TRUSTED_CATALOG[0] })
        f.routes.invalidateForUserSetting()
      }
      const before = f.storage.get(EVIDENCE_KEY, null)
      if (transport === 'Fetch') {
        const result = await f.fakeWindow.fetch(url)
        assert.deepEqual(f.fetchCalls, [url])
        assert.equal(result, response)
        assert.equal(result.bodyUsed, false)
        assert.equal(await result.text(), body)
      } else {
        const xhr = new f.NativeXhr()
        xhr.open('GET', url)
        xhr.raw = body
        xhr.send()
        assert.deepEqual(xhr.sentUrls, [url])
        xhr.receiveHeaders(200, {}, url)
        xhr.completeNative(body.length)
        assert.equal(xhr.responseText, body)
      }
      await new Promise<void>((resolve) => setImmediate(resolve))
      assert.equal(f.transport.snapshot().lastPlayurl, null)
      assert.equal(f.transport.snapshot().lastMediaRequest, null)
      assert.equal(f.vault.match(untrusted).source, 'none')
      assert.equal(f.routes.latestRequested('video'), null)
      assert.equal(f.routes.latestRequested('audio'), null)
      assert.deepEqual(f.storage.get(EVIDENCE_KEY, null), before)
    })
  }
}

for (const native of [false, true]) {
  test(`V231 strict fixed Fetch and preopened XHR use only the live host native=${native}`, async (t) => {
    const f = await fixture(t, native)
    const first = TRUSTED_CATALOG[0],
      second = TRUSTED_CATALOG[4]
    await f.settings.update({ fixedHost: first })
    f.routes.invalidateForUserSetting()
    const xhr = new f.NativeXhr()
    xhr.open('GET', originalUrl)
    xhr.setRequestHeader('Range', 'bytes=0-65535')
    xhr.timeout = 7300
    await f.fakeWindow.fetch(originalUrl)
    assert.equal(new URL(f.fetchCalls[0]!).hostname, first)
    await f.settings.update({ fixedHost: second })
    f.routes.invalidateForUserSetting()
    xhr.send()
    assert.equal(new URL(xhr.sentUrls[0]!).hostname, second)
    assert.deepEqual(xhr.sentTimeouts, [7300])
    assert.deepEqual(xhr.headers, [['Range', 'bytes=0-65535']])
    await f.settings.update({ catalogOverrides: { [second]: false } })
    f.routes.invalidateForUserSetting()
    const blocked = new f.NativeXhr()
    blocked.open('GET', originalUrl)
    blocked.send()
    await assert.rejects(f.fakeWindow.fetch(originalUrl), /blocked media request/)
    assert.equal(blocked.nativeSends, 0)
    assert.equal(xhr.nativeSends, 1)
    assert.equal(f.fetchCalls.length, 1)
    await f.settings.update({ disabled: true })
    await f.fakeWindow.fetch(originalUrl)
    assert.equal(f.fetchCalls.at(-1), originalUrl)
  })
}

for (const transport of ['Fetch', 'XHR']) {
  test(`V231 strict fixed ${transport} rejects a stale route after synchronous dispatch reentry`, async (t) => {
    const f = await fixture(t)
    await f.settings.update({ fixedHost: TRUSTED_CATALOG[0] })
    f.routes.invalidateForUserSetting()
    const previous = f.settings.get()
    f.scope.defer(
      f.routes.subscribe((event) => {
        if (event.type !== 'request-started') return
        f.settings.get = () => ({ ...previous, fixedHost: TRUSTED_CATALOG[4] })
        f.routes.invalidateForUserSetting()
      }),
    )
    if (transport === 'Fetch') {
      await assert.rejects(f.fakeWindow.fetch(originalUrl), /blocked media request/)
      assert.equal(f.fetchCalls.length, 0)
    } else {
      const xhr = new f.NativeXhr()
      let errors = 0
      xhr.open('GET', originalUrl)
      xhr.addEventListener('error', () => errors++)
      xhr.send()
      await Promise.resolve()
      assert.equal(xhr.nativeSends, 0)
      assert.equal(errors, 1)
    }
  })
}

for (const type of ['text', 'json'] as const) {
  test(`V231 strict fixed XHR ${type} getters recheck the host after a settings change`, async (t) => {
    const f = await fixture(t)
    const xhr = new f.NativeXhr()
    xhr.open('GET', apiUrl)
    xhr.responseType = type
    xhr.send()
    xhr.complete()
    for (const fixedHost of [TRUSTED_CATALOG[0], TRUSTED_CATALOG[4]]) {
      await f.settings.update({ fixedHost })
      f.routes.invalidateForUserSetting()
      const value = (type === 'json' ? xhr.response : JSON.parse(xhr.responseText)) as ReturnType<
        typeof payload
      >
      assert.equal(new URL(value.data.dash.video[0]!.base_url).hostname, fixedHost)
      assert.deepEqual(value.data.dash.video[0]!.backup_url, [])
    }
  })
}

test('V231 strict fixed XHR late eligibility read cannot dispatch a replacement open', async (t) => {
  const f = await fixture(t)
  await f.settings.update({ fixedHost: TRUSTED_CATALOG[0] })
  f.routes.invalidateForUserSetting()
  const xhr = new f.NativeXhr()
  xhr.open('GET', originalUrl)
  const get = f.evidence.get.bind(f.evidence)
  let reopened = false
  f.scope.defer(
    f.routes.subscribe((event) => {
      if (event.type !== 'request-started') return
      f.evidence.get = (...args) => {
        f.evidence.get = get
        reopened = true
        xhr.open('GET', ordinaryUrl)
        return get(...args)
      }
    }),
  )
  xhr.send()
  assert.equal(reopened, true)
  assert.equal(xhr.url, ordinaryUrl)
  assert.equal(xhr.nativeSends, 0)
  xhr.send()
  assert.deepEqual(xhr.sentUrls, [ordinaryUrl])
})

async function timeoutRetryFixture(t: TestContext, native: boolean, fixed = false, mpd = false) {
  const first = native ? 'upos-hz-mirrorakam.akamaized.net' : TRUSTED_CATALOG[0]
  const alternative = 'upos-sz-mirrorbos.bilivideo.com'
  const source = new URL(originalUrl)
  source.hostname = first
  const storage = new SharedEvidenceStorage()
  const f = await fixture(t, {
    native,
    fixed,
    sourceUrl: source.href,
    alternative,
    storage,
    mpd,
  })
  if (native) {
    const chosen = f.routes
      .startupOptions(source.href)
      ?.candidates.find((row) => row.host === first)
    assert.ok(chosen?.original)
    assert.ok(f.routes.commitStartupChoice(source.href, chosen, 'test-original-at-startup'))
  }
  const range = 'bytes=65536-131071'
  const open = (timeout: number) => {
    const xhr = new f.NativeXhr()
    xhr.open('GET', source.href)
    xhr.setRequestHeader('Range', range)
    xhr.timeout = timeout
    return xhr
  }
  const entered = deferred<void>()
  const release = deferred<void>()
  const blocker = storage.withLock('routeEvidence', async () => {
    entered.resolve()
    await release.promise
  })
  const finishWrite = async () => {
    release.resolve()
    await blocker
    await storage.withLock('routeEvidence', () => undefined)
  }
  f.scope.defer(finishWrite)
  await entered.promise
  return {
    ...f,
    clock: f.clock!,
    first,
    alternative,
    range,
    open,
    sourceUrl: source.href,
    finishWrite,
  }
}

for (const native of [false, true]) {
  test(`V241 seek route: pre-opened XHR keeps Range and timeout and awaits body native=${native}`, async (t) => {
    const f = await timeoutRetryFixture(t, native)
    await f.finishWrite()
    const headers = (xhr: InstanceType<typeof f.NativeXhr>) => {
      f.clock.advance(20)
      xhr.receiveHeaders(206, { 'content-range': 'bytes 65536-131071/262144' }, xhr.url)
    }
    const complete = async (xhr: InstanceType<typeof f.NativeXhr>, ms: number) => {
      f.clock.advance(ms)
      xhr.completeNative(65536)
      await f.finishWrite()
      await new Promise<void>((resolve) => setImmediate(resolve))
    }
    for (const n of [1, 2]) {
      const first = f.open(2500)
      first.send()
      assert.equal(new URL(first.url).hostname, f.first)
      headers(first)
      await complete(first, 980)
      await f.evidence.record(f.alternative, 'video', {
        requestId: 'shared-alternative-' + n,
        at: f.now(),
        source: 'transport',
        outcome: 'success',
        throughputMbps: 12,
        ttfbMs: 10,
        failureKind: null,
        bytes: 1500000,
        elapsedMs: 1000,
        timingBasis: 'xhr-terminal',
      })
    }
    assert.equal(f.session.get().affinity?.host, f.first)
    const trial = f.open(7300)
    assert.equal(new URL(trial.url).hostname, f.first)
    f.routes.observePlaybackFacts(null)
    f.routes.offerSeekRoute({ rate: 2, current: () => true })
    f.clock.advance(34)
    trial.send()
    assert.equal(trial.nativeSends, 1)
    assert.equal(new URL(trial.url).hostname, f.alternative)
    assert.deepEqual(trial.headers, [['Range', f.range]])
    assert.deepEqual(trial.sentTimeouts, [7300])
    headers(trial)
    assert.equal(f.session.get().affinity?.host, f.first)
    await complete(trial, 20)
    assert.equal(f.session.get().affinity?.host, f.alternative)
    const next = f.open(3000)
    next.send()
    assert.equal(new URL(next.url).hostname, f.alternative)
    assert.equal(next.nativeSends, 1)
    assert.deepEqual(f.fetchCalls, [])
  })
}

for (const result of ['complete', 'shifted', 'aborted', 'timeout', 'redirected', 'short'] as const)
  test(`V242 MPD: pre-opened XHR with ${result} body never grants Range or retry rights`, async (t) => {
    const f = await timeoutRetryFixture(t, false, false, true)
    await f.finishWrite()
    const flush = async () => {
      await f.finishWrite()
      await new Promise<void>((resolve) => setImmediate(resolve))
    }
    const matching = { 'content-range': 'bytes 65536-131071/262144', 'content-length': '65536' }
    for (const n of [1, 2]) {
      const initial = f.open(2500)
      initial.send()
      f.clock.advance(20)
      initial.receiveHeaders(206, matching, initial.url)
      f.clock.advance(980)
      initial.completeNative(65536)
      await flush()
      await f.evidence.record(f.alternative, 'video', {
        requestId: 'mpd-alternative-' + n,
        at: f.now(),
        source: 'transport',
        outcome: 'success',
        throughputMbps: 12,
        ttfbMs: 10,
        failureKind: null,
        bytes: 1500000,
        elapsedMs: 1000,
        timingBasis: 'xhr-terminal',
      })
    }
    const trial = f.open(7300)
    assert.equal(new URL(trial.url).hostname, f.first)
    f.routes.offerSeekRoute({ rate: 2, current: () => true })
    trial.send()
    assert.deepEqual(trial.headers, [['Range', f.range]])
    assert.deepEqual(trial.sentTimeouts, [7300])
    assert.equal(new URL(trial.url).hostname, f.alternative)
    f.clock.advance(20)
    trial.receiveHeaders(
      206,
      result === 'shifted' ? { ...matching, 'content-range': 'bytes 0-65535/262144' } : matching,
      result === 'redirected' ? trial.url + '&other=1' : trial.url,
    )
    assert.equal(f.session.get().affinity?.host, f.first)
    f.clock.advance(20)
    if (result === 'timeout') f.clock.advance(7300)
    else if (result === 'aborted') trial.abort()
    else trial.completeNative(result === 'short' ? 65535 : 65536)
    await flush()
    assert.equal(f.session.get().affinity?.host, result === 'complete' ? f.alternative : f.first)
    assert.equal(
      f.evidence.get(f.alternative, 'video')?.samples.length,
      result === 'complete' ? 3 : 2,
    )
    assert.equal(f.routes.snapshot().mediaRanges?.length, 0)
    assert.equal(trial.nativeSends, 1)
    assert.deepEqual(f.fetchCalls, [])
  })

test('V241 seek route: active ownership is independent of quiet and revoked on hook loss', async (t) => {
  const f = await fixture(t)
  const xhr = new f.NativeXhr()
  xhr.open('GET', originalUrl)
  const beforeSend = f.transport.captureSegmentWindow()
  xhr.send()
  assert.equal(beforeSend?.(), false)
  const noSegment = f.transport.captureSegmentWindow()
  assert.equal(noSegment?.(), true)
  const owns = f.transport.captureSeekOwnership()
  assert.ok(owns && owns())
  f.fakeWindow.fetch = async () => new Response()
  assert.equal(owns(), false)
  assert.equal(noSegment?.(), false)
  assert.equal(f.transport.captureSeekOwnership(), null)
})

for (const reuse of [true, false]) {
  test(`V2227 capture before open routes the ${reuse ? 'reused' : 'new'} XHR retry before persistence`, async (t) => {
    const f = await timeoutRetryFixture(t, false)
    const xhr = new f.NativeXhr()
    const retry = reuse ? xhr : f.open(3000)
    xhr.addEventListener(
      'timeout',
      (event) => {
        event.stopImmediatePropagation()
        if (reuse) {
          retry.open('GET', f.sourceUrl)
          retry.setRequestHeader('Range', f.range)
          retry.timeout = 3000
        }
        retry.send()
      },
      { capture: true, once: true },
    )
    xhr.open('GET', f.sourceUrl)
    xhr.setRequestHeader('Range', f.range)
    xhr.timeout = 10
    xhr.send()
    f.clock.advance(10)
    assert.equal(new URL(xhr.sentUrls[0]!).hostname, f.first)
    assert.equal(new URL(retry.sentUrls.at(-1)!).hostname, f.alternative)
    assert.deepEqual(retry.sentTimeouts, reuse ? [10, 3000] : [3000])
    assert.deepEqual(retry.headers, [['Range', f.range]])
    assert.equal(f.evidence.get(f.first, 'video'), null)
    f.clock.advance(100)
    retry.receiveHeaders(206, { 'content-range': 'bytes 65536-131071/262144' }, retry.url)
    f.clock.advance(50)
    retry.completeNative(65536)
    await f.finishWrite()
    await new Promise<void>((resolve) => setImmediate(resolve))
    assert.equal(
      f.evidence.get(f.first, 'video')?.samples.filter((s) => s.failureKind === 'timeout').length,
      1,
    )
  })
}

test('V231 a late network error after DONE cannot settle or protect a replacement XHR', async (t) => {
  const f = await timeoutRetryFixture(t, false, true)
  const xhr = f.open(1000)
  xhr.addEventListener(
    'readystatechange',
    () => {
      if (xhr.readyState !== 4) return
      xhr.open('GET', f.sourceUrl)
      xhr.setRequestHeader('Range', f.range)
      xhr.send()
    },
    { once: true, capture: true },
  )
  xhr.send()
  xhr.failNative()
  assert.equal(xhr.nativeSends, 2)
  assert.equal(f.routes.networkProtected('video'), false)
  f.clock.advance(100)
  xhr.receiveHeaders(206, { 'content-range': 'bytes 65536-131071/262144' }, xhr.url)
  f.clock.advance(50)
  xhr.completeNative(65536)
  await f.finishWrite()
  await new Promise<void>((resolve) => setImmediate(resolve))
  assert.equal(f.evidence.get(f.first, 'video')?.samples[0]?.outcome, 'success')
})

test('V2227 a timeout delivered after DONE reopened the XHR cannot settle the replacement', async (t) => {
  const f = await timeoutRetryFixture(t, false)
  const xhr = f.open(10)
  xhr.addEventListener(
    'readystatechange',
    () => {
      if (xhr.readyState !== 4) return
      xhr.open('GET', f.sourceUrl)
      xhr.timeout = 1000
      xhr.send()
    },
    { once: true, capture: true },
  )
  xhr.send()
  f.clock.advance(10)
  assert.equal(xhr.nativeSends, 2)
  await f.finishWrite()
  assert.equal(
    f.evidence.get(f.first, 'video')?.samples.some((s) => s.failureKind === 'timeout') ?? false,
    false,
  )
})

test('V2227 open installs one timeout capture across reuse and disposal releases it', async (t) => {
  const f = await fixture(t)
  const xhr = new f.NativeXhr()
  for (let i = 0; i < 2; i++) {
    xhr.open('GET', 'https://api.bilibili.com/x/player/playurl?cid=7')
    assert.equal(getEventListeners(xhr, 'timeout').length, 1)
  }
  f.transport.dispose()
  assert.equal(getEventListeners(xhr, 'timeout').length, 0)
})

test('V2227 XHR listener registration keeps native conversion, removal, borrowed receivers and cleanup', async (t) => {
  const f = await fixture(t)
  const xhr = new f.NativeXhr()
  const foreign = new EventTarget()
  let conversions = 0,
    calls = 0
  const type = {
    toString() {
      conversions++
      return 'timeout'
    },
  }
  const options = { capture: true }
  const listener = () => {
    calls++
  }
  const add = f.NativeXhr.prototype.addEventListener
  for (const target of [xhr, foreign]) {
    Reflect.apply(add, target, [type, listener, options])
    target.dispatchEvent(new Event('timeout'))
    target.removeEventListener('timeout', listener, options)
    target.dispatchEvent(new Event('timeout'))
  }
  assert.equal(conversions, 2)
  assert.equal(calls, 2)
  assert.equal(getEventListeners(foreign, 'timeout').length, 0)
  assert.equal(getEventListeners(xhr, 'timeout').length, 1)
  f.transport.dispose()
  assert.equal(getEventListeners(xhr, 'timeout').length, 0)
  assert.equal(Object.hasOwn(f.NativeXhr.prototype, 'addEventListener'), false)
})

for (const native of [true, false]) {
  const scenario = native
    ? 'routes the Native immediate website retry away from its failed host before persistence'
    : 'keeps the fixed Catalog preopened 3ms retry on its specified host'
  test(`pending XHR timeout ${scenario}`, async (t) => {
    const f = await timeoutRetryFixture(t, native, !native)
    const { first, alternative, clock, range, open } = f
    const failed = open(13_000)
    failed.send()
    assert.equal(failed.nativeSends, 1)
    assert.equal(new URL(failed.sentUrls[0]!).hostname, first)
    assert.equal(f.routes.latestRequested('video')?.attributionStatus, 'matched')
    let retry = native ? null : open(16_000)
    if (retry) {
      assert.equal(new URL(retry.url).hostname, first)
      // A different path on the same responding host still attributes the timeout to that host.
      failed.responseURL = new URL('/same-origin/video.m4s', failed.url).href
      failed.receiveHeaders()
    }
    let terminalEvents = 0
    let trusted = false
    failed.addEventListener('timeout', (event) => {
      terminalEvents++
      trusted = event.isTrusted
      const resend = () => {
        retry ??= open(16_000)
        retry.send()
      }
      if (native) resend()
      else clock.timeout(resend, 3)
    })
    const started = clock.now()
    clock.advance(12_999)
    assert.equal(terminalEvents, 0)
    assert.equal(retry?.nativeSends ?? 0, 0)
    clock.advance(1)
    if (!native) {
      assert.equal(retry?.nativeSends, 0)
      clock.advance(3)
    }
    assert.equal(terminalEvents, 1)
    assert.equal(trusted, true)
    assert.deepEqual(failed.sentTimeouts, [13_000])
    assert.deepEqual(failed.headers, [['Range', range]])
    assert.equal(f.evidence.get(first, 'video'), null)
    assert.ok(retry)
    assert.deepEqual(retry.sentTimeouts, [16_000])
    assert.deepEqual(retry.headers, [['Range', range]])
    assert.deepEqual(retry.sentAt, [started + (native ? 13_000 : 13_003)])
    assert.equal(retry.nativeSends, 1)
    assert.equal(new URL(retry.sentUrls[0]!).hostname, native ? alternative : first)
    clock.advance(100)
    retry.receiveHeaders(206, { 'content-range': 'bytes 65536-131071/262144' }, retry.url)
    clock.advance(50)
    retry.completeNative(65536)
    await f.finishWrite()
    await new Promise<void>((resolve) => setImmediate(resolve))
    const evidence = f.evidence.get(first, 'video')
    assert.equal(
      evidence?.samples.filter((s) => s.failureKind === 'timeout').length,
      native ? 1 : 0,
    )
    assert.equal(evidence.circuitUntil > clock.now(), native)
    assert.equal(f.settings.get().fixedHost, native ? null : first)
  })
}

test('V2227 an unreadable evidence record releases the failed request and the next can save', async (t) => {
  const f = await timeoutRetryFixture(t, false)
  const first = f.open(10)
  first.send()
  first.receiveHeaders(503, {}, first.url)
  first.completeNative(0)
  const read = f.storage.readResult.bind(f.storage)
  let refused = 0
  f.storage.readResult = function <T>(key: string, fallback: T) {
    if (key !== EVIDENCE_KEY) return read(key, fallback)
    refused++
    return { ok: false as const }
  }
  try {
    await f.finishWrite()
    await new Promise<void>((resolve) => setImmediate(resolve))
    assert.ok(refused > 0)
    assert.equal(f.evidence.get(f.first, 'video'), null)
    assert.equal(first.nativeSends, 1)
  } finally {
    f.storage.readResult = read
  }
  const next = f.open(10)
  next.send()
  assert.equal(new URL(next.sentUrls[0]!).hostname, f.first)
  next.receiveHeaders(503, {}, next.url)
  next.completeNative(0)
  await f.finishWrite()
  assert.equal(
    f.evidence.get(f.first, 'video')?.samples.filter((s) => s.failureKind === 'http-5xx').length,
    1,
  )
})

for (const terminal of ['synthetic timeout', 'redirected native timeout'] as const) {
  test(`pending XHR timeout keeps the ordinary route on a ${terminal}`, async (t) => {
    const f = await timeoutRetryFixture(t, false)
    const failed = f.open(13_000)
    failed.send()
    const retry = f.open(16_000)
    failed.addEventListener('timeout', () => retry.send(), { once: true })
    if (terminal === 'synthetic timeout') {
      failed.dispatchEvent(new Event('timeout'))
    } else {
      const redirected = new URL(failed.url)
      redirected.hostname = f.alternative
      failed.responseURL = redirected.href
      failed.receiveHeaders()
      f.clock.advance(13_000)
      assert.equal(failed.responseURL, '')
    }
    assert.equal(retry.nativeSends, 1)
    assert.equal(new URL(retry.sentUrls[0]!).hostname, f.first)
    assert.deepEqual(retry.sentTimeouts, [16_000])
    assert.equal(f.evidence.get(f.first, 'video'), null)
  })
}

async function mediaRangeFixture(
  t: TestContext,
  kind: 'audio' | 'video',
  fetchResponse?: (url: string) => Promise<Response>,
  first = 'upos-hz-mirrorakam.akamaized.net',
) {
  const alternative = 'upos-hz-mirrorakamb.akamaized.net',
    id = kind === 'audio' ? 30280 : 30080,
    source = `https://${first}/upgcxcode/11/22/1000/1000-1-${id}.m4s?test=synthetic`,
    backup = source.replace(first, alternative)
  const f = await fixture(
    t,
    {
      native: true,
      sourceUrl: kind === 'video' ? source : originalUrl,
      alternative,
      storage: new SharedEvidenceStorage(),
    },
    false,
    fetchResponse,
  )
  await f.settings.update({
    catalogOverrides: Object.fromEntries(TRUSTED_CATALOG.map((host) => [host, false])),
  })
  const body = {
    code: 0,
    data: {
      dash: {
        video:
          kind === 'audio'
            ? payload().data.dash.video
            : [{ ...payload(source).data.dash.video[0]!, backup_url: [backup] }],
        audio:
          kind === 'audio'
            ? [{ id, bandwidth: 128000, base_url: source, backup_url: [backup] }]
            : [],
      },
    },
  }
  assert.equal(f.playurl.transform(body, 'trusted-api').accepted, true)
  const context = f.vault.match(source).context
  assert.ok(context)
  assert.ok(
    f.vault
      .candidates(context.representation, new Set())
      .native.some((row) => row.host === alternative),
  )
  const open = (xhr: InstanceType<typeof f.NativeXhr>, range: string) => {
    xhr.open('GET', source)
    xhr.timeout = 16000
    xhr.setRequestHeader('Range', range)
  }
  return { ...f, first, alternative, source, open }
}

const audioRangeFixture = (t: TestContext, first?: string) =>
  mediaRangeFixture(t, 'audio', undefined, first)

for (const scenario of [
  'mixed',
  'open-ended',
  'suffix',
  'whole',
  'if-range',
  'redirect',
] as const) {
  test(`V233 Range ${scenario} request or response never changes XHR or Fetch preference`, async (t) => {
    const f = await mediaRangeFixture(t, 'audio', async (url) => {
      const result = new Response(null, { status: 200, headers: { 'content-length': '131072' } })
      Object.defineProperties(result, {
        url: { value: url },
        redirected: { value: scenario === 'redirect' },
      })
      return result
    })
    const headers = new Headers()
    if (scenario !== 'whole')
      headers.set(
        'Range',
        scenario === 'mixed'
          ? 'bytes=1-2,4-5'
          : scenario === 'open-ended'
            ? 'bytes=1-'
            : scenario === 'suffix'
              ? 'bytes=-50'
              : 'bytes=1-4',
      )
    if (scenario === 'if-range') headers.set('If-Range', '"revision"')
    const xhr = new f.NativeXhr()
    xhr.open('GET', f.source)
    headers.forEach((value, name) => xhr.setRequestHeader(name, value))
    xhr.send()
    xhr.receiveHeaders(
      200,
      { 'content-length': '131072' },
      scenario === 'redirect' ? xhr.url + '&redirect' : xhr.url,
    )
    const result = await f.fakeWindow.fetch(f.source, { headers })
    assert.equal(result.status, 200)
    const retry = new f.NativeXhr()
    f.open(retry, 'bytes=8192-16383')
    retry.send()
    assert.equal(new URL(f.fetchCalls[0]!).hostname, f.first)
    assert.equal(new URL(retry.url).hostname, f.first)
  })
}

for (const row of [
  {
    status: 206,
    name: 'exact',
    start: 0,
    end: 65535,
    length: 65536,
    actual: 'bytes 0-65535/100000',
  },
  {
    status: 206,
    name: 'legal tail',
    start: 100,
    end: 65540,
    length: 65400,
    actual: 'bytes 100-65499/65500',
  },
  {
    status: 206,
    name: 'subrange',
    start: 100,
    end: 1000,
    length: 50,
    actual: 'bytes 200-249/65500',
  },
  { status: 206, name: 'missing range', start: 100, end: 200, length: 101, actual: null },
  {
    status: 206,
    name: 'contradictory total',
    start: 0,
    end: 200,
    length: 201,
    actual: 'bytes 100-300/200',
  },
  { status: 200, name: 'small file', start: 0, end: 65536, length: 65536, actual: null },
  { status: 200, name: 'unverified segment', start: 100, end: 65635, length: 65536, actual: null },
  { status: 200, name: 'byte count alone', start: 1, end: 20, length: null, actual: null },
] as const) {
  test(`V233 Range ${row.status} ${row.name} keeps the legal source`, async (t) => {
    const f = await mediaRangeFixture(t, 'video')
    const xhr = new f.NativeXhr()
    f.open(xhr, `bytes=${row.start}-${row.end}`)
    xhr.send()
    f.clock!.advance(50)
    xhr.receiveHeaders(
      row.status,
      {
        ...(row.length !== null && { 'content-length': String(row.length) }),
        ...(row.actual && { 'content-range': row.actual }),
      },
      xhr.url,
    )
    f.clock!.advance(50)
    xhr.completeNative(row.length ?? 131072)
    await new Promise<void>((resolve) => setImmediate(resolve))
    const retry = new f.NativeXhr()
    f.open(retry, 'bytes=0-65535')
    retry.send()
    assert.equal(new URL(retry.url).hostname, f.first)
    if (row.status === 200 && row.start > 0) assert.equal(f.evidence.get(f.first, 'video'), null)
    if (row.name === 'exact' || row.name === 'small file')
      assert.equal(f.evidence.get(f.first, 'video')?.samples[0]?.outcome, 'success')
  })
}

for (const transport of ['XHR', 'Fetch']) {
  test(`V233 Range truncated small 200 on ${transport} earns neither successful health nor avoidance`, async (t) => {
    const headers = { 'content-length': '4096' }
    const f = await mediaRangeFixture(t, 'video', async (url) => {
      const result = new Response(new Uint8Array(1024), { status: 200, headers })
      Object.defineProperty(result, 'url', { value: url })
      return result
    })
    if (transport === 'Fetch') {
      const response = await f.fakeWindow.fetch(f.source, { headers: { Range: 'bytes=0-65535' } })
      assert.equal((await response.arrayBuffer()).byteLength, 1024)
    } else {
      const xhr = new f.NativeXhr()
      f.open(xhr, 'bytes=0-65535')
      xhr.send()
      xhr.receiveHeaders(200, headers, xhr.url)
      xhr.completeNative(1024)
    }
    await new Promise<void>((resolve) => setImmediate(resolve))
    assert.deepEqual(f.routes.snapshot().mediaRanges ?? [], [])
    assert.equal(f.evidence.get(f.first, 'video'), null)
  })
}

for (const [transport, received] of [
  ['Fetch', null],
  ['Fetch', 9],
  ['Fetch', 10],
  ['XHR', 9],
  ['XHR', 10],
  ['XHR', 11],
] as const) {
  test(`V233 Range ${transport} receiving ${received ?? 'no body'} of 10 bytes requires exact delivery for delayed audio retry`, async (t) => {
    const headers = { 'content-length': '10', 'content-range': 'bytes 0-9/4000' }
    const f = await mediaRangeFixture(t, 'audio', async (url) => {
      const result = new Response(received === null ? null : new Uint8Array(received), {
        status: 206,
        headers,
      })
      Object.defineProperty(result, 'url', { value: url })
      return result
    })
    const note = f.routes.noteMediaRange.bind(f.routes)
    let confirmed = 0
    f.routes.noteMediaRange = (request, range, verdict) => {
      if (verdict === 'complete') confirmed++
      note(request, range, verdict)
    }
    if (transport === 'Fetch') {
      const response = await f.fakeWindow.fetch(f.source, { headers: { Range: 'bytes=0-9' } })
      assert.equal((await response.arrayBuffer()).byteLength, received ?? 0)
    } else {
      const xhr = new f.NativeXhr()
      f.open(xhr, 'bytes=0-9')
      xhr.send()
      xhr.receiveHeaders(206, headers, xhr.url)
      assert.equal(confirmed, 0)
      xhr.completeNative(received)
    }
    assert.equal(confirmed, received === 10 ? 1 : 0)
    const failed = new f.NativeXhr()
    f.open(failed, 'bytes=10-19')
    failed.send()
    failed.receiveHeaders(200, { 'content-length': '4000' }, failed.url)
    f.clock!.advance(6000)
    const retry = new f.NativeXhr()
    f.open(retry, 'bytes=10-19')
    retry.send()
    assert.equal(new URL(retry.url).hostname, received === 10 ? f.first : f.alternative)
  })
}

test('V233 Range Fetch rechecks unverified headers at completion before another XHR', async (t) => {
  const headers = new Headers()
  const f = await mediaRangeFixture(t, 'video', async (url) => {
    const response = new Response(new Uint8Array(131072), { status: 200 })
    Object.defineProperties(response, { url: { value: url }, headers: { value: headers } })
    return response
  })
  const response = await f.fakeWindow.fetch(f.source, { headers: { Range: 'bytes=200-44491' } })
  headers.set('content-length', '131072')
  assert.equal((await response.arrayBuffer()).byteLength, 131072)
  const retry = new f.NativeXhr()
  f.open(retry, 'bytes=44500-90000')
  retry.send()
  assert.equal(new URL(retry.url).hostname, f.alternative)
  await new Promise<void>((resolve) => setImmediate(resolve))
  assert.equal(f.evidence.get(f.first, 'video'), null)
})

test('V233 Range trusted load precedes synchronous reuse and leaves the new request intact', async (t) => {
  const f = await mediaRangeFixture(t, 'video')
  const xhr = new f.NativeXhr()
  xhr.addEventListener(
    'load',
    () => {
      f.open(xhr, 'bytes=45492-90493')
      xhr.send()
    },
    { capture: true, once: true },
  )
  f.open(xhr, 'bytes=1000-45491')
  xhr.send()
  xhr.receiveHeaders(200, {}, xhr.url)
  xhr.responseHeaders['content-length'] = '14937487'
  xhr.completeNative(14937487)
  assert.deepEqual(
    xhr.sentUrls.map((url) => new URL(url).hostname),
    [f.first, f.alternative],
  )
  assert.equal(xhr.readyState, 1)
  assert.equal(xhr.sendInvoked, true)
  assert.deepEqual(xhr.headers, [['Range', 'bytes=45492-90493']])
  xhr.receiveHeaders(
    206,
    { 'content-length': '45002', 'content-range': 'bytes 45492-90493/14937487' },
    xhr.url,
  )
  xhr.completeNative(45002)
  await new Promise<void>((resolve) => setImmediate(resolve))
  assert.equal(f.evidence.get(f.alternative, 'video')?.samples.length, 1)
})

test('V233 Range synthetic load cannot consume a video owner before the trusted terminal', async (t) => {
  const f = await mediaRangeFixture(t, 'video')
  const xhr = new f.NativeXhr()
  f.open(xhr, 'bytes=0-399999')
  xhr.timeout = 19000
  xhr.send()
  const observe = f.routes.observe.bind(f.routes)
  let observed = 0
  f.routes.observe = async (observation) => {
    observed++
    await observe(observation)
  }
  xhr.receiveHeaders(200, {}, xhr.url)
  xhr.responseHeaders['content-length'] = '14937487'
  const forged = new ProgressEvent('progress')
  Object.defineProperty(forged, 'loaded', { value: 14937487 })
  xhr.dispatchEvent(forged)
  xhr.dispatchEvent(new Event('readystatechange'))
  xhr.dispatchEvent(new Event('load'))
  xhr.dispatchEvent(new Event('timeout'))
  await new Promise<void>((resolve) => setImmediate(resolve))
  assert.equal(observed, 0)
  assert.equal(f.evidence.get(f.first, 'video'), null)
  assert.deepEqual(f.routes.snapshot().circuits, [])
  assert.deepEqual(f.routes.snapshot().mediaRanges ?? [], [])
  assert.equal(f.routes.networkProtected('video'), false)
  xhr.completeNative(14937487)
  await new Promise<void>((resolve) => setImmediate(resolve))
  assert.equal(observed, 1)
  assert.equal(f.evidence.get(f.first, 'video'), null)
  assert.equal(f.routes.snapshot().mediaRanges?.[0]?.issue, 'oversized')
  assert.equal(xhr.timeout, 19000)
  assert.equal(xhr.nativeSends, 1)
  const retry = new f.NativeXhr()
  f.open(retry, 'bytes=0-399999')
  retry.send()
  assert.equal(new URL(retry.url).hostname, f.alternative)
})

for (const scenario of [
  'synthetic progress',
  'shadowed headers',
  'shadowed status',
  'shadowed final URL',
  'valid payload',
] as const) {
  test(`V233 Range trusted XHR completion measures only native facts with ${scenario}`, async (t) => {
    const f = await mediaRangeFixture(t, 'video')
    const xhr = new f.NativeXhr()
    f.open(xhr, 'bytes=0-399999')
    xhr.send()
    f.clock!.advance(50)
    xhr.receiveHeaders(
      206,
      scenario === 'shadowed headers' ? { 'content-length': '400000' } : {},
      xhr.url,
    )
    if (scenario === 'synthetic progress') {
      const event = new ProgressEvent('progress')
      Object.defineProperty(event, 'loaded', { value: 400000 })
      xhr.dispatchEvent(event)
    }
    if (scenario === 'shadowed headers')
      Object.defineProperty(xhr, 'getResponseHeader', { value: () => null })
    if (scenario === 'shadowed status') Object.defineProperty(xhr, 'status', { value: 503 })
    if (scenario === 'shadowed final URL')
      Object.defineProperty(xhr, 'responseURL', { value: f.source.replace(f.first, f.alternative) })
    f.clock!.advance(250)
    xhr.completeNative(scenario === 'synthetic progress' ? 1024 : 100000)
    await new Promise<void>((resolve) => setImmediate(resolve))
    const speeds =
      f.evidence.get(f.first, 'video')?.samples.filter((s) => s.throughputMbps !== null) ?? []
    assert.equal(
      speeds.length,
      scenario === 'synthetic progress' || scenario === 'shadowed headers' ? 0 : 1,
    )
    assert.equal(f.evidence.get(f.alternative, 'video'), null)
    assert.deepEqual(f.routes.snapshot().mediaRanges ?? [], [])
  })
}

test('V233 Range XHR learning reads the original loaded count despite an earlier listener', async (t) => {
  const f = await mediaRangeFixture(t, 'video')
  const xhr = new f.NativeXhr()
  xhr.addEventListener('progress', (event) => {
    Object.defineProperty(event, 'loaded', { value: 400000 })
  })
  f.open(xhr, 'bytes=0-399999')
  xhr.send()
  f.clock!.advance(50)
  xhr.receiveHeaders(206, {}, xhr.url)
  f.clock!.advance(250)
  xhr.completeNative(1024)
  await new Promise<void>((resolve) => setImmediate(resolve))
  const samples = f.evidence.get(f.first, 'video')?.samples ?? []
  assert.equal(samples.length, 1)
  assert.equal(samples[0]?.throughputMbps, null)
})

test('V233 Range internal XHR listeners stay private across instance method changes', async (t) => {
  const f = await mediaRangeFixture(t, 'video')
  const xhr = new f.NativeXhr()
  f.open(xhr, 'bytes=0-399999')
  const exposed: string[] = []
  for (const key of ['addEventListener', 'removeEventListener'] as const) {
    const original = xhr[key]
    Object.defineProperty(xhr, key, {
      value: function (...args: unknown[]) {
        exposed.push(String(args[0]))
        return Reflect.apply(original, xhr, args)
      },
    })
  }
  xhr.send()
  f.clock!.advance(50)
  xhr.receiveHeaders(206, {}, xhr.url)
  f.clock!.advance(250)
  xhr.completeNative(100000)
  await new Promise<void>((resolve) => setImmediate(resolve))
  assert.deepEqual(exposed, [])
  assert.ok(f.evidence.get(f.first, 'video')?.samples[0]?.throughputMbps)
})

test('V233 Range late native abort after DONE reuse cannot settle the next XHR', async (t) => {
  const f = await mediaRangeFixture(t, 'video')
  const xhr = new f.NativeXhr()
  f.open(xhr, 'bytes=0-399999')
  xhr.send()
  xhr.addEventListener(
    'readystatechange',
    () => {
      if (xhr.readyState !== 4) return
      f.open(xhr, 'bytes=400000-799999')
      xhr.send()
    },
    { once: true },
  )
  xhr.abort()
  assert.equal(xhr.nativeSends, 2)
  xhr.receiveHeaders(200, { 'content-length': '14937487' }, xhr.url)
  assert.equal(f.routes.snapshot().mediaRanges?.[0]?.issue, 'oversized')
})

test('V233 Range repeated XHR events and completion do not extend the first recorded deadline', async (t) => {
  const f = await audioRangeFixture(t)
  const xhr = new f.NativeXhr()
  f.open(xhr, 'bytes=1000-45491')
  xhr.send()
  const headers = { 'content-length': '14937487' }
  xhr.receiveHeaders(200, headers, xhr.url)
  const before = f.routes.snapshot().mediaRanges?.[0]
  assert.ok(before)
  f.clock!.advance(6000)
  xhr.receiveHeaders(200, headers, xhr.url)
  xhr.completeNative(14937487)
  const after = f.routes.snapshot().mediaRanges?.[0]
  assert.equal(after?.remainingSeconds, before.remainingSeconds - 6)
})

test('V233 Range fixed video reports oversize without successful credit or another host', async (t) => {
  const f = await mediaRangeFixture(t, 'video')
  const fixedHost = TRUSTED_CATALOG[0]
  await f.settings.update({ fixedHost, catalogOverrides: {} })
  f.routes.invalidateForUserSetting()
  const xhr = new f.NativeXhr()
  f.open(xhr, 'bytes=1000-45491')
  xhr.send()
  xhr.receiveHeaders(200, { 'content-length': '14937487' }, xhr.url)
  xhr.completeNative(14937487)
  const retry = new f.NativeXhr()
  f.open(retry, 'bytes=45492-90493')
  retry.send()
  assert.equal(new URL(xhr.url).hostname, fixedHost)
  assert.equal(new URL(retry.url).hostname, fixedHost)
  assert.equal(f.routes.snapshot().mediaRanges?.[0]?.action, 'fixed')
  await new Promise<void>((resolve) => setImmediate(resolve))
  assert.equal(f.evidence.get(fixedHost, 'video'), null)
})

test('V233 Range stale Fetch terminal cannot register after a content change', async (t) => {
  const headers = new Headers()
  const f = await mediaRangeFixture(t, 'video', async (url) => {
    const response = new Response(new Uint8Array(131072), { status: 200 })
    Object.defineProperties(response, { url: { value: url }, headers: { value: headers } })
    return response
  })
  const response = await f.fakeWindow.fetch(f.source, { headers: { Range: 'bytes=200-44491' } })
  f.advanceGeneration()
  headers.set('content-length', '131072')
  assert.equal((await response.arrayBuffer()).byteLength, 131072)
  assert.deepEqual(f.routes.snapshot().mediaRanges ?? [], [])
  assert.equal(f.evidence.get(f.first, 'video'), null)
})

test('V233 Range confirmed 206 offset on Fetch reroutes an XHR before body and preserves cancellation', async (t) => {
  const cancellations: unknown[] = []
  const f = await mediaRangeFixture(t, 'audio', async (url) => {
    const response = new Response(
      new ReadableStream({
        cancel(reason) {
          cancellations.push(reason)
        },
      }),
      {
        status: 206,
        headers: { 'content-range': 'bytes 101-44500/100000', 'content-length': '44400' },
      },
    )
    Object.defineProperty(response, 'url', { value: url })
    return response
  })
  const response = await f.fakeWindow.fetch(f.source, { headers: { Range: 'bytes=100-44499' } })
  const retry = new f.NativeXhr()
  f.open(retry, 'bytes=44500-90000')
  retry.send()
  assert.equal(new URL(retry.url).hostname, f.alternative)
  assert.equal(response.status, 206)
  assert.equal(response.bodyUsed, false)
  const reason = { source: 'website' }
  await response.body!.cancel(reason)
  assert.equal(cancellations.length, 1)
  assert.equal(cancellations[0], reason)
})

for (const kind of ['audio', 'video'] as const) {
  test(`V233 Range ${kind} XHR records an oversized 200 first readable at load`, async (t) => {
    const f = await mediaRangeFixture(t, kind)
    const xhr = new f.NativeXhr(),
      retry = new f.NativeXhr()
    f.open(xhr, 'bytes=1000-45491')
    f.open(retry, 'bytes=45492-90493')
    xhr.send()
    assert.equal(new URL(xhr.url).hostname, f.first)
    xhr.receiveHeaders(200, {}, xhr.url)
    xhr.responseHeaders['content-length'] = '14937487'
    xhr.completeNative(14937487)
    retry.send()
    assert.equal(new URL(retry.url).hostname, f.alternative)
    assert.equal(xhr.nativeSends, 1)
    assert.deepEqual(retry.sentTimeouts, [16000])
    await new Promise<void>((resolve) => setImmediate(resolve))
    assert.equal(f.evidence.get(f.first, kind), null)
  })

  test(`V233 Range ${kind} XHR avoids a confirmed out-of-range 206 before the body`, async (t) => {
    const f = await mediaRangeFixture(t, kind)
    const xhr = new f.NativeXhr(),
      retry = new f.NativeXhr()
    f.open(xhr, 'bytes=1000-80999')
    xhr.send()
    xhr.receiveHeaders(
      206,
      { 'content-length': '80000', 'content-range': 'bytes 1001-81000/1000000' },
      xhr.url,
    )
    f.open(retry, 'bytes=81000-160999')
    retry.send()
    assert.equal(new URL(retry.url).hostname, f.alternative)
    assert.equal(xhr.readyState, 2)
    xhr.completeNative(80000)
    await new Promise<void>((resolve) => setImmediate(resolve))
    assert.equal(f.evidence.get(f.first, kind), null)
  })

  test(`V233 Range ${kind} Fetch avoids oversized 200 before body consumption and preserves the response`, async (t) => {
    const f = await mediaRangeFixture(t, kind, async (url) => {
      const response = new Response(new Uint8Array(131072), {
        status: 200,
        headers: { 'content-length': '131072' },
      })
      Object.defineProperty(response, 'url', { value: url })
      return response
    })
    const response = await f.fakeWindow.fetch(
      new Request(f.source, { headers: { Range: 'bytes=0-44491' } }),
    )
    assert.equal(response.status, 200)
    assert.equal(response.bodyUsed, false)
    assert.equal(new URL(f.fetchCalls[0]!).hostname, f.first)
    const retry = await f.fakeWindow.fetch(f.source, { headers: { Range: 'bytes=44492-89493' } })
    assert.equal(new URL(f.fetchCalls[1]!).hostname, f.alternative)
    assert.equal((await response.arrayBuffer()).byteLength, 131072)
    await retry.body!.cancel('website')
    await new Promise<void>((resolve) => setImmediate(resolve))
    assert.equal(f.evidence.get(f.first, kind), null)
  })
}

for (const terminal of ['network', 'timeout']) {
  test(`V231 fixed audio ${terminal} waits for real progress before restoring the connection`, async (t) => {
    const f = await audioRangeFixture(t)
    const fixedHost = TRUSTED_CATALOG[0]
    await f.settings.update({ fixedHost, catalogOverrides: {} })
    f.routes.invalidateForUserSetting()
    const dispatch = () => {
      const xhr = new f.NativeXhr()
      f.open(xhr, 'bytes=0-16383')
      xhr.send()
      assert.equal(new URL(xhr.sentUrls[0]!).hostname, fixedHost)
      return xhr
    }
    const failed = dispatch()
    if (terminal === 'network') failed.failNative()
    else f.clock!.advance(16_000)
    assert.equal(f.routes.networkProtected('audio'), true)
    assert.equal(f.routes.networkProtected('video'), false)
    for (const synthetic of [true, false]) {
      const retry = dispatch()
      f.clock!.advance(10)
      retry.receiveHeaders(206, { 'content-range': 'bytes 0-16383/131072' }, retry.url)
      f.clock!.advance(50)
      if (synthetic) {
        const forged = new ProgressEvent('progress')
        Object.defineProperty(forged, 'loaded', { value: 16384 })
        retry.dispatchEvent(forged)
      }
      retry.completeNative(synthetic ? 0 : 16384)
      await new Promise<void>((resolve) => setImmediate(resolve))
      assert.equal(f.routes.networkProtected('audio'), synthetic)
      assert.equal(
        f.evidence.get(fixedHost, 'audio')?.samples.some((s) => s.throughputMbps !== null) ?? false,
        false,
      )
    }
  })
}

test('V2228 audio Range: trusted headers reroute a website retry before the original body', async (t) => {
  const f = await audioRangeFixture(t)
  const first = new f.NativeXhr(),
    retry = new f.NativeXhr(),
    range = 'bytes=500000-545436'
  first.addEventListener(
    'readystatechange',
    (event) => {
      if (!event.isTrusted || first.readyState !== 2) return
      f.open(retry, range)
      retry.send()
    },
    { capture: true },
  )
  f.open(first, range)
  first.send()
  assert.equal(new URL(first.sentUrls[0]!).hostname, f.first)
  assert.equal(f.routes.latestRequested('audio')?.attributionStatus, 'matched')
  first.receiveHeaders(200, { 'content-length': '13449406' }, first.url)
  assert.equal(first.readyState, 2)
  assert.equal(first.nativeSends, 1)
  assert.equal(retry.nativeSends, 1)
  assert.equal(new URL(retry.sentUrls[0]!).hostname, f.alternative)
  assert.deepEqual(retry.headers, [['Range', range]])
  assert.deepEqual(retry.sentTimeouts, [16000])
})

test('V2228 audio Range: the oversized response indicator exposes no endpoint address', async (t) => {
  const f = await audioRangeFixture(t, '[2001:db8::7]'),
    xhr = new f.NativeXhr()
  f.open(xhr, 'bytes=500000-545436')
  xhr.send()
  assert.equal(new URL(xhr.sentUrls[0]!).hostname, f.first)
  xhr.receiveHeaders(200, { 'content-length': '13449406' }, xhr.url)
  assert.equal('lastOversizedAudioHost' in f.transport.snapshot(), false)
  const ranges = f.routes.snapshot().mediaRanges
  assert.ok(ranges)
  assert.equal(ranges.length, 1)
  assert.equal(ranges[0]?.issue, 'oversized')
  assert.equal(ranges[0]?.kind, 'audio')
  assert.deepEqual(Object.keys(ranges[0]!).sort(), ['action', 'issue', 'kind', 'remainingSeconds'])
  assert.doesNotMatch(JSON.stringify(ranges), /2001:db8|https?:|13449406|500000|545436/)
})

for (const row of [
  { status: 200, end: 545436, bytes: 13449406, contentRange: null },
  { status: 206, end: 579999, bytes: 80000, contentRange: 'bytes 500001-580000/13449406' },
]) {
  test(`V2228 audio Range: incompatible ${row.status} does not write successful health evidence`, async (t) => {
    const f = await audioRangeFixture(t),
      xhr = new f.NativeXhr()
    f.open(xhr, `bytes=500000-${row.end}`)
    xhr.send()
    assert.equal(new URL(xhr.sentUrls[0]!).hostname, f.first)
    assert.equal(f.routes.latestRequested('audio')?.attributionStatus, 'matched')
    f.clock!.advance(100)
    xhr.receiveHeaders(
      row.status,
      {
        'content-length': String(row.bytes),
        ...(row.contentRange ? { 'content-range': row.contentRange } : {}),
      },
      xhr.url,
    )
    f.clock!.advance(4350)
    xhr.completeNative(row.bytes)
    await new Promise<void>((resolve) => setImmediate(resolve))
    assert.equal(f.evidence.get(f.first, 'audio')?.samples.length ?? 0, 0)
    assert.equal(xhr.status, row.status)
  })
}

function startupProbe() {
  const pending: {
    host: string
    limit: number
    signal: AbortSignal
    complete: (result: RangeProbeResult) => void
    fail: (reason: unknown) => void
  }[] = []
  const probe: RangeProbePort = {
    async read({ host, limit, signal }) {
      assert.ok(host)
      const d = deferred<RangeProbeResult>()
      const abort = () =>
        d.resolve({
          bytes: 0,
          elapsedMs: 1,
          ttfbMs: null,
          status: null,
          directRange: false,
          reason: 'cancelled',
        })
      signal.addEventListener('abort', abort, { once: true })
      pending.push({ host, limit, signal, complete: d.resolve, fail: d.reject })
      try {
        return await d.promise
      } finally {
        signal.removeEventListener('abort', abort)
      }
    },
  }
  const complete = () =>
    pending.forEach((p, i) =>
      p.complete({
        bytes: 262144,
        elapsedMs: i === pending.length - 1 ? 100 : 2000,
        ttfbMs: 10,
        status: 206,
        directRange: true,
        reason: 'measured',
      }),
    )
  return { probe, pending, complete }
}

for (const transport of ['Fetch', 'XHR'] as const)
  test(`startup ${transport} dispatches a live seek immediately and reserves one later gate`, async (t) => {
    let seeking = false
    const probes = startupProbe()
    const f = await fixture(t, true, false, undefined, undefined, probes.probe, () => seeking)
    f.scope.defer(probes.complete)
    const measurement = f.measurement
    assert.ok(measurement instanceof MeasurementController)
    const sampled = {
      generationActive: true,
      representation: f.vault.contextForUrl(originalUrl)!.representation,
      demand: { kind: 'video', requiredMbps: 2, highDemand: false },
      stableProgressTicks: 0,
      stableProgressMs: 0,
      progressObservation: 'insufficient',
      playableBufferSec: 0,
      visible: true,
      seeking: false,
      recovering: false,
      disabled: false,
    } as const
    measurement.tick(sampled)
    const xhr = new f.NativeXhr()
    const send = () => {
      if (transport === 'Fetch') return f.fakeWindow.fetch(originalUrl)
      xhr.open('GET', originalUrl)
      xhr.timeout = 13_000
      xhr.send()
    }
    const nativeSends = () => (transport === 'Fetch' ? f.fetchCalls.length : xhr.nativeSends)
    const cursor = () => f.storage.get(MEASUREMENT_META_KEY, { catalogCursor: 0 }).catalogCursor

    seeking = true
    const first = send()
    const firstSends = nativeSends()
    const firstProbes = probes.pending.length
    probes.complete()
    await first
    assert.equal(firstSends, 1, 'the seek request enters native transport before any probe settles')
    assert.equal(firstProbes, 0)
    assert.equal(cursor(), 0)
    if (transport === 'XHR') xhr.complete()

    measurement.tick({ ...sampled, seeking: true })
    seeking = false
    const second = send()
    assert.equal(nativeSends(), 1)
    assert.equal(measurement.snapshot().startup?.state, 'running')
    assert.equal(probes.pending.length, 3)
    assert.equal(cursor(), 1)
    const gate = measurement.prepareStartup(originalUrl)
    probes.complete()
    await Promise.all([second, gate])
    assert.equal(nativeSends(), 2)
    assert.equal(measurement.snapshot().startup?.state, 'complete')
    if (transport === 'XHR') xhr.complete()

    await send()
    assert.equal(nativeSends(), 3)
    assert.equal(probes.pending.length, 3)
    assert.equal(cursor(), 1)
    assert.equal(f.clock!.pendingCount, 0)
    if (transport === 'XHR') {
      assert.deepEqual(xhr.sentTimeouts, [13_000, 13_000, 13_000])
      xhr.complete()
    }
  })

for (const native of [false, true]) {
  test(`V228 startup: real XHR gate retains timeout boundaries native=${native}`, async (t) => {
    for (const timeout of [0, 1, 500, 2999, 3000, 5000, 6000, 10000, 19000]) {
      const probes = startupProbe(),
        f = await fixture(t, native, false, undefined, undefined, probes.probe)
      try {
        assert.ok(f.measurement instanceof MeasurementController)
        const xhr = new f.NativeXhr(),
          start = f.now(),
          timer = t.mock.method(f.clock!, 'timeout')
        xhr.open('GET', originalUrl)
        xhr.timeout = timeout
        xhr.send()
        assert.equal(xhr.nativeSends, 0)
        assert.ok(probes.pending.length > 0 && probes.pending.length <= 3)
        assert.equal(f.measurement.snapshot().startup?.state, 'running')
        assert.deepEqual(
          timer.mock.calls.map((call) => call.arguments[1]),
          [3000],
        )
        const count = probes.pending.length,
          done = f.measurement.prepareStartup(originalUrl)
        f.clock!.advance(500)
        assert.equal(xhr.nativeSends, 0, 'waiting does not run the native timeout')
        probes.complete()
        await done
        await Promise.resolve()
        assert.equal(f.measurement.snapshot().startup?.result, 'adequate')
        assert.equal(new URL(xhr.url).host, probes.pending.at(-1)!.host)
        assert.equal(f.routes.latestRequested('video')?.targetHost, new URL(xhr.url).host)
        assert.equal(xhr.nativeSends, 1)
        assert.deepEqual(xhr.sentTimeouts, [timeout])
        assert.deepEqual(xhr.sentAt, [start + 500])
        assert.equal(probes.pending.length, count)
        assert.ok(probes.pending.every((p) => p.limit <= 512 * 1024 && p.signal.aborted))
        assert.equal(f.clock!.pendingCount, 0)
        xhr.complete()
      } finally {
        await f.scope.dispose()
      }
    }
  })
}

for (const [before, after] of [
  [0, 5000],
  [5000, 0],
  [10000, 1],
  [1, 19000],
] as const) {
  test(`V228 startup: website timeout ${before}->${after} during wait survives reopen`, async (t) => {
    const probes = startupProbe(),
      f = await fixture(t, true, false, undefined, undefined, probes.probe)
    assert.ok(f.measurement instanceof MeasurementController)
    const xhr = new f.NativeXhr(),
      timer = t.mock.method(f.clock!, 'timeout')
    xhr.open('GET', originalUrl)
    xhr.timeout = before
    xhr.send()
    xhr.timeout = after
    assert.deepEqual(
      timer.mock.calls.map((call) => call.arguments[1]),
      [3000],
    )
    const done = f.measurement.prepareStartup(originalUrl)
    assert.equal(timer.mock.callCount(), 1)
    probes.complete()
    await done
    await Promise.resolve()
    assert.equal(xhr.nativeSends, 1)
    assert.deepEqual(xhr.sentTimeouts, [after])
    xhr.timeout = 7777
    assert.equal(xhr.timeout, 7777)
    xhr.complete()
  })
}

test('V228 startup: timeout changed inside native reopen is not overwritten by an earlier snapshot', async (t) => {
  const f = await fixture(t, true, true),
    xhr = new f.NativeXhr()
  xhr.open('GET', originalUrl)
  xhr.timeout = 5000
  xhr.send()
  f.routes.apply = (url) => ({
    ...f.routes.inspectOriginal(url),
    url: url.replace('upos-sz-mirrorali', 'upos-sz-mirroraliov'),
  })
  xhr.onOpen = () => {
    xhr.timeout = 19000
  }
  f.wait.resolve()
  await f.wait.promise
  await Promise.resolve()
  assert.equal(xhr.successfulOpens, 2)
  assert.deepEqual(xhr.sentTimeouts, [19000])
  assert.equal(xhr.timeout, 19000)
  xhr.complete()
})

test('V228 startup: finite XHR and Fetch share one deadline and one cancelled waiter cannot dispatch', async (t) => {
  const probes = startupProbe(),
    f = await fixture(t, true, false, undefined, undefined, probes.probe)
  assert.ok(f.measurement instanceof MeasurementController)
  const a = new f.NativeXhr(),
    b = new f.NativeXhr(),
    timer = t.mock.method(f.clock!, 'timeout'),
    events: string[] = []
  a.open('GET', originalUrl)
  a.timeout = 5000
  a.send()
  const used = probes.pending.length
  assert.deepEqual(
    timer.mock.calls.map((call) => call.arguments[1]),
    [3000],
  )
  const fetched = f.fakeWindow.fetch(originalUrl)
  f.clock!.advance(2000)
  b.open('GET', originalUrl)
  b.timeout = 10000
  b.send()
  for (const type of ['abort', 'timeout', 'error', 'loadend'])
    a.addEventListener(type, () => events.push(type))
  a.abort()
  assert.deepEqual(events, ['abort', 'loadend'])
  assert.equal(probes.pending.length, used)
  assert.equal(timer.mock.callCount(), 1)
  assert.ok(probes.pending.every((p) => !p.signal.aborted))
  const done = f.measurement.prepareStartup(originalUrl)
  probes.complete()
  await done
  await fetched
  await Promise.resolve()
  assert.equal(a.nativeSends, 0)
  assert.equal(b.nativeSends, 1)
  assert.equal(f.fetchCalls.length, 1)
  assert.deepEqual(b.sentTimeouts, [10000])
  b.complete()
  const c = new f.NativeXhr()
  c.open('GET', originalUrl)
  c.timeout = 1
  c.send()
  assert.equal(c.nativeSends, 1)
  assert.equal(probes.pending.length, used)
  assert.equal(f.clock!.pendingCount, 0)
  c.complete()
})

for (const native of [false, true]) {
  for (const action of [
    'replace',
    'failed-open',
    'disabled',
    'content',
    'generation',
    'forbidden',
    'send-error',
    'probe-error',
  ] as const) {
    test(`V228 startup: finite waiter preserves ${action} native=${native}`, async (t) => {
      const probes = startupProbe(),
        f = await fixture(t, native, false, undefined, undefined, probes.probe)
      assert.ok(f.measurement instanceof MeasurementController)
      const xhr = new f.NativeXhr(),
        events: string[] = []
      xhr.open('GET', originalUrl)
      xhr.timeout = 5000
      xhr.send()
      assert.equal(xhr.nativeSends, 0)
      for (const type of ['error', 'abort', 'timeout', 'loadend'])
        xhr.addEventListener(type, () => events.push(type))
      const done = f.measurement.prepareStartup(originalUrl)
      if (action === 'replace') {
        xhr.open('POST', ordinaryUrl)
        xhr.timeout = 1234
        xhr.send()
      } else if (action === 'failed-open')
        assert.throws(() => xhr.open('BAD METHOD', ordinaryUrl), { name: 'SyntaxError' })
      else if (action === 'disabled') await f.settings.update({ disabled: true })
      else if (action === 'content') {
        const next = payload()
        next.data.dash.video[0]!.base_url = originalUrl.replaceAll('1000', '2000')
        const prior = f.session.get().epoch
        assert.equal(f.playurl.transform(next, 'trusted-api').accepted, true)
        assert.notEqual(f.session.get().epoch, prior)
        f.measurement.reset()
      } else if (action === 'generation') {
        f.advanceGeneration()
        f.measurement.reset()
      } else if (action === 'forbidden') {
        const apply = f.routes.apply.bind(f.routes),
          inspect = f.routes.inspectOriginal.bind(f.routes)
        f.routes.apply = (...args) => {
          const value = apply(...args)
          return {
            ...value,
            url: null,
            decision: { ...value.decision, action: 'block', reason: 'black' },
          }
        }
        f.routes.inspectOriginal = (...args) => {
          const value = inspect(...args)
          return {
            ...value,
            url: null,
            decision: { ...value.decision, action: 'block', reason: 'black' },
          }
        }
      } else if (action === 'send-error')
        xhr.sendError = new DOMException('synthetic', 'InvalidStateError')
      if (action === 'probe-error')
        probes.pending.forEach((p) => p.fail(Error('synthetic probe error')))
      else probes.complete()
      await done
      await Promise.resolve()
      const blocked =
        action === 'forbidden' ||
        action === 'send-error' ||
        (!native && (action === 'content' || action === 'generation'))
      assert.equal(xhr.nativeSends, blocked ? 0 : 1)
      assert.deepEqual(events, blocked ? ['error', 'loadend'] : [])
      if (action === 'replace') {
        assert.equal(xhr.url, ordinaryUrl)
        assert.equal(xhr.timeout, 1234)
      } else assert.equal(xhr.timeout, 5000)
      if (action === 'disabled') assert.equal(xhr.url, originalUrl)
      const used = probes.pending.length
      f.clock!.advance(4000)
      await f.measurement.prepareStartup(originalUrl)
      assert.equal(probes.pending.length, used)
      assert.equal(f.clock!.pendingCount, 0)
      if (!blocked) xhr.complete()
    })
  }
}

for (const eligibility of [
  'fixed',
  'disabled',
  'non-get',
  'non-media',
  'sync',
  'playurl',
] as const) {
  test(`V228 startup: ${eligibility} retains its original non-gated behavior`, async (t) => {
    const probes = startupProbe(),
      f = await fixture(t, true, false, undefined, undefined, probes.probe)
    assert.ok(f.measurement instanceof MeasurementController)
    if (eligibility === 'fixed') await f.settings.update({ fixedHost: TRUSTED_CATALOG[0] })
    if (eligibility === 'disabled') await f.settings.update({ disabled: true })
    const xhr = new f.NativeXhr()
    xhr.open(
      eligibility === 'non-get' ? 'POST' : 'GET',
      eligibility === 'non-media' ? ordinaryUrl : eligibility === 'playurl' ? apiUrl : originalUrl,
      eligibility !== 'sync',
    )
    if (eligibility !== 'sync') xhr.timeout = 5000
    xhr.send()
    assert.equal(xhr.nativeSends, 1)
    assert.equal(probes.pending.length, 0)
    assert.equal(f.clock!.pendingCount, 0)
    xhr.complete()
  })
}

for (const hasVideo of [false, true]) {
  test(`V228 startup: finite audio respects trusted content hasVideo=${hasVideo}`, async (t) => {
    const probes = startupProbe(),
      f = await fixture(t, false, false, undefined, undefined, probes.probe)
    assert.ok(f.measurement instanceof MeasurementController)
    const audioUrl = originalUrl.replace('30080', '30280')
    const body = {
      code: 0,
      data: {
        dash: {
          video: hasVideo ? payload().data.dash.video : [],
          audio: [{ id: 30280, bandwidth: 128000, base_url: audioUrl, backup_url: [] }],
        },
      },
    }
    assert.equal(f.playurl.transform(body, 'trusted-api').accepted, true)
    const audio = new f.NativeXhr()
    audio.open('GET', audioUrl)
    audio.timeout = 5000
    audio.send()
    assert.equal(audio.nativeSends, hasVideo ? 1 : 0)
    assert.equal(probes.pending.length, hasVideo ? 0 : 3)
    let video: InstanceType<typeof f.NativeXhr> | null = null
    if (hasVideo) {
      video = new f.NativeXhr()
      video.open('GET', originalUrl)
      video.timeout = 10000
      video.send()
      assert.equal(video.nativeSends, 0)
    }
    const done = f.measurement.prepareStartup(hasVideo ? originalUrl : audioUrl)
    probes.complete()
    await done
    await Promise.resolve()
    assert.equal(audio.nativeSends, 1)
    assert.equal(video?.nativeSends ?? 1, 1)
    assert.equal(probes.pending.length, 3)
    if (!hasVideo) assert.equal(f.routes.latestRequested('video'), null)
    audio.complete()
    video?.complete()
  })
}

function captureContentContexts(f: Awaited<ReturnType<typeof fixture>>) {
  const seen: unknown[] = [],
    original = f.playurl.transform.bind(f.playurl)
  f.playurl.transform = (body, source, key, ...context: unknown[]) => {
    seen.push(context[0])
    return Reflect.apply(original, f.playurl, [body, source, key, ...context])
  }
  return seen
}

test('BR-03 Fetch captures the once-normalized request cid before awaiting its response', async (t) => {
  const pending = deferred<Response>(),
    f = await fixture(t, true, false, () => pending.promise)
  t.after(() => pending.resolve(new Response('{}')))
  const seen = captureContentContexts(f)
  let conversions = 0,
    cid = '0009007199254740993'
  const input = {
    toString: () => {
      conversions++
      return apiUrl.replace('1000', cid)
    },
  }
  const response = f.fakeWindow.fetch(input as unknown as string)
  cid = '42'
  pending.resolve(new Response(JSON.stringify(payload())))
  await (await response).text()
  assert.equal(conversions, 1)
  assert.deepEqual(seen, [{ contentId: '9007199254740993', generation: 1, requestSequence: 1 }])
  assert.ok(f.fetchCalls[0]!.endsWith('cid=0009007199254740993'))
})

for (const type of ['text', 'json'] as const) {
  test(`BR-03 XHR ${type} failed open keeps the original cid and repeated getters transform once`, async (t) => {
    const f = await fixture(t),
      seen = captureContentContexts(f),
      xhr = new f.NativeXhr()
    let conversions = 0
    xhr.open('GET', {
      toString: () => {
        conversions++
        return apiUrl
      },
    } as unknown as URL)
    xhr.responseType = type
    xhr.send()
    assert.throws(() => xhr.open('BAD METHOD', apiUrl.replace('1000', '2000')), {
      name: 'SyntaxError',
    })
    xhr.complete()
    void xhr.response
    void xhr.response
    if (type === 'text') void xhr.responseText
    assert.equal(conversions, 1)
    assert.deepEqual(seen, [{ contentId: '1000', generation: 1, requestSequence: 1 }])
    xhr.open('GET', apiUrl.replace('1000', '3000'))
    xhr.send()
    xhr.complete()
    void xhr.response
    assert.deepEqual(seen, [
      { contentId: '1000', generation: 1, requestSequence: 1 },
      { contentId: '3000', generation: 1, requestSequence: 2 },
    ])
  })
}

test('BR-03 XHR successful synchronous open reentry owns the new cid', async (t) => {
  const f = await fixture(t),
    seen = captureContentContexts(f),
    xhr = new f.NativeXhr()
  xhr.addEventListener(
    'readystatechange',
    () => {
      if (xhr.readyState === 1) {
        xhr.open('GET', apiUrl.replace('1000', '2000'))
        xhr.send()
      }
    },
    { once: true },
  )
  xhr.open('GET', apiUrl)
  xhr.complete()
  void xhr.responseText
  assert.equal(xhr.nativeSends, 1)
  assert.deepEqual(seen, [{ contentId: '2000', generation: 1, requestSequence: 1 }])
})

test('V226 L01: protocol-relative XHR retains its open-owned cid at actual dispatch', async (t) => {
  const f = await fixture(t),
    seen = captureContentContexts(f),
    xhr = new f.NativeXhr()
  xhr.open('GET', apiUrl.replace('https:', ''))
  xhr.send()
  xhr.complete()
  void xhr.responseText
  assert.deepEqual(seen, [{ contentId: '1000', generation: 1, requestSequence: 1 }])
})

test('BR-03 transport treats invalid request identities as missing in Fetch and XHR', async (t) => {
  for (const query of [
    'cid=0',
    'cid=000',
    'cid=',
    'cid=1&cid=1',
    'cid=%201',
    'cid=1+',
    'cid=-1',
    'cid=1.5',
    'cid=123456789012345678901',
    'bvid=123',
  ]) {
    const f = await fixture(t),
      seen = captureContentContexts(f),
      url = apiUrl.split('?')[0] + '?' + query
    try {
      await (await f.fakeWindow.fetch(url)).text()
      const xhr = new f.NativeXhr()
      xhr.open('GET', url)
      xhr.send()
      xhr.complete()
      void xhr.responseText
      assert.deepEqual(
        seen,
        [
          { contentId: null, generation: 1, requestSequence: 1 },
          { contentId: null, generation: 1, requestSequence: 2 },
        ],
        query,
      )
    } finally {
      await f.scope.dispose()
    }
  }
})

async function blockedFixture(t: TestContext, native = true) {
  const f = await fixture(t, native),
    xhr = new f.NativeXhr(),
    events: string[] = []
  await f.settings.setCatalogEnabled(new URL(blockedUrl).hostname, false)
  f.routes.invalidateForUserSetting()
  xhr.open('GET', blockedUrl)
  for (const name of ['readystatechange', 'error', 'abort', 'load', 'loadend'])
    xhr.addEventListener(name, () => events.push(name))
  return { ...f, xhr, events }
}

test('BR-02 control: native failed open preserves the original request', async (t) => {
  const f = await fixture(t),
    xhr = new f.NativeXhr()
  f.nativeOpen.call(xhr, 'GET', ordinaryUrl)
  assert.throws(() => f.nativeOpen.call(xhr, 'BAD METHOD', ordinaryUrl + '/new'), {
    name: 'SyntaxError',
  })
  xhr.send()
  xhr.complete()
  assert.equal(xhr.responseURL, ordinaryUrl)
  assert.equal(xhr.nativeSends, 1)
})

test('BR-02 control: local policy failure completes once without native send', async (t) => {
  const { xhr, events } = await blockedFixture(t)
  xhr.send()
  await Promise.resolve()
  assert.equal(xhr.readyState, 4)
  assert.equal(xhr.nativeSends, 0)
  assert.deepEqual(events, ['readystatechange', 'error', 'loadend'])
})

for (const kind of ['method', 'forbidden', 'url', 'sync'] as const) {
  test(`BR-02 contract: ${kind} open exception must not discard the pending failure`, async (t) => {
    const { xhr, events } = await blockedFixture(t)
    xhr.send()
    assert.throws(
      () => {
        if (kind === 'method') xhr.open('BAD METHOD', ordinaryUrl)
        else if (kind === 'forbidden') xhr.open('TRACE', ordinaryUrl)
        else if (kind === 'url') xhr.open('GET', 'http://[')
        else {
          xhr.timeout = 1
          xhr.open('GET', ordinaryUrl, false)
        }
      },
      {
        name:
          kind === 'sync'
            ? 'InvalidAccessError'
            : kind === 'forbidden'
              ? 'SecurityError'
              : 'SyntaxError',
      },
    )
    await Promise.resolve()
    assert.deepEqual(events, ['readystatechange', 'error', 'loadend'])
    assert.equal(xhr.readyState, 4)
    assert.equal(xhr.nativeSends, 0)
  })
}

test('BR-02 contract: failed open after virtual DONE preserves DONE', async (t) => {
  const { xhr } = await blockedFixture(t)
  xhr.send()
  await Promise.resolve()
  assert.throws(() => xhr.open('BAD METHOD', ordinaryUrl), { name: 'SyntaxError' })
  assert.equal(xhr.readyState, 4)
  assert.equal(xhr.response, '')
  assert.equal(xhr.responseText, '')
})

for (const type of ['readystatechange', 'error'] as const) {
  test(`BR-02 contract: failed open in ${type} does not suppress remaining terminal events`, async (t) => {
    const { xhr, events } = await blockedFixture(t)
    xhr.addEventListener(
      type,
      () => assert.throws(() => xhr.open('BAD METHOD', ordinaryUrl), { name: 'SyntaxError' }),
      { once: true },
    )
    xhr.send()
    await Promise.resolve()
    assert.deepEqual(events, ['readystatechange', 'error', 'loadend'])
  })
}

test('BR-02 contract: failed open cannot authorize a second send of the blocked original', async (t) => {
  const { xhr } = await blockedFixture(t)
  xhr.send()
  assert.throws(() => xhr.open('BAD METHOD', ordinaryUrl), { name: 'SyntaxError' })
  let thrown: unknown
  try {
    xhr.send()
  } catch (error) {
    thrown = error
  }
  assert.equal(xhr.nativeSends, 0)
  assert.ok(thrown instanceof DOMException && thrown.name === 'InvalidStateError')
  await Promise.resolve()
})

for (const abort of [false, true]) {
  test(`BR-02 failed open preserves startup waiter with abort=${abort}`, async (t) => {
    const f = await fixture(t, true, true),
      xhr = new f.NativeXhr(),
      events: string[] = []
    xhr.open('GET', originalUrl)
    xhr.send()
    for (const type of ['abort', 'loadend']) xhr.addEventListener(type, () => events.push(type))
    assert.throws(() => xhr.open('BAD METHOD', ordinaryUrl), { name: 'SyntaxError' })
    if (abort) {
      xhr.abort()
      xhr.abort()
    }
    f.wait.resolve()
    await f.wait.promise
    assert.equal(xhr.nativeSends, abort ? 0 : 1)
    assert.deepEqual(events, abort ? ['abort', 'loadend'] : [])
    if (!abort) {
      xhr.complete()
      assert.deepEqual(events, ['loadend'])
    }
  })
}

for (const state of ['opened', 'sent', 'done'] as const) {
  test(`BR-02 failed open preserves ${state} native request and its observation`, async (t) => {
    const f = await fixture(t),
      xhr = new f.NativeXhr()
    xhr.open('GET', originalUrl)
    if (state !== 'opened') xhr.send()
    if (state === 'done') xhr.complete()
    assert.throws(() => xhr.open('BAD METHOD', ordinaryUrl), { name: 'SyntaxError' })
    assert.equal(xhr.readyState, state === 'done' ? 4 : 1)
    if (state === 'opened') xhr.send()
    if (state !== 'done') xhr.complete()
    assert.equal(xhr.nativeSends, 1)
    assert.equal(f.transport.snapshot().responseObserved, 1)
    assert.throws(() => xhr.send(), { name: 'InvalidStateError' })
  })
}

for (const action of ['send', 'abort', 'reopen', 'failed-reopen'] as const) {
  test(`BR-02 successful open synchronous callback owns ${action}`, async (t) => {
    const f = await fixture(t, true, true),
      xhr = new f.NativeXhr()
    xhr.addEventListener(
      'readystatechange',
      () => {
        if (action === 'reopen') xhr.open('POST', ordinaryUrl)
        if (action === 'failed-reopen')
          assert.throws(() => xhr.open('BAD METHOD', ordinaryUrl), { name: 'SyntaxError' })
        xhr.send()
        if (action === 'abort') xhr.abort()
      },
      { once: true },
    )
    xhr.open('GET', originalUrl)
    f.wait.resolve()
    await f.wait.promise
    assert.equal(xhr.nativeSends, action === 'abort' ? 0 : 1)
    assert.equal(xhr.readyState, action === 'abort' ? 0 : 1)
    if (action === 'reopen') {
      assert.equal(xhr.url, ordinaryUrl)
      assert.equal(xhr.method, 'POST')
    }
  })
}

for (const argument of ['method', 'url', 'username', 'password'] as const) {
  test(`BR-02 throwing ${argument} conversion preserves the prior owner and exception`, async (t) => {
    const { xhr, events } = await blockedFixture(t),
      failure = new Error('synthetic conversion')
    const throwing = {
      toString() {
        throw failure
      },
    }
    xhr.send()
    const args: unknown[] = ['GET', ordinaryUrl, true, null, null]
    args[{ method: 0, url: 1, username: 3, password: 4 }[argument]] = throwing
    assert.throws(
      () => Reflect.apply(xhr.open, xhr, args),
      (error) => error === failure,
    )
    await Promise.resolve()
    assert.deepEqual(events, ['readystatechange', 'error', 'loadend'])
    assert.equal(xhr.nativeSends, 0)
  })
}

test('BR-02 converts open arguments once in Web IDL order before publishing a new owner', async (t) => {
  const { xhr, events } = await blockedFixture(t),
    order: string[] = []
  xhr.send()
  const value = (name: string, result: string) => ({
    toString() {
      order.push(name)
      return result
    },
  })
  Reflect.apply(xhr.open, xhr, [
    value('method', 'post'),
    value('url', ordinaryUrl),
    true,
    value('username', 'user'),
    value('password', 'pass'),
  ])
  xhr.send()
  await Promise.resolve()
  assert.deepEqual(order, ['method', 'url', 'username', 'password'])
  assert.equal(xhr.method, 'POST')
  assert.equal(xhr.user, 'user')
  assert.equal(xhr.password, 'pass')
  assert.equal(xhr.nativeSends, 1)
  assert.deepEqual(events, [])
})

test('BR-02 conversion reentry followed by an exception retains the nested successful request', async (t) => {
  const { xhr } = await blockedFixture(t),
    failure = new Error('conversion after reentry')
  xhr.send()
  const method = {
    toString() {
      xhr.open('POST', ordinaryUrl)
      xhr.send()
      throw failure
    },
  }
  assert.throws(
    () => Reflect.apply(xhr.open, xhr, [method, ordinaryUrl + '/outer']),
    (error) => error === failure,
  )
  await Promise.resolve()
  assert.equal(xhr.nativeSends, 1)
  assert.equal(xhr.url, ordinaryUrl)
  assert.equal(xhr.method, 'POST')
  xhr.complete()
  assert.equal(xhr.responseURL, ordinaryUrl)
})

test('BR-02 missing arguments and non-ByteString methods do not replace a waiting owner', async (t) => {
  const { xhr, events } = await blockedFixture(t)
  xhr.send()
  for (const args of [
    [],
    ['GET'],
    ['\u0100', ordinaryUrl],
    [Symbol('method'), ordinaryUrl],
    ['GET', Symbol('url')],
  ]) {
    assert.throws(() => Reflect.apply(xhr.open, xhr, args), { name: 'TypeError' })
  }
  await Promise.resolve()
  assert.deepEqual(events, ['readystatechange', 'error', 'loadend'])
})

test('BR-02 omitted async is asynchronous but explicitly undefined is synchronous', async (t) => {
  const f = await fixture(t),
    xhr = new f.NativeXhr()
  xhr.open('GET', ordinaryUrl)
  assert.equal(xhr.syncMode, false)
  Reflect.apply(xhr.open, xhr, ['GET', ordinaryUrl, undefined])
  assert.equal(xhr.syncMode, true)
})

test('BR-02 custom method casing and password without username survive policy reopen', async (t) => {
  const f = await fixture(t, false),
    xhr = new f.NativeXhr()
  await f.settings.update({ fixedHost: 'upos-sz-mirroraliov.bilivideo.com' })
  f.routes.invalidateForUserSetting()
  xhr.open('GET', originalUrl, true, undefined, 'synthetic-pass')
  await f.settings.update({ disabled: true })
  xhr.send()
  assert.equal(xhr.password, 'synthetic-pass')
  assert.equal(xhr.nativeSends, 1)
  xhr.open('custom', ordinaryUrl)
  xhr.send()
  assert.equal(xhr.method, 'custom')
})

for (const type of ['', 'text', 'json'] as const) {
  test(`BR-02 failed open preserves ${type || 'default'} playurl response ownership`, async (t) => {
    const f = await fixture(t, false),
      xhr = new f.NativeXhr()
    xhr.open('GET', apiUrl)
    xhr.responseType = type
    xhr.send()
    f.advanceGeneration()
    xhr.complete()
    assert.throws(() => xhr.open('BAD METHOD', ordinaryUrl), { name: 'SyntaxError' })
    const value = type === 'json' ? xhr.response : JSON.parse(xhr.responseText)
    assert.equal(value.code, -1)
    assert.equal(xhr.status, 200)
    assert.equal(xhr.readyState, 4)
    if (type === 'json') assert.throws(() => xhr.responseText, { name: 'InvalidStateError' })
    else assert.equal(xhr.response, xhr.responseText)
  })
}

test('BR-02 failed sync open with JSON option preserves pending local error and null response', async (t) => {
  const { xhr, events } = await blockedFixture(t)
  xhr.responseType = 'json'
  xhr.send()
  assert.throws(() => xhr.open('GET', ordinaryUrl, false), { name: 'InvalidAccessError' })
  await Promise.resolve()
  assert.deepEqual(events, ['readystatechange', 'error', 'loadend'])
  assert.equal(xhr.response, null)
  assert.throws(() => xhr.responseText, { name: 'InvalidStateError' })
})

test('BR-02 retiring an active request does not clear a nested successful open or its observation', async (t) => {
  const f = await fixture(t),
    xhr = new f.NativeXhr()
  xhr.open('GET', originalUrl)
  xhr.send()
  xhr.receiveHeaders()
  xhr.addEventListener(
    'readystatechange',
    () => {
      xhr.open('POST', ordinaryUrl)
      xhr.send()
      xhr.complete()
    },
    { once: true },
  )
  xhr.open('GET', originalUrl)
  assert.equal(xhr.url, ordinaryUrl)
  assert.equal(xhr.nativeSends, 2)
  assert.equal(xhr.readyState, 4)
  assert.equal(f.transport.snapshot().responseObserved, 1, 'only the nested request completed')
})

test('BR-02 first open failure leaves no sendable metadata and later valid open works', async (t) => {
  const f = await fixture(t),
    xhr = new f.NativeXhr()
  assert.throws(() => xhr.open('BAD METHOD', ordinaryUrl), { name: 'SyntaxError' })
  assert.equal(xhr.readyState, 0)
  assert.throws(() => xhr.send(), { name: 'InvalidStateError' })
  xhr.open('GET', ordinaryUrl)
  xhr.send()
  xhr.complete()
  assert.equal(xhr.nativeSends, 1)
  assert.equal(xhr.readyState, 4)
})

for (const option of ['timeout', 'json'] as const) {
  test(`BR-02 gated failed sync open with ${option} re-prepares only the unsent native request`, async (t) => {
    const f = await fixture(t, true, true),
      xhr = new f.NativeXhr()
    xhr.open('GET', originalUrl, true, 'synthetic-user', 'synthetic-pass')
    xhr.setRequestHeader('x-synthetic', 'kept')
    xhr.withCredentials = true
    xhr.send()
    if (option === 'timeout') xhr.timeout = 1
    else xhr.responseType = 'json'
    assert.throws(() => xhr.open('GET', ordinaryUrl, false), { name: 'InvalidAccessError' })
    assert.equal(xhr.readyState, 0, 'matches observed Chrome native state')
    f.wait.resolve()
    await f.wait.promise
    assert.equal(xhr.nativeSends, 1)
    assert.equal(xhr.url, originalUrl)
    assert.equal(xhr.user, 'synthetic-user')
    assert.equal(xhr.password, 'synthetic-pass')
    assert.equal(xhr.withCredentials, true)
    assert.deepEqual(xhr.headers, [['x-synthetic', 'kept']])
    assert.equal(xhr.timeout, option === 'timeout' ? 1 : 0)
    assert.equal(xhr.responseType, option === 'json' ? 'json' : '')
    xhr.complete()
  })
}

for (const action of ['abort-before-gate', 'abort-in-reopen', 'replace-in-reopen'] as const) {
  test(`BR-02 native preparation lost by failed open respects ${action}`, async (t) => {
    const f = await fixture(t, true, true),
      xhr = new f.NativeXhr(),
      events: string[] = []
    xhr.open('GET', originalUrl)
    xhr.send()
    xhr.timeout = 1
    assert.throws(() => xhr.open('GET', ordinaryUrl, false), { name: 'InvalidAccessError' })
    for (const type of ['abort', 'loadend']) xhr.addEventListener(type, () => events.push(type))
    if (action === 'abort-before-gate') xhr.abort()
    else
      xhr.addEventListener(
        'readystatechange',
        () => {
          if (action === 'abort-in-reopen') xhr.abort()
          else {
            xhr.open('POST', ordinaryUrl)
            xhr.send()
          }
        },
        { once: true },
      )
    f.wait.resolve()
    await f.wait.promise
    assert.equal(xhr.nativeSends, action === 'replace-in-reopen' ? 1 : 0)
    assert.deepEqual(events, action === 'replace-in-reopen' ? [] : ['abort', 'loadend'])
    if (action === 'replace-in-reopen') {
      assert.equal(xhr.url, ordinaryUrl)
      assert.equal(xhr.method, 'POST')
    }
  })
}

test('BR-02 failed sync open never replays an already-sent native request', async (t) => {
  const f = await fixture(t, true, true),
    xhr = new f.NativeXhr()
  xhr.open('GET', originalUrl)
  xhr.timeout = 1
  xhr.send()
  assert.equal(xhr.nativeSends, 0)
  f.wait.resolve()
  await f.wait.promise
  await Promise.resolve()
  assert.equal(xhr.nativeSends, 1)
  assert.throws(() => xhr.open('GET', ordinaryUrl, false), { name: 'InvalidAccessError' })
  f.wait.resolve()
  await f.wait.promise
  assert.equal(xhr.readyState, 0)
  assert.equal(xhr.nativeSends, 1)
  assert.throws(() => xhr.send(), { name: 'InvalidStateError' })
})

for (const failure of ['syntax', 'sync-once', 'sync-always'] as const) {
  test(`BR-04 preparation callback ${failure} has bounded dispatch and termination`, async (t) => {
    const f = await fixture(t, true, true),
      xhr = new f.NativeXhr(),
      terminal: string[] = []
    xhr.open('GET', originalUrl, true, 'synthetic-user', 'synthetic-password')
    xhr.responseType = 'json'
    xhr.withCredentials = true
    xhr.setRequestHeader('x-synthetic', 'kept')
    xhr.send()
    assert.throws(() => xhr.open('GET', ordinaryUrl, false), { name: 'InvalidAccessError' })
    const before = xhr.successfulOpens
    let callbacks = 0
    xhr.addEventListener(
      'readystatechange',
      () => {
        if (xhr.readyState !== 1) return
        callbacks++
        if (failure === 'syntax')
          assert.throws(() => xhr.open('BAD METHOD', ordinaryUrl), { name: 'SyntaxError' })
        else
          assert.throws(() => xhr.open('GET', ordinaryUrl, false), { name: 'InvalidAccessError' })
      },
      { once: failure !== 'sync-always' },
    )
    for (const type of ['error', 'load', 'loadend'])
      xhr.addEventListener(type, () => terminal.push(type))
    f.wait.resolve()
    await f.wait.promise
    await Promise.resolve()
    assert.equal(xhr.successfulOpens - before, failure === 'syntax' ? 1 : 2)
    assert.equal(callbacks, failure === 'sync-always' ? 2 : 1)
    if (failure === 'sync-always') {
      assert.equal(xhr.nativeSends, 0)
      assert.equal(xhr.readyState, 4)
      assert.equal(xhr.response, null)
      assert.deepEqual(terminal, ['error', 'loadend'])
      assert.equal(
        f.transport.snapshot().nativeCalled,
        0,
        'failed preparation is not a native send',
      )
      assert.throws(() => xhr.send(), { name: 'InvalidStateError' })
    } else {
      assert.equal(xhr.nativeSends, 1)
      assert.equal(xhr.url, originalUrl)
      assert.equal(xhr.withCredentials, true)
      assert.equal(xhr.user, 'synthetic-user')
      assert.equal(xhr.password, 'synthetic-password')
      assert.deepEqual(xhr.headers, [['x-synthetic', 'kept']])
      xhr.complete()
      assert.deepEqual(terminal, ['load', 'loadend'])
    }
  })
}

for (const option of ['responseType', 'timeout', 'credentials', 'header'] as const) {
  for (const action of ['invalidate', 'abort', 'replace'] as const) {
    test(`BR-04 ${option} restoration respects ${action} ownership`, async (t) => {
      const f = await fixture(t, true, true),
        xhr = new f.NativeXhr(),
        events: string[] = []
      xhr.open('GET', originalUrl)
      xhr.responseType = 'json'
      xhr.setRequestHeader('x-synthetic', 'kept')
      xhr.send()
      assert.throws(() => xhr.open('GET', ordinaryUrl, false), { name: 'InvalidAccessError' })
      xhr.onRestore = (key) => {
        if (key !== option) return
        xhr.onRestore = null
        if (action === 'invalidate')
          assert.throws(() => xhr.open('GET', ordinaryUrl, false), { name: 'InvalidAccessError' })
        else if (action === 'abort') xhr.abort()
        else {
          xhr.open('POST', ordinaryUrl)
          xhr.send()
        }
      }
      for (const type of ['abort', 'error', 'loadend'])
        xhr.addEventListener(type, () => events.push(type))
      f.wait.resolve()
      await f.wait.promise
      await Promise.resolve()
      assert.equal(xhr.nativeSends, action === 'abort' ? 0 : 1)
      assert.equal(xhr.url, action === 'replace' ? ordinaryUrl : originalUrl)
      assert.deepEqual(events, action === 'abort' ? ['abort', 'loadend'] : [])
      if (action !== 'abort') xhr.complete()
    })
  }
}

test('BR-04 deferred native send exception terminates once while immediate send throws unchanged', async (t) => {
  const f = await fixture(t, true, true),
    xhr = new f.NativeXhr(),
    events: string[] = []
  const failure = new DOMException('synthetic dispatch failure', 'InvalidStateError')
  xhr.open('GET', originalUrl)
  xhr.sendError = failure
  xhr.send()
  for (const type of ['readystatechange', 'error', 'loadend'])
    xhr.addEventListener(type, () => events.push(type))
  f.wait.resolve()
  await f.wait.promise
  await Promise.resolve()
  assert.deepEqual(events, ['readystatechange', 'error', 'loadend'])
  assert.equal(xhr.readyState, 4)
  assert.equal(xhr.nativeSends, 0)
  assert.throws(() => xhr.send(), { name: 'InvalidStateError' })
  assert.equal(
    f.evidence.list().length,
    0,
    'a local dispatch exception is not a CDN failure sample',
  )
  const immediate = new f.NativeXhr()
  immediate.open('POST', ordinaryUrl)
  immediate.sendError = failure
  assert.throws(
    () => immediate.send(),
    (error) => error === failure,
  )
})

for (const [label, makeReason] of [
  ['object', () => ({ tag: 'fetch-owned-object' })],
  ['Error', () => new Error('fetch-owned-error')],
  ['string', () => 'fetch-owned-string'],
  ['zero', () => 0],
  ['false', () => false],
  ['empty-string', () => ''],
  ['null', () => null],
  ['default', () => undefined],
] as const) {
  for (const timing of ['pre-aborted', 'waiting'] as const) {
    test(`BR-05 managed Fetch ${timing} preserves ${label} while other Fetch and XHR finish`, async (t) => {
      const startup = startupAbortFixture(t),
        f = await fixture(t, true, false, undefined, startup.measurement)
      const controller = new AbortController(),
        reason = makeReason(),
        xhr = new f.NativeXhr()
      xhr.open('GET', originalUrl)
      xhr.send()
      const other = f.fakeWindow.fetch(originalUrl)
      if (timing === 'pre-aborted') controller.abort(reason)
      const pending = f.fakeWindow.fetch(originalUrl, { signal: controller.signal })
      if (timing === 'waiting') controller.abort(reason)
      const caught = await pending.then(
        () => ({ rejected: false, reason: undefined }),
        (reason) => ({ rejected: true, reason }),
      )
      assert.equal(caught.rejected, true)
      assert.strictEqual(caught.reason, controller.signal.reason)
      assert.equal(startup.probeSignals.length, 1)
      assert.equal(startup.probeSignals[0]!.aborted, false)
      assert.equal(f.fetchCalls.length, 0)
      assert.equal(xhr.nativeSends, 0)
      startup.complete()
      assert.equal((await other).status, 200)
      await Promise.resolve()
      assert.equal(xhr.nativeSends, 1)
      assert.equal(f.fetchCalls.length, 1)
      assert.equal(startup.commits(), 1)
      xhr.complete()
    })
  }
}

for (const action of ['disable', 'blacklist', 'change-host'] as const) {
  test(`BR-04 preparation callback rechecks ${action} before native dispatch`, async (t) => {
    const f = await fixture(t, false, true),
      xhr = new f.NativeXhr()
    await f.settings.update({ fixedHost: 'upos-sz-mirroraliov.bilivideo.com' })
    f.routes.invalidateForUserSetting()
    xhr.open('GET', originalUrl)
    xhr.responseType = 'json'
    xhr.send()
    assert.throws(() => xhr.open('GET', ordinaryUrl, false), { name: 'InvalidAccessError' })
    const getSettings = f.settings.get.bind(f.settings),
      settings = getSettings()
    const inspectOriginal = f.routes.inspectOriginal.bind(f.routes)
    let blacklistChecks = 0
    xhr.addEventListener(
      'readystatechange',
      () => {
        if (action === 'disable') f.settings.get = () => ({ ...settings, disabled: true })
        else if (action === 'change-host') {
          f.settings.get = () => ({ ...settings, fixedHost: 'upos-sz-mirrorcos.bilivideo.com' })
          f.routes.invalidateForUserSetting()
        } else {
          // Let stale Native dispatch reach the host restriction check instead of
          // being rejected earlier solely because Catalog generation changed.
          f.settings.get = () => ({ ...settings, considerNativeSources: true, fixedHost: null })
          f.advanceGeneration()
          f.routes.inspectOriginal = (url) => {
            blacklistChecks++
            const applied = inspectOriginal(url)
            return {
              ...applied,
              url: null,
              decision: {
                action: 'block',
                id: applied.decision.id,
                reason: 'black',
                routeType: 'root-original',
                host: null,
                ranking: [],
              },
            }
          }
        }
      },
      { once: true },
    )
    f.wait.resolve()
    await f.wait.promise
    await Promise.resolve()
    assert.equal(xhr.nativeSends, action === 'blacklist' ? 0 : 1)
    if (action === 'blacklist') {
      assert.ok(blacklistChecks > 0)
      assert.equal(f.transport.snapshot().lastBlocked?.reason, 'black')
    }
    if (action === 'disable') assert.equal(xhr.url, originalUrl)
    if (action === 'change-host')
      assert.equal(new URL(xhr.url).hostname, 'upos-sz-mirrorcos.bilivideo.com')
  })
}

test('B2 gated abort exposes DONE then UNSENT with empty response and exactly one terminal sequence', async (t) => {
  const f = await fixture(t, true, true),
    xhr = new f.NativeXhr(),
    events: string[] = []
  xhr.open('GET', originalUrl)
  xhr.send()
  assert.throws(() => xhr.send(), { name: 'InvalidStateError' })
  assert.throws(() => xhr.setRequestHeader('x-test', 'late'), { name: 'InvalidStateError' })
  for (const type of ['readystatechange', 'abort', 'loadend'])
    xhr.addEventListener(type, (event) => {
      events.push(type)
      assert.equal(xhr.readyState, 4)
      assert.equal(xhr.status, 0)
      assert.equal(xhr.responseURL, '')
      assert.equal(xhr.response, '')
      assert.equal(xhr.responseText, '')
      if (type !== 'readystatechange') {
        assert.ok(event instanceof ProgressEvent)
        assert.equal(event.loaded, 0)
      }
    })
  xhr.abort()
  xhr.abort()
  f.wait.resolve()
  await f.wait.promise
  assert.deepEqual(events, ['readystatechange', 'abort', 'loadend'])
  assert.equal(xhr.readyState, 0)
  assert.throws(() => xhr.send(), { name: 'InvalidStateError' })
  assert.equal(xhr.nativeSends, 0)
})

for (const type of ['readystatechange', 'abort'] as const) {
  test(`B2/B4 reopen inside ${type} does not receive an old loadend or late send`, async (t) => {
    const f = await fixture(t, true, true),
      xhr = new f.NativeXhr(),
      events: string[] = []
    xhr.open('GET', originalUrl)
    xhr.send()
    xhr.addEventListener(
      type,
      () => {
        xhr.open('GET', 'https://example.invalid/new')
        xhr.send()
      },
      { once: true },
    )
    xhr.addEventListener('loadend', () => events.push('loadend'))
    xhr.abort()
    f.wait.resolve()
    await f.wait.promise
    assert.equal(xhr.url, 'https://example.invalid/new')
    assert.equal(xhr.nativeSends, 1)
    assert.equal(xhr.readyState, 1)
    assert.deepEqual(events, [])
    xhr.complete()
    assert.deepEqual(events, ['loadend'])
  })
}

test('B4 queued error is owned by its request even when error callback reopens', async (t) => {
  const { xhr } = await blockedFixture(t)
  const events: string[] = []
  xhr.send()
  xhr.addEventListener(
    'error',
    () => {
      xhr.open('GET', 'https://example.invalid/new')
      xhr.send()
    },
    { once: true },
  )
  xhr.addEventListener('loadend', () => events.push('loadend'))
  await Promise.resolve()
  assert.equal(xhr.nativeSends, 1)
  assert.equal(xhr.readyState, 1)
  assert.deepEqual(events, [])
})

test('B5 policy reopen preserves async options, authorization arguments and headers', async (t) => {
  const f = await fixture(t, false),
    xhr = new f.NativeXhr()
  await f.settings.update({ fixedHost: 'upos-sz-mirroraliov.bilivideo.com' })
  f.routes.invalidateForUserSetting()
  xhr.open('GET', originalUrl, true, 'synthetic-user', 'synthetic-password')
  assert.notEqual(xhr.url, originalUrl)
  xhr.responseType = 'arraybuffer'
  xhr.timeout = 5000
  xhr.withCredentials = true
  xhr.setRequestHeader('x-synthetic', 'kept')
  await f.settings.update({ disabled: true })
  xhr.send()
  assert.equal(xhr.url, originalUrl)
  assert.equal(xhr.responseType, 'arraybuffer')
  assert.equal(xhr.timeout, 5000)
  assert.equal(xhr.withCredentials, true)
  assert.equal(xhr.user, 'synthetic-user')
  assert.equal(xhr.password, 'synthetic-password')
  assert.deepEqual(xhr.headers, [['x-synthetic', 'kept']])
  assert.equal(xhr.nativeSends, 1)
})

test('B2 native sent timeout and cancellation are not synthesized or replayed after policy change', async (t) => {
  const f = await fixture(t, true, true),
    xhr = new f.NativeXhr(),
    events: string[] = []
  xhr.open('GET', originalUrl)
  xhr.timeout = 5000
  xhr.send()
  assert.equal(xhr.nativeSends, 0, 'explicit timeout joins the startup gate')
  f.wait.resolve()
  await f.wait.promise
  await Promise.resolve()
  assert.equal(xhr.nativeSends, 1, 'native timeout begins only after actual dispatch')
  assert.equal(xhr.timeout, 5000)
  for (const type of ['abort', 'timeout', 'loadend'])
    xhr.addEventListener(type, () => events.push(type))
  await f.settings.update({ disabled: true })
  f.advanceGeneration()
  assert.deepEqual(events, [])
  assert.equal(xhr.nativeSends, 1)
  xhr.abort()
  f.wait.resolve()
  await f.wait.promise
  assert.deepEqual(events, ['abort', 'loadend'])
  assert.equal(xhr.nativeSends, 1)
  assert.equal(xhr.readyState, 0)
})

test('B3 text getter exceptions survive JSON failures and hook restoration preserves later owners', async (t) => {
  const f = await fixture(t, false),
    xhr = new f.NativeXhr()
  xhr.open('GET', apiUrl)
  xhr.responseType = 'json'
  xhr.send()
  f.advanceGeneration()
  xhr.complete()
  assert.equal(xhr.status, 200)
  assert.deepEqual(xhr.response, { code: -1, message: 'BiliCDN Catalog route unavailable' })
  assert.throws(() => xhr.responseText, { name: 'InvalidStateError' })
  const newer = () => 'new owner'
  Object.defineProperty(f.NativeXhr.prototype, 'response', { configurable: true, get: newer })
  assert.equal(f.transport.snapshot().hookState, 'degraded')
  f.transport.dispose()
  assert.equal(Object.getOwnPropertyDescriptor(f.NativeXhr.prototype, 'response')?.get, newer)
})

test('B1 retired opaque media attribution still enforces current host restrictions', async (t) => {
  const f = await fixture(t, true),
    opaque = 'https://upos-sz-mirrorali.bilivideo.com/opaque-chunk?synthetic=1'
  const input = payload()
  input.data.dash.video[0]!.base_url = opaque
  assert.equal(f.playurl.transform(input, 'trusted-api', 'opaque').accepted, true)
  const xhr = new f.NativeXhr()
  xhr.open('GET', opaque)
  f.advanceGeneration()
  await f.restrictions.add({
    host: new URL(opaque).hostname,
    type: 'black',
    kind: 'all',
    reason: 'user',
    expireAt: f.now() + 60_000,
  })
  xhr.send()
  assert.equal(xhr.nativeSends, 0)
})

test('CONTROL: native-on XHR rechecks blacklist before same-generation send', async (t) => {
  const f = await fixture(t)
  const xhr = new f.NativeXhr()
  xhr.open('POST', originalUrl)
  await f.restrictions.add({
    host: new URL(originalUrl).hostname,
    type: 'black',
    kind: 'all',
    reason: 'user',
    expireAt: f.now() + 60_000,
  })
  xhr.send()
  assert.equal(xhr.nativeSends, 0)
})

test('B1: native-on XHR must recheck blacklist after generation changes between open and send', async (t) => {
  const f = await fixture(t)
  const xhr = new f.NativeXhr()
  xhr.open('POST', originalUrl)
  await f.restrictions.add({
    host: new URL(originalUrl).hostname,
    type: 'black',
    kind: 'all',
    reason: 'user',
    expireAt: f.now() + 60_000,
  })
  f.advanceGeneration()
  assert.equal(f.routes.inspectOriginal(originalUrl).decision.action, 'block')
  xhr.send()
  assert.equal(xhr.nativeSends, 0, 'blacklisted original must not be sent after generation changes')
})

test('B1: gated native-on GET must recheck blacklist after SPA generation change', async (t) => {
  const f = await fixture(t, true, true)
  const xhr = new f.NativeXhr()
  xhr.open('GET', originalUrl)
  xhr.send()
  assert.equal(xhr.nativeSends, 0)
  await f.restrictions.add({
    host: new URL(originalUrl).hostname,
    type: 'black',
    kind: 'all',
    reason: 'user',
    expireAt: f.now() + 60_000,
  })
  f.advanceGeneration()
  f.wait.resolve()
  await f.wait.promise
  assert.equal(
    xhr.nativeSends,
    0,
    'startup waiter must not release stale XHR onto a currently forbidden host',
  )
})

test('CONTROL: gated Fetch rejects the same stale blacklisted request', async (t) => {
  const f = await fixture(t, true, true)
  const response = f.fakeWindow.fetch(originalUrl)
  await f.restrictions.add({
    host: new URL(originalUrl).hostname,
    type: 'black',
    kind: 'all',
    reason: 'user',
    expireAt: f.now() + 60_000,
  })
  f.advanceGeneration()
  f.wait.resolve()
  await assert.rejects(response, /blocked media request/)
  assert.equal(f.fetchCalls.length, 0)
})

test('CONTROL: current-generation XHR rejects disabled media in Catalog mode', async (t) => {
  const { xhr } = await blockedFixture(t, false)
  xhr.send()
  assert.equal(xhr.nativeSends, 0)
})

test('B1: stale XHR must not bypass disabled media in Catalog mode', async (t) => {
  const { xhr, advanceGeneration } = await blockedFixture(t, false)
  advanceGeneration()
  xhr.send()
  assert.equal(xhr.nativeSends, 0)
})

test('V234 HTTPDNS preopened XHR dispatches once after generation change', async (t) => {
  const f = await fixture(t, false)
  const xhr = new f.NativeXhr()
  const url = 'https://httpdns.bilivideo.com/resolve'
  xhr.open('GET', url)
  f.advanceGeneration()
  xhr.send()
  assert.deepEqual(xhr.sentUrls, [url])
  xhr.complete()
  assert.equal(xhr.responseText, xhr.raw)
  assert.equal(f.transport.snapshot().lastPlayurl, null)
  assert.equal(f.transport.snapshot().lastMediaRequest, null)
})

test('CONTROL: locally blocked XHR emits its own error and loadend', async (t) => {
  const f = await fixture(t)
  await f.restrictions.add({
    host: new URL(originalUrl).hostname,
    type: 'black',
    kind: 'all',
    reason: 'user',
    expireAt: f.now() + 60_000,
  })
  const xhr = new f.NativeXhr(),
    events: string[] = []
  for (const type of ['error', 'loadend']) xhr.addEventListener(type, () => events.push(type))
  xhr.open('POST', originalUrl)
  xhr.send()
  await Promise.resolve()
  assert.deepEqual(events, ['error', 'loadend'])
  assert.equal(xhr.nativeSends, 0)
})

test('B4: queued rejection from replaced XHR must not fail the newer native request', async (t) => {
  const f = await fixture(t)
  await f.restrictions.add({
    host: new URL(originalUrl).hostname,
    type: 'black',
    kind: 'all',
    reason: 'user',
    expireAt: f.now() + 60_000,
  })
  const xhr = new f.NativeXhr(),
    currentEvents: string[] = []
  xhr.open('POST', originalUrl)
  xhr.send()
  const legalUrl = originalUrl.replace(
    'upos-sz-mirrorali.bilivideo.com',
    'upos-sz-mirrorcos.bilivideo.com',
  )
  xhr.open('GET', legalUrl)
  for (const type of ['error', 'loadend'])
    xhr.addEventListener(type, () => currentEvents.push(type))
  xhr.send()
  assert.equal(xhr.nativeSends, 1)
  await Promise.resolve()
  assert.deepEqual(
    currentEvents,
    [],
    'error belonging to superseded request must not settle new website request',
  )
  xhr.complete()
})

test('CONTROL: unchanged synchronous Catalog XHR sends without assigning forbidden properties', async (t) => {
  const f = await fixture(t, false)
  const xhr = new f.NativeXhr()
  xhr.open('GET', originalUrl, false)
  assert.doesNotThrow(() => xhr.send())
  assert.equal(xhr.nativeSends, 1)
})

test('B5: disabling before synchronous XHR send must preserve original website dispatch', async (t) => {
  const f = await fixture(t, false)
  await f.settings.update({ fixedHost: 'upos-sz-mirroraliov.bilivideo.com' })
  f.routes.invalidateForUserSetting()
  const xhr = new f.NativeXhr()
  xhr.open('GET', originalUrl, false)
  assert.notEqual(xhr.url, originalUrl, 'fixture originally selects a different Catalog host')
  await f.settings.update({ disabled: true })
  assert.doesNotThrow(
    () => xhr.send(),
    'reopening sync XHR must not write forbidden responseType or timeout setters',
  )
  assert.equal(xhr.nativeSends, 1)
  assert.equal(xhr.url, originalUrl)
})

for (const type of ['', 'text', 'json'] as const) {
  test(`CONTROL: current-generation playurl response preserves ${type || 'default'} type`, async (t) => {
    const f = await fixture(t, false)
    const xhr = new f.NativeXhr()
    xhr.open('GET', apiUrl)
    xhr.responseType = type
    xhr.send()
    xhr.complete()
    assert.equal(typeof xhr.response, type === 'json' ? 'object' : 'string')
    const body = type === 'json' ? xhr.response : JSON.parse(String(xhr.response))
    assert.ok(body && typeof body === 'object')
    assert.equal(Reflect.get(body, 'code'), 0)
    assert.equal(Reflect.get(body, 'data').dash.video.length, 1)
    assert.equal(xhr.nativeSends, 1)
    assert.equal(xhr.status, 200)
  })
  test(`B3: stale playurl response preserves ${type || 'default'} type`, async (t) => {
    const f = await fixture(t, false)
    const xhr = new f.NativeXhr()
    xhr.open('GET', apiUrl)
    xhr.responseType = type
    xhr.send()
    f.advanceGeneration()
    xhr.complete()
    assert.equal(
      typeof xhr.response,
      type === 'json' ? 'object' : 'string',
      'safe failure payload must respect responseType',
    )
    const body = type === 'json' ? xhr.response : JSON.parse(String(xhr.response))
    assert.ok(body && typeof body === 'object')
    assert.equal(Reflect.get(body, 'code'), -1)
    assert.equal(JSON.stringify(body).includes(originalUrl), false)
    if (type !== 'json') assert.equal(xhr.response, xhr.responseText)
  })
}
