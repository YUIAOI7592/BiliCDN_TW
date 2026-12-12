import { CatalogSettingsStore } from '../../support/catalog-settings.ts'
import { installProgressEvent } from '../../support/progress-event.ts'
import { createRuntimeIds } from '../../../src-v2/platform/runtime-ids.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { type TestContext } from 'node:test'
import { PlayurlAdapter } from '../../../src-v2/adapters/playurl/playurl.ts'
import { TransportAdapter } from '../../../src-v2/adapters/transport/transport.ts'
import { PlayurlController } from '../../../src-v2/application/playurl/playurl-controller.ts'
import { RouteCoordinator } from '../../../src-v2/application/routing/route-coordinator.ts'
import { RestrictionStore } from '../../../src-v2/state/restriction-store.ts'
import { EvidenceStore } from '../../../src-v2/state/evidence-store.ts'
import { SessionStore } from '../../../src-v2/state/session-store.ts'
import { SignedRouteVault } from '../../../src-v2/state/signed-route-vault.ts'
import { isCatalogHost } from '../../../src-v2/domain/catalog.ts'
import { FakeStorage } from '../../support/storage.ts'
import { testScope } from '../../support/scope.ts'

// Named scenarios create only their prerequisite state; resources belong to this test.

function progressivePayload(original: string) {
  return {
    code: 0,
    message: 'OK',
    data: {
      format: 'mp4',
      quality: 64,
      durl: [
        {
          order: 1,
          length: 30_000,
          size: 3_000_000,
          url: original,
          backup_url: [
            'https://upos-sz-mirrorali.bilivideo.com/upgcxcode/progressive-transport/one.mp4?fixture=backup',
          ],
        },
      ],
    },
  }
}

function createProgressiveTransportResources() {
  const original =
    'https://upos-sz-mirrorcosov.bilivideo.com/upgcxcode/progressive-transport/one.mp4?fixture=primary'
  const fixture = () => progressivePayload(original)
  let apiBody = JSON.stringify(fixture())
  const api = 'https://api.bilibili.com/x/player/wbi/playurl?fixture=progressive'
  const sent: { url: string; method: string; redirect: RequestRedirect }[] = []
  const nativeFetch = async (input: RequestInfo | URL): Promise<Response> => {
    const request = new Request(input)
    sent.push({ url: request.url, method: request.method, redirect: request.redirect })
    if (request.headers.get('Range') === 'bytes=100-299') {
      const oversized = new Response(null, {
        status: 200,
        headers: { 'Content-Length': '3000000' },
      })
      Object.defineProperty(oversized, 'url', { value: request.url })
      return oversized
    }
    return request.url.includes('/playurl')
      ? new Response(apiBody, { status: 200, headers: { 'content-type': 'application/json' } })
      : new Response(new Uint8Array(70 * 1024), { status: 206 })
  }
  class FakeXhr extends EventTarget {
    #state = 0
    get readyState() {
      return this.#state
    }
    set readyState(value: number) {
      this.#state = value
    }
    url = ''
    method = ''
    status = 200
    responseURL = ''
    timeout = 0
    withCredentials = false
    responseType: XMLHttpRequestResponseType = ''
    payload: unknown = fixture()
    nativeSends = 0
    get response(): unknown {
      return this.responseType === 'json' ? this.payload : JSON.stringify(this.payload)
    }
    get responseText(): string {
      return JSON.stringify(this.payload)
    }
    open(method: string, url: string | URL): void {
      this.method = method
      this.url = String(url)
      this.responseURL = this.url
      this.readyState = 1
    }
    send(): void {
      this.nativeSends++
      this.readyState = 4
      this.dispatchEvent(new Event('readystatechange'))
      this.dispatchEvent(new Event('load'))
      this.dispatchEvent(new Event('loadend'))
    }
    abort(): void {
      this.dispatchEvent(new Event('abort'))
      this.dispatchEvent(new Event('loadend'))
    }
    setRequestHeader(_name: string, _value: string): void {}
  }
  const fakeWindow = { fetch: nativeFetch, XMLHttpRequest: FakeXhr }
  return {
    original,
    fixture,
    get apiBody() {
      return apiBody
    },
    set apiBody(value: typeof apiBody) {
      apiBody = value
    },
    api,
    sent,
    FakeXhr,
    fakeWindow,
  }
}

function createProgressiveTransportScenario(t: TestContext) {
  const scope = testScope(t)
  installProgressEvent(scope)
  const now = () => 2_000_000_000_000
  const storage = new FakeStorage()
  const settings = scope.own(new CatalogSettingsStore(storage, now))
  const session = new SessionStore()
  const vault = new SignedRouteVault()
  const state = session.beginGeneration(false)
  vault.reset(state.generation, state.epoch)
  const routes = new RouteCoordinator(
    { now: now, monotonicNow: now },
    session,
    settings,
    scope.own(new RestrictionStore(storage, now)),
    scope.own(new EvidenceStore(storage, now)),
    vault,
    createRuntimeIds(),
  )
  const playurl = new PlayurlAdapter(new PlayurlController(session, vault, routes))
  const block1 = createProgressiveTransportResources()
  const { fakeWindow, api, FakeXhr, fixture, original, sent } = block1
  scope.defineGlobal('unsafeWindow', { configurable: true, value: fakeWindow })
  scope.defineGlobal('location', {
    configurable: true,
    value: new URL('https://www.bilibili.com/'),
  })
  const measurement = {
    willGateStartup: () => false,
    prepareStartup: async () => undefined,
    noteUnpreflighted: () => undefined,
  } satisfies ConstructorParameters<typeof TransportAdapter>[4]
  const transport = scope.own(
    new TransportAdapter(
      session,
      settings,
      routes,
      playurl,
      measurement,
      now,
      createRuntimeIds(),
      undefined,
      now,
    ),
  )
  transport.install()
  return {
    FakeXhr,
    api,
    get apiBody() {
      return block1.apiBody
    },
    set apiBody(value: typeof block1.apiBody) {
      block1.apiBody = value
    },
    fakeWindow,
    fixture,
    original,
    sent,
    settings,
  }
}

for (const format of ['mp4', 'flv']) {
  test(`V233 Range ${format} Fetch avoids an oversized Catalog segment while preserving the website status`, async (t) => {
    const f = createProgressiveTransportScenario(t)
    f.apiBody = f.apiBody.replaceAll('mp4', format)
    const payload = (await (await f.fakeWindow.fetch(f.api)).json()) as ReturnType<
      typeof progressivePayload
    >
    const url = payload.data.durl[0]!.url
    const request = () =>
      f.fakeWindow.fetch(new Request(url, { headers: { Range: 'bytes=100-299' } }))
    const first = await request()
    assert.equal(first.status, 200)
    assert.equal(first.body, null)
    const next = await request()
    assert.equal(next.status, 200)
    assert.equal(f.sent.length, 3)
    const a = new URL(f.sent[1]!.url)
    const b = new URL(f.sent[2]!.url)
    assert.ok(isCatalogHost(a.host) && isCatalogHost(b.host))
    assert.notEqual(a.host, b.host)
    assert.equal(a.pathname, b.pathname)
    assert.equal(a.search, b.search)
    assert.equal(f.sent[2]!.redirect, 'error')
  })
}

function checkXhrReuse(t: TestContext, responseType: 'text' | 'json'): void {
  const base = createProgressiveTransportScenario(t)
  const xhr = new base.FakeXhr()
  xhr.responseType = responseType
  const readPayload = (): ReturnType<typeof progressivePayload> =>
    responseType === 'json'
      ? (xhr.response as ReturnType<typeof progressivePayload>)
      : JSON.parse(xhr.responseText)
  xhr.open('GET', base.api)
  xhr.send()
  const result = readPayload()
  assert.strictEqual(result.code, 0, `XHR ${responseType} accepts MP4 durl`)
  assert.strictEqual(result.data.quality, 64)
  assert.ok(isCatalogHost(new URL(result.data.durl[0]!.url).hostname), 'initial Catalog primary')

  const fresh = base.fixture()
  fresh.data.quality = 80
  fresh.data.durl[0]!.url = base.original.replace('fixture=primary', 'fixture=reused')
  xhr.payload = fresh
  xhr.open('GET', base.api)
  xhr.send()
  const reused = readPayload()
  assert.strictEqual(reused.code, 0)
  assert.strictEqual(
    reused.data.quality,
    80,
    'reuse reads the new response rather than cached payload',
  )
  const primary = new URL(reused.data.durl[0]!.url)
  assert.ok(isCatalogHost(primary.hostname), 'reused response is transformed')
  assert.strictEqual(primary.search, '?fixture=reused', 'reused response keeps the new signature')
  assert.strictEqual(xhr.nativeSends, 2)
}

async function checkMP4CatalogOnlyFetchRejectsRedirects3(t: TestContext): Promise<void> {
  const base = createProgressiveTransportScenario(t)
  const payload = (await (await base.fakeWindow.fetch(base.api)).json()) as ReturnType<
    typeof progressivePayload
  >
  await base.fakeWindow.fetch(payload.data.durl[0]!.url)

  assert.strictEqual(
    base.sent.at(-1)?.redirect,
    'error',
    'MP4 Catalog-only Fetch rejects redirects',
  )
  const before = base.sent.length
  let denied = false
  try {
    await base.fakeWindow.fetch(new Request(base.original, { method: 'POST' }))
  } catch {
    denied = true
  }
  assert.ok(
    denied && base.sent.length === before,
    'recognized non-GET MP4 does not reach native Fetch',
  )
  base.apiBody = JSON.stringify({ code: -403, data: { durl: [{ url: base.original }] } })
  assert.strictEqual(
    (await base.fakeWindow.fetch(base.api)).status,
    503,
    'upstream error retains strict local Fetch block contract',
  )
  assert.ok(
    !(await (
      await base.fakeWindow.fetch(base.api)
    )
      .text()
      .then((text) => text.includes('fixture=primary'))),
    'upstream error cannot expose nested original URL',
  )
  await base.settings.update({ disabled: true })
  assert.strictEqual(
    await (await base.fakeWindow.fetch(base.api)).text(),
    base.apiBody,
    'disabled Fetch preserves website API body',
  )
  const disabledXhr = new base.FakeXhr()
  disabledXhr.open('GET', base.api)
  disabledXhr.send()
  assert.strictEqual(
    disabledXhr.responseText,
    JSON.stringify(base.fixture()),
    'disabled XHR preserves original MP4 body',
  )
}

async function checkSuccessfulMP4APIRemainsHTTP200ThroughFetch1(t: TestContext): Promise<void> {
  const base = createProgressiveTransportScenario(t)
  const disabledHost = new URL(base.original).hostname
  await base.settings.setCatalogEnabled(disabledHost, false)
  const response = await base.fakeWindow.fetch(base.api)

  assert.strictEqual(response.status, 200, 'successful MP4 API remains HTTP 200 through Fetch')
  const payload = (await response.json()) as ReturnType<typeof progressivePayload>
  assert.strictEqual(payload.code, 0, 'successful MP4 API is not replaced with synthetic -1')
  assert.ok(
    isCatalogHost(new URL(payload.data.durl[0]!.url).hostname),
    'Fetch emits Catalog MP4 primary',
  )
  const item = payload.data.durl[0]!
  for (const url of [item.url, ...item.backup_url])
    assert.notEqual(new URL(url).hostname, disabledHost)
}

test('successful MP4 API remains HTTP 200 through Fetch [1]', { timeout: 5000 }, async (t) => {
  await checkSuccessfulMP4APIRemainsHTTP200ThroughFetch1(t)
})

for (const responseType of ['text', 'json'] as const) {
  test(`XHR ${responseType} transforms fresh MP4 body on reuse [2]`, { timeout: 5000 }, (t) => {
    checkXhrReuse(t, responseType)
  })
}

test('MP4 Catalog-only Fetch rejects redirects [3]', { timeout: 5000 }, async (t) => {
  await checkMP4CatalogOnlyFetchRejectsRedirects3(t)
})
