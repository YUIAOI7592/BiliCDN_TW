import { requestDispatch } from '../../support/request-dispatch.ts'
import { installProgressEvent } from '../../support/progress-event.ts'
import { createRuntimeIds } from '../../../src-v2/platform/runtime-ids.ts'
import { deferred } from '../../support/deferred.ts'
import { test } from 'node:test'
import { setImmediate as nextTurn } from 'node:timers/promises'
import assert from 'node:assert/strict'
import { type TestContext } from 'node:test'
import { playurlResult } from '../../support/playurl.ts'
import { decisionId } from '../../../src-v2/domain/model.ts'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { parseMediaUrl } from '../../../src-v2/domain/url-policy.ts'
import { SessionStore } from '../../../src-v2/state/session-store.ts'
import { TransportAdapter } from '../../../src-v2/adapters/transport/transport.ts'
import { type AppliedRouteDecision } from '../../../src-v2/application/routing/route-contracts.ts'
import {
  type RequestContext,
  type TransportObservation,
} from '../../../src-v2/domain/transport-model.ts'
import { testScope } from '../../support/scope.ts'

async function createFetchRequestResources() {
  const passDecision: AppliedRouteDecision = {
    decision: {
      action: 'pass',
      target: { type: 'request' },
      id: decisionId('runtime-pass'),
      reason: 'test',
      routeType: 'root-original',
      host: 'upos-sz-mirrorali.bilivideo.com',
      ranking: [],
    },
    url: 'https://upos-sz-mirrorali.bilivideo.com/upgcxcode/a/b/runtime.m4s',
    context: null,
    streamKey: 'runtime',
    sourceHost: 'upos-sz-mirrorali.bilivideo.com',
  }
  const observations: TransportObservation[] = []
  const dispatch: string[] = []
  const routeStub = {
    prepareRequest: requestDispatch(),
    fixedDispatchCurrent: () => false,
    policyRevision(): number {
      return 0
    },
    requestStarted(request: RequestContext): void {
      dispatch.push(`start:${request.dispatchSequence}`)
    },
    dispatchAccepted(request: RequestContext): void {
      dispatch.push(`accept:${request.dispatchSequence}`)
    },
    dispatchRejected(request: RequestContext): void {
      dispatch.push(`reject:${request.dispatchSequence}`)
    },
    noteMediaRange(): void {},
    isCatalogOnly(): boolean {
      return false
    },
    isBilibiliMedia(url: string): boolean {
      return /\.bilivideo\.com\/|\.akamaized\.net\//.test(url)
    },
    recognizesMedia(url: string): boolean {
      return parseMediaUrl(url)?.kind !== 'unknown'
    },
    inspectOriginal(url: string): AppliedRouteDecision {
      return this.apply(url)
    },
    apply(url: string): AppliedRouteDecision {
      return { ...passDecision, url }
    },
    async observe(observation: TransportObservation): Promise<void> {
      observations.push(observation)
    },
  }
  let transformed = 0
  const playurlStub = {
    transform() {
      transformed++
      return playurlResult(true)
    },
  }
  let disabled = false
  const settingsStub = {
    get: () => ({ disabled, considerNativeSources: true }),
  }
  let nativeFetchCalls = 0
  let readerAcquisitions = 0
  let cancelReason: unknown = null
  let playurlFetchBody = JSON.stringify({ code: 0, data: { dash: { video: [], audio: [] } } })
  let playurlFetchOverride: Response | null = null
  const nativeFetchUrls: string[] = []
  const nativeFetchMethods: string[] = []
  const nativeFetchRedirects: RequestRedirect[] = []
  const nativeFetchHeaders: (string | null)[] = []
  let streamedRequestBody = ''
  const nativeFetch = async (input: RequestInfo | URL, _init?: RequestInit): Promise<Response> => {
    nativeFetchCalls++
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    nativeFetchUrls.push(url)
    nativeFetchMethods.push(
      input instanceof Request ? input.method : String(_init?.method ?? 'GET'),
    )
    nativeFetchRedirects.push(
      input instanceof Request
        ? input.redirect
        : (String(_init?.redirect ?? 'follow') as RequestRedirect),
    )
    nativeFetchHeaders.push(input instanceof Request ? input.headers.get('x-bilicdn-test') : null)
    if (url.includes('/stream-body.m4s') && input instanceof Request)
      streamedRequestBody = await input.text()
    if (url.includes('/player/wbi/playurl'))
      return playurlFetchOverride ?? new Response(playurlFetchBody, { status: 200 })
    let emitted = false
    const response = new Response(
      new ReadableStream<Uint8Array>({
        pull(controller) {
          if (!emitted) {
            emitted = true
            controller.enqueue(new Uint8Array(70 * 1024))
          }
        },
        cancel(reason) {
          cancelReason = reason
        },
      }),
      { status: 206, headers: { 'content-type': 'video/mp4' } },
    )
    const body = response.body!
    const getReader = body.getReader.bind(body)
    Object.defineProperty(body, 'getReader', {
      value(...args: unknown[]) {
        readerAcquisitions++
        return Reflect.apply(getReader, body, args)
      },
    })
    return response
  }
  class FakeXhr extends EventTarget {
    #state = 0
    get readyState() {
      return this.#state
    }
    set readyState(value: number) {
      this.#state = value
    }
    method = ''
    url = ''
    status = 200
    responseURL = ''
    sync = false
    sent = false
    #responseType: XMLHttpRequestResponseType = ''
    #timeout = 0
    get responseType(): XMLHttpRequestResponseType {
      return this.#responseType
    }
    set responseType(value: XMLHttpRequestResponseType) {
      if (this.sync) throw new DOMException('synchronous XHR', 'InvalidAccessError')
      this.#responseType = value
    }
    get timeout(): number {
      return this.#timeout
    }
    set timeout(value: number) {
      if (this.sync) throw new DOMException('synchronous XHR', 'InvalidAccessError')
      this.#timeout = value
    }
    finalResponseUrl: string | null = null
    rawResponseText: string | null = null
    holdAtLoading = false
    withCredentials = false
    payload: unknown = { ok: true }
    nativeSends = 0
    get response(): unknown {
      return this.payload
    }
    get responseText(): string {
      return this.rawResponseText ?? JSON.stringify(this.payload)
    }
    open(method: string, url: string | URL, async = true): void {
      this.method = method
      this.url = String(url)
      this.responseURL = this.url
      this.readyState = 1
      this.sync = !async
      this.sent = false
    }
    send(): void {
      if (this.readyState !== 1 || this.sent)
        throw new DOMException('send invalid state', 'InvalidStateError')
      this.sent = true
      this.nativeSends++
      if (this.finalResponseUrl) this.responseURL = this.finalResponseUrl
      this.readyState = this.holdAtLoading ? 3 : 4
      this.dispatchEvent(new Event('readystatechange'))
      if (!this.holdAtLoading) {
        this.dispatchEvent(new Event('load'))
        this.dispatchEvent(new Event('loadend'))
      }
    }
    abort(): void {
      if ((this.readyState === 1 && this.sent) || this.readyState === 2 || this.readyState === 3) {
        this.readyState = 4
        this.sent = false
        this.status = 0
        this.dispatchEvent(new Event('readystatechange'))
        this.dispatchEvent(new Event('abort'))
        this.dispatchEvent(new Event('loadend'))
      }
      if (this.readyState === 4) this.readyState = 0
    }
    setRequestHeader(_name: string, _value: string): void {}
  }
  const originalWorker = function WorkerIdentity() {
    return undefined
  }
  const fakeWindow = {
    fetch: nativeFetch,
    XMLHttpRequest: FakeXhr,
    Worker: originalWorker,
    navigator: globalThis.navigator,
  }
  return {
    passDecision,
    observations,
    dispatch,
    routeStub,
    get transformed() {
      return transformed
    },
    set transformed(value: typeof transformed) {
      transformed = value
    },
    playurlStub,
    get disabled(): boolean {
      return disabled
    },
    set disabled(value: boolean) {
      disabled = value
    },
    settingsStub,
    get readerAcquisitions() {
      return readerAcquisitions
    },
    get nativeFetchCalls() {
      return nativeFetchCalls
    },
    set nativeFetchCalls(value: typeof nativeFetchCalls) {
      nativeFetchCalls = value
    },
    get cancelReason() {
      return cancelReason
    },
    set cancelReason(value: typeof cancelReason) {
      cancelReason = value
    },
    nativeFetchUrls,
    nativeFetchMethods,
    nativeFetchHeaders,
    get streamedRequestBody() {
      return streamedRequestBody
    },
    set streamedRequestBody(value: typeof streamedRequestBody) {
      streamedRequestBody = value
    },
    nativeFetch,
    FakeXhr,
    originalWorker,
    fakeWindow,
  }
}

async function createTransportFixture(
  t: TestContext,
  beforeInstall?: (
    xhr: object,
    resources: Awaited<ReturnType<typeof createFetchRequestResources>>,
  ) => void,
) {
  const scope = testScope(t)
  installProgressEvent(scope)
  const now = 2_000_000_000_000,
    runtimeSession = new SessionStore(),
    resources = await createFetchRequestResources()
  runtimeSession.beginGeneration(false)
  scope.defineGlobal('unsafeWindow', { configurable: true, value: resources.fakeWindow })
  scope.defineGlobal('location', {
    configurable: true,
    value: new URL('https://www.bilibili.com/video/BVtest/'),
  })
  let skippedPreflightReason = ''
  const measurementStub = {
    willGateStartup: (): boolean => false,
    prepareStartup: async (): Promise<void> => {},
    noteUnpreflighted(reason: string): void {
      skippedPreflightReason = reason
    },
  }
  const transport = scope.own(
    new TransportAdapter(
      runtimeSession,
      resources.settingsStub,
      resources.routeStub,
      resources.playurlStub,
      measurementStub,
      () => now,
      createRuntimeIds(),
      undefined,
      () => now,
    ),
  )
  beforeInstall?.(resources.FakeXhr.prototype, resources)
  transport.install()
  return Object.assign(resources, {
    scope,
    now,
    runtimeSession,
    measurementStub,
    transport,
    gatedUrl: 'https://upos-sz-mirrorali.bilivideo.com/upgcxcode/a/b/gated.m4s',
    preflightReason: {
      get value() {
        return skippedPreflightReason
      },
      set value(reason: string) {
        skippedPreflightReason = reason
      },
    },
  })
}

async function createGatedFixture(t: TestContext) {
  const base = await createTransportFixture(t)
  const gate = {
    ready: true,
    release: () => {},
    done: Promise.resolve(),
  }
  base.scope.defer(() => gate.release())
  base.measurementStub.prepareStartup = () => {
    const done = deferred<void>()
    gate.done = done.promise
    gate.release = () => {
      gate.ready = true
      done.resolve()
    }
    return done.promise
  }
  base.routeStub.apply = (url: string): AppliedRouteDecision =>
    gate.ready
      ? {
          ...base.passDecision,
          decision: {
            action: 'rewrite',
            id: decisionId('gated-rewrite'),
            reason: 'preflight',
            routeType: 'catalog-generated',
            host: TRUSTED_CATALOG[0],
            candidate: {
              type: 'catalog-generated',
              host: TRUSTED_CATALOG[0],
              kind: 'video',
            },
            ranking: [],
          },
          url: url.replace('upos-sz-mirrorali.bilivideo.com', TRUSTED_CATALOG[0]),
        }
      : { ...base.passDecision, url }
  return Object.assign(base, { gate })
}

async function createBlockedFixture(t: TestContext) {
  const base = await createTransportFixture(t)
  const forbiddenUrl = 'https://upos-sz-mirrorcosov.bilivideo.com/upgcxcode/a/b/forbidden.m4s'
  base.routeStub.apply = (url: string): AppliedRouteDecision => ({
    ...base.passDecision,
    url: url === forbiddenUrl ? null : url,
    decision:
      url === forbiddenUrl
        ? {
            action: 'block',
            id: decisionId('blocked-media'),
            reason: 'black',
            routeType: 'root-original',
            host: 'upos-sz-mirrorcosov.bilivideo.com',
            ranking: [],
          }
        : base.passDecision.decision,
  })
  return Object.assign(base, { forbiddenUrl })
}

async function checkBlacklistedNonGETFetchNeverReachesNativeFetch4(t: TestContext): Promise<void> {
  const base = await createBlockedFixture(t)

  const beforeForbidden = base.nativeFetchCalls
  await base.fakeWindow.fetch(base.forbiddenUrl, { method: 'POST' }).then(
    () => {
      throw new Error('blacklisted POST Fetch must reject locally')
    },
    () => undefined,
  )

  assert.strictEqual(
    base.nativeFetchCalls,
    beforeForbidden,
    'blacklisted non-GET Fetch never reaches native fetch',
  )
  const forbiddenXhr = new base.FakeXhr()
  forbiddenXhr.open('POST', base.forbiddenUrl)
  forbiddenXhr.send()
  assert.strictEqual(
    forbiddenXhr.nativeSends,
    0,
    'blacklisted non-GET XHR never reaches native send',
  )
  assert.strictEqual(
    base.transport.snapshot().lastBlocked?.reason,
    'black',
    'local block status retains the reason without a URL',
  )
  const forbiddenRequest = new Request(base.forbiddenUrl, { method: 'POST' })
  await base.fakeWindow.fetch(forbiddenRequest).then(
    () => {
      throw new Error('blacklisted Request object must reject locally')
    },
    () => undefined,
  )
  assert.strictEqual(
    base.nativeFetchCalls,
    beforeForbidden,
    'blacklisted Request object never reaches native fetch',
  )
  const spoofedRequest = new Request(base.forbiddenUrl, { method: 'POST' })
  Object.defineProperty(spoofedRequest, 'href', {
    value: 'https://upos-sz-mirrorali.bilivideo.com/live-bvc/allowed.m4s',
  })
  await base.fakeWindow.fetch(spoofedRequest).then(
    () => {
      throw new Error('forged Request.href must not bypass blocked POST')
    },
    () => undefined,
  )
  assert.strictEqual(
    base.nativeFetchCalls,
    beforeForbidden,
    'Fetch checks the Request internal URL, not a forged href expando',
  )
  base.measurementStub.willGateStartup = () => false
  const converseRequest = new Request(base.passDecision.url ?? '')
  Object.defineProperty(converseRequest, 'href', { value: base.forbiddenUrl })
  await base.fakeWindow.fetch(converseRequest)
  assert.strictEqual(
    base.nativeFetchUrls.at(-1),
    base.passDecision.url,
    'forged forbidden href cannot block an allowed Request',
  )
  const beforeGet = base.nativeFetchCalls
  const spoofedGet = new Request(base.forbiddenUrl)
  Object.defineProperty(spoofedGet, 'href', { value: 'https://httpdns.bilivideo.com/resolve' })
  await assert.rejects(base.fakeWindow.fetch(spoofedGet), /blocked media request/)
  assert.equal(base.nativeFetchCalls, beforeGet, 'forged href cannot bypass a forbidden media GET')
}

async function checkInitMethodOverrideIsPreservedForNativeFetch5(t: TestContext): Promise<void> {
  const base = await createTransportFixture(t)

  base.routeStub.inspectOriginal = (url: string): AppliedRouteDecision => ({
    ...base.passDecision,
    url,
  })
  const overrideRequest = new Request(base.gatedUrl, { method: 'GET' })
  await base.fakeWindow.fetch(overrideRequest, { method: 'POST' })

  assert.strictEqual(
    base.nativeFetchMethods.at(-1),
    'POST',
    'init.method override is preserved for native Fetch',
  )
  assert.strictEqual(
    base.nativeFetchUrls.at(-1),
    base.gatedUrl,
    'non-GET method override is not rewritten as a GET',
  )
  const streamBody = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('stream-ok'))
      controller.close()
    },
  })
  await base.fakeWindow.fetch(
    new Request('https://upos-sz-mirrorali.bilivideo.com/upgcxcode/a/b/stream-body.m4s', {
      method: 'POST',
      body: streamBody,
      duplex: 'half',
    } as RequestInit),
  )
  assert.strictEqual(
    base.streamedRequestBody,
    'stream-ok',
    'normalized POST Request preserves a streaming body',
  )
  base.measurementStub.willGateStartup = () => false
  const xhr = new base.FakeXhr()
  xhr.responseType = 'json'
  xhr.payload = { code: 0, data: { dash: { video: [], audio: [] } } }
  xhr.open('GET', 'https://api.bilibili.com/x/player/wbi/playurl')
  xhr.send()
  void xhr.response
  assert.strictEqual(base.transformed, 1, 'XHR JSON playurl is transformed lazily once')
  assert.strictEqual(
    base.fakeWindow.Worker,
    base.originalWorker,
    'Worker constructor identity is untouched',
  )
  base.transport.dispose()
  class UnpatchableXhr extends base.FakeXhr {}
  Object.defineProperty(UnpatchableXhr.prototype, 'send', {
    value: base.FakeXhr.prototype.send,
    writable: false,
    configurable: true,
  })
  const partialWindow = { fetch: base.nativeFetch, XMLHttpRequest: UnpatchableXhr }
  base.scope.defineGlobal('unsafeWindow', { configurable: true, value: partialWindow })
  const originalPartialOpen = UnpatchableXhr.prototype.open
  const partialTransport = base.scope.own(
    new TransportAdapter(
      base.runtimeSession,
      base.settingsStub,
      base.routeStub,
      base.playurlStub,
      base.measurementStub,
      () => base.now,
      createRuntimeIds(),
      undefined,
      () => base.now,
    ),
  )
  partialTransport.install()
  assert.strictEqual(
    partialTransport.snapshot().hookState,
    'failed',
    'partial hook installation is reported as failed',
  )
  assert.strictEqual(
    partialWindow.fetch,
    base.nativeFetch,
    'partial XHR install failure restores fetch',
  )
  assert.strictEqual(
    UnpatchableXhr.prototype.open,
    originalPartialOpen,
    'partial XHR install failure restores open',
  )
}

async function checkRewrittenRequestPreservesRequestHeaders3(t: TestContext): Promise<void> {
  const base = await createGatedFixture(t)
  const headerRequest = new Request(base.gatedUrl, { headers: { 'x-bilicdn-test': 'kept' } })
  await base.fakeWindow.fetch(headerRequest)

  assert.strictEqual(
    base.nativeFetchHeaders.at(-1),
    'kept',
    'rewritten Request preserves request headers',
  )
  await base.fakeWindow.fetch(new URL(base.gatedUrl))
  assert.strictEqual(
    new URL(base.nativeFetchUrls.at(-1) ?? '').host,
    TRUSTED_CATALOG[0],
    'URL object is normalized before rewrite',
  )
  base.measurementStub.willGateStartup = () => true
  base.gate.ready = false
  const gatedXhr = new base.FakeXhr()
  gatedXhr.open('GET', base.gatedUrl)
  gatedXhr.send()
  assert.strictEqual(gatedXhr.nativeSends, 0, 'async XHR send waits before native dispatch')
  base.gate.release()
  await base.gate.done
  assert.strictEqual(gatedXhr.nativeSends, 1, 'async XHR sends exactly once after preflight')
  assert.strictEqual(
    new URL(gatedXhr.url).host,
    TRUSTED_CATALOG[0],
    'XHR dispatch uses preflight winner',
  )
  base.gate.ready = false
  const abortedXhr = new base.FakeXhr()
  abortedXhr.open('GET', base.gatedUrl)
  abortedXhr.send()
  abortedXhr.abort()
  base.gate.release()
  await base.gate.done
  assert.strictEqual(
    abortedXhr.nativeSends,
    0,
    'XHR abort during preflight never dispatches the website request',
  )
  const finiteTimeoutXhr = new base.FakeXhr()
  base.preflightReason.value = ''
  finiteTimeoutXhr.timeout = 5000
  finiteTimeoutXhr.open('GET', base.gatedUrl)
  finiteTimeoutXhr.send()
  assert.strictEqual(
    finiteTimeoutXhr.nativeSends,
    0,
    'explicit XHR timeout joins the same bounded preflight',
  )
  base.gate.release()
  await base.gate.done
  assert.strictEqual(finiteTimeoutXhr.nativeSends, 1)
  assert.strictEqual(finiteTimeoutXhr.timeout, 5000)
  assert.strictEqual(
    base.preflightReason.value,
    '',
    'XHR timeout no longer generates a skipped-preflight reason',
  )
}

async function checkDisabledModePassesSiteFetchThrough2(t: TestContext): Promise<void> {
  const base = await createBlockedFixture(t)
  await assert.rejects(base.fakeWindow.fetch(base.forbiddenUrl), /blocked media request/)
  assert.equal(base.nativeFetchCalls, 0)
  base.disabled = true
  const response = await base.fakeWindow.fetch(base.forbiddenUrl)
  t.after(() => response.body?.cancel())
  assert.deepEqual(
    base.nativeFetchUrls,
    [base.forbiddenUrl],
    'disabled mode passes site fetch through',
  )
  base.disabled = false
  const gatedUrl = 'https://upos-sz-mirrorali.bilivideo.com/upgcxcode/a/b/gated.m4s'
  const gateControl: { release: () => void; done: Promise<void> } = {
    release: () => undefined,
    done: Promise.resolve(),
  }
  let gateReady = false
  base.measurementStub.willGateStartup = () => true
  base.measurementStub.prepareStartup = () => {
    const done = deferred<void>()
    gateControl.done = done.promise
    gateControl.release = () => {
      gateReady = true
      done.resolve()
    }
    return done.promise
  }
  base.routeStub.apply = (url: string): AppliedRouteDecision =>
    gateReady
      ? {
          ...base.passDecision,
          decision: {
            action: 'rewrite',
            id: decisionId('gated-rewrite'),
            reason: 'preflight',
            routeType: 'catalog-generated',
            host: TRUSTED_CATALOG[0],
            candidate: {
              type: 'catalog-generated',
              host: TRUSTED_CATALOG[0],
              kind: 'video',
            },
            ranking: [],
          },
          url: url.replace('upos-sz-mirrorali.bilivideo.com', TRUSTED_CATALOG[0]),
        }
      : { ...base.passDecision, url }
  const beforeGate = base.nativeFetchCalls
  const gatedFetch = base.fakeWindow.fetch(gatedUrl)
  assert.strictEqual(
    base.nativeFetchCalls,
    beforeGate,
    'Fetch player request waits before native dispatch',
  )
  gateControl.release()
  await gatedFetch
  assert.strictEqual(
    new URL(base.nativeFetchUrls.at(-1) ?? '').host,
    TRUSTED_CATALOG[0],
    'Fetch dispatch uses preflight winner',
  )
  gateReady = false
  const mutableMediaUrl = new URL(gatedUrl)
  const mutableInit: RequestInit = { method: 'GET' }
  const beforeLifecycleGate = base.nativeFetchCalls
  const lifecycleFetch = base.fakeWindow.fetch(mutableMediaUrl, mutableInit)
  assert.strictEqual(
    base.nativeFetchCalls,
    beforeLifecycleGate,
    'generation-switch Fetch waits at the same startup boundary',
  )
  mutableMediaUrl.hostname = 'upos-sz-mirrorcosov.bilivideo.com'
  mutableInit.method = 'POST'
  base.runtimeSession.beginGeneration(false)
  gateControl.release()
  await lifecycleFetch
  assert.strictEqual(
    base.nativeFetchUrls.at(-1),
    gatedUrl,
    'generation-switch Fetch sends the checked URL, not mutated input',
  )
  assert.strictEqual(
    base.nativeFetchMethods.at(-1),
    'GET',
    'generation-switch Fetch sends the checked method, not mutated init',
  )
  const originalInspect = base.routeStub.inspectOriginal
  const staleForbiddenUrl = 'https://upos-sz-mirrorcosov.bilivideo.com/upgcxcode/a/b/stale.m4s'
  base.routeStub.inspectOriginal = (url: string): AppliedRouteDecision =>
    url === staleForbiddenUrl
      ? {
          ...base.passDecision,
          url: null,
          decision: {
            action: 'block',
            id: decisionId('stale-black'),
            reason: 'black',
            routeType: 'root-original',
            host: 'upos-sz-mirrorcosov.bilivideo.com',
            ranking: [],
          },
        }
      : { ...base.passDecision, url }
  gateReady = false
  const beforeStaleForbidden = base.nativeFetchCalls
  const staleForbiddenFetch = base.fakeWindow.fetch(staleForbiddenUrl)
  base.runtimeSession.beginGeneration(false)
  gateControl.release()
  await staleForbiddenFetch.then(
    () => {
      throw new Error('stale generation must still block restricted original')
    },
    () => undefined,
  )
  assert.strictEqual(
    base.nativeFetchCalls,
    beforeStaleForbidden,
    'stale generation cannot dispatch a restricted original media host',
  )
  base.routeStub.inspectOriginal = originalInspect
  const requestInput = new Request(gatedUrl, { method: 'GET' })
  base.measurementStub.willGateStartup = () => false
  await base.fakeWindow.fetch(requestInput)
  assert.strictEqual(
    new URL(base.nativeFetchUrls.at(-1) ?? '').host,
    TRUSTED_CATALOG[0],
    'Fetch Request input dispatch uses the selected host',
  )
}

test('V232 Fetch accepts the returned Promise before headers and does not revoke on rejection', async (t) => {
  const headers = deferred<Response>()
  const base = await createTransportFixture(t, (_, resources) => {
    resources.fakeWindow.fetch = function () {
      assert.equal(this, resources.fakeWindow)
      resources.dispatch.push('native')
      return headers.promise
    }
  })
  const failure = new TypeError('network')
  const result = base.fakeWindow.fetch(base.gatedUrl)
  const immediate = base.dispatch.slice()
  headers.reject(failure)
  await assert.rejects(result, (error) => error === failure)
  assert.deepEqual(immediate, ['start:1', 'native', 'accept:1'])
  assert.deepEqual(base.dispatch, immediate)
  assert.deepEqual(
    base.observations.map((x) => x.outcome),
    ['failure'],
  )
})

test('V232 Fetch releases a synchronous native refusal and preserves the thrown object', async (t) => {
  const failure = new TypeError('refused')
  const base = await createTransportFixture(t, (_, resources) => {
    resources.fakeWindow.fetch = () => {
      resources.dispatch.push('native')
      throw failure
    }
  })
  await assert.rejects(base.fakeWindow.fetch(base.gatedUrl), (error) => error === failure)
  assert.deepEqual(base.dispatch, ['start:1', 'native', 'reject:1'])
  assert.deepEqual(
    base.observations.map((x) => x.outcome),
    ['abort'],
  )
})

test('XHR completion pairs native listeners in order across send and reuse', async (t) => {
  const calls: [string, string, unknown, unknown][] = []
  const base = await createTransportFixture(t, (_, { FakeXhr }) => {
    const proto = FakeXhr.prototype
    for (const key of ['addEventListener', 'removeEventListener'] as const) {
      const original = proto[key]
      proto[key] = function (type, listener, options) {
        calls.push([key, type, listener, options])
        Reflect.apply(original, this, arguments)
      }
    }
  })
  const xhr = new base.FakeXhr()
  for (const media of [true, false]) {
    xhr.open('GET', media ? base.gatedUrl : 'https://www.bilibili.com/')
    calls.length = 0 // Exclude relays installed for the lifetime of the hook.
    xhr.send()
    const types = [
      'readystatechange',
      ...(media ? ['progress'] : []),
      'load',
      'error',
      'timeout',
      'abort',
    ]
    const added = calls.slice(0, types.length)
    assert.deepEqual(
      added.map(([method, type, , options]) => [method, type, options]),
      types.map((type) => ['addEventListener', type, type === 'timeout' ? true : undefined]),
    )
    assert.deepEqual(
      calls.slice(types.length),
      added.map(([, type, listener, options]) => ['removeEventListener', type, listener, options]),
    )
  }
})

test('V232 XHR accepts once after native send returns, never on open or a thrown send', async (t) => {
  const failure = new TypeError('refused')
  let fail = true
  const base = await createTransportFixture(t, (_, resources) => {
    const proto = resources.FakeXhr.prototype
    const send = proto.send
    proto.send = function () {
      resources.dispatch.push('native')
      if (fail) throw failure
      send.call(this)
      resources.dispatch.push('return')
    }
  })
  const xhr = new base.FakeXhr()
  xhr.open('GET', base.gatedUrl)
  xhr.open('GET', base.gatedUrl)
  assert.deepEqual(base.dispatch, [])
  assert.throws(
    () => xhr.send(),
    (error) => error === failure,
  )
  assert.deepEqual(base.dispatch, ['start:1', 'native', 'reject:1'])
  fail = false
  xhr.open('GET', base.gatedUrl)
  xhr.send()
  assert.equal(xhr.nativeSends, 1)
  assert.deepEqual(base.dispatch.slice(3), ['start:2', 'native', 'return', 'accept:2'])
})

test('V232 XHR releases only the obsolete dispatch when request start reopens and sends', async (t) => {
  const base = await createTransportFixture(t)
  const xhr = new base.FakeXhr()
  const started = base.routeStub.requestStarted
  base.routeStub.requestStarted = (request) => {
    started(request)
    if (request.dispatchSequence === 1) {
      xhr.open('GET', base.gatedUrl)
      xhr.send()
    }
  }
  xhr.open('GET', base.gatedUrl)
  xhr.send()
  assert.equal(xhr.nativeSends, 1)
  assert.deepEqual(base.dispatch, ['start:1', 'start:2', 'accept:2', 'reject:1'])
})

for (const api of ['Fetch', 'XHR']) {
  test(`V232 ${api} rejects a dispatch revoked by the last fixed policy read`, async (t) => {
    const base = await createTransportFixture(t)
    const settings = base.settingsStub.get
    base.settingsStub.get = () => ({
      ...settings(),
      fixedHost: base.dispatch.length ? TRUSTED_CATALOG[0] : null,
    })
    if (api === 'Fetch') {
      await assert.rejects(base.fakeWindow.fetch(base.gatedUrl), /host-lock/)
      assert.equal(base.nativeFetchCalls, 0)
    } else {
      const xhr = new base.FakeXhr()
      xhr.open('GET', base.gatedUrl)
      xhr.send()
      assert.equal(xhr.nativeSends, 0)
    }
    assert.deepEqual(base.dispatch, ['start:1', 'reject:1'])
  })
}

test('Fetch and XHR hook assignments are verified [1]', { timeout: 5000 }, async (t) => {
  const base = await createTransportFixture(t)
  const state = base.transport.snapshot()
  assert.equal(state.hookState, 'installed')
  assert.equal(state.fetchInstalled, true)
  assert.equal(state.xhrInstalled, true)
})

test('failed XHR hook installation rolls back Fetch and keeps native XHR descriptors', async (t) => {
  let nativeDescriptors: PropertyDescriptorMap = {}
  const base = await createTransportFixture(t, (prototype) => {
    Object.defineProperty(prototype, 'open', { writable: false, configurable: false })
    nativeDescriptors = Object.getOwnPropertyDescriptors(prototype)
  })
  const state = base.transport.snapshot()
  assert.equal(state.hookState, 'failed')
  assert.equal(state.hookReason, 'xhr-install-unavailable')
  assert.equal(state.fetchInstalled, false)
  assert.equal(state.xhrInstalled, false)
  assert.equal(base.fakeWindow.fetch, base.nativeFetch)
  assert.deepEqual(Object.getOwnPropertyDescriptors(base.FakeXhr.prototype), nativeDescriptors)
})

for (const key of ['readyState', 'response', 'responseText']) {
  test(`V2227 locked XHR ${key} rolls back the incomplete transport installation`, async (t) => {
    let before: PropertyDescriptorMap = {}
    const base = await createTransportFixture(t, (proto) => {
      Object.defineProperty(proto, key, { configurable: false })
      before = Object.getOwnPropertyDescriptors(proto)
    })
    assert.equal(base.transport.snapshot().hookState, 'failed')
    assert.equal(base.fakeWindow.fetch, base.nativeFetch)
    assert.deepEqual(Object.getOwnPropertyDescriptors(base.FakeXhr.prototype), before)
  })
}

for (const key of ['send', 'responseText']) {
  test(`V2227 missing native XHR ${key} prevents a successful installation`, async (t) => {
    const base = await createTransportFixture(t, (proto) => {
      assert.ok(Reflect.deleteProperty(proto, key))
    })
    assert.equal(base.transport.snapshot().hookState, 'failed')
    assert.equal(base.fakeWindow.fetch, base.nativeFetch)
    assert.equal(Object.hasOwn(base.FakeXhr.prototype, key), false)
  })
}

for (const transport of ['Fetch', 'XHR']) {
  test(`V2227 ${transport} background observation rejection preserves the caller result`, async (t) => {
    const base = await createTransportFixture(t)
    let observed = 0
    base.routeStub.observe = async () => {
      observed++
      throw Error('controlled unconfirmed evidence')
    }
    if (transport === 'Fetch') {
      const response = await base.fakeWindow.fetch(base.gatedUrl)
      assert.equal(response.status, 206)
      await response.body!.cancel('caller')
      assert.equal(base.cancelReason, 'caller')
    } else {
      const xhr = new base.FakeXhr()
      xhr.open('GET', base.gatedUrl)
      xhr.send()
      assert.equal(xhr.nativeSends, 1)
      assert.equal(xhr.status, 200)
    }
    await new Promise<void>((resolve) => setImmediate(resolve))
    assert.equal(observed, 1)
  })
}

test('bodyless media Fetch returns the original response and settles its HTTP failure once', async (t) => {
  const response = new Response(null, { status: 503 })
  const base = await createTransportFixture(t, (_, resources) => {
    resources.fakeWindow.fetch = async () => response
  })
  assert.equal(await base.fakeWindow.fetch(base.gatedUrl), response)
  assert.deepEqual(
    base.observations.map(({ outcome, failureKind, status, bytes, timingBasis }) => [
      outcome,
      failureKind,
      status,
      bytes,
      timingBasis,
    ]),
    [['failure', 'http-5xx', 503, 0, 'fetch-consumer']],
  )
})

test('managed Fetch uses one response reader and reports caller cancellation once', async (t) => {
  const base = await createTransportFixture(t)
  const mediaResponse = await base.fakeWindow.fetch(base.passDecision.url ?? '')
  const firstIntercept = base.transport.snapshot().lastMediaRequest
  assert.ok(
    firstIntercept?.hookEntered &&
      firstIntercept.mediaRecognized &&
      firstIntercept.nativeCalled &&
      firstIntercept.responseObserved,
    'interception stages distinguish hook entry, media recognition, native invocation and response',
  )
  const mediaReader = mediaResponse.body?.getReader()
  assert.ok(mediaReader, 'fetch wrapper returns a readable body')
  base.scope.defer(async () => {
    try {
      await mediaReader.cancel()
    } finally {
      mediaReader.releaseLock()
    }
  })
  const chunk = await mediaReader.read()
  assert.equal(chunk.value?.byteLength, 70 * 1024)
  const reason = { origin: 'caller' }
  await mediaReader.cancel(reason)
  assert.equal(base.cancelReason, reason)
  assert.equal(base.readerAcquisitions, 1)
  assert.equal(base.observations.length, 1, 'cancel settles exactly one observation')
  assert.strictEqual(base.observations[0]?.outcome, 'abort')
  assert.strictEqual(
    base.observations.at(-1)?.finalHost,
    null,
    'empty response URL never invents a response host',
  )
})

async function queuedFetch(
  t: TestContext,
  cancel: (reason: unknown) => void | Promise<void> = () => {},
) {
  let native!: ReadableStreamDefaultController<Uint8Array>
  let signal!: AbortSignal
  const abort = new AbortController()
  const source = new ReadableStream<Uint8Array>({
    start(controller) {
      native = controller
      controller.enqueue(new Uint8Array(70 * 1024))
    },
    cancel,
  })
  const base = await createTransportFixture(t, (_, resources) => {
    resources.fakeWindow.fetch = async (input, init) => {
      if (signal) return resources.nativeFetch(input, init)
      assert.ok(input instanceof Request)
      signal = input.signal
      return new Response(source, { status: 206 })
    }
  })
  const beforeSend = base.transport.captureSegmentWindow()
  const response = await base.fakeWindow.fetch(base.gatedUrl, { signal: abort.signal })
  assert.equal(beforeSend?.(), false)
  await nextTurn()
  assert.equal(source.locked, true)
  assert.equal(native.desiredSize, 1, 'the first chunk has left the native queue')
  assert.equal(response.bodyUsed, false)
  const noSegment = base.transport.captureSegmentWindow()
  assert.ok(noSegment && noSegment())
  assert.equal(base.observations.length, 0)
  return { base, response, abort, signal, native, noSegment }
}

test('V241 Fetch observes queued abort without another consumer read', async (t) => {
  const { base, response, abort, signal, native, noSegment } = await queuedFetch(t)
  const reason = { from: 'site' }
  abort.abort(reason)
  await nextTurn()
  assert.equal(signal.reason, reason)
  assert.equal(base.observations.length, 0, 'a signal alone does not confirm native termination')
  native.error(reason)
  await nextTurn()
  assert.equal(noSegment(), true)
  assert.equal(response.bodyUsed, false)
  assert.equal(base.observations[0]?.outcome, 'abort')
  assert.equal(base.observations[0]?.failureKind, undefined)
  await assert.rejects(response.arrayBuffer(), (error) => error === reason)
  assert.equal(base.observations.length, 1)
})

test('V241 Fetch queued body failure keeps the native error and its attribution', async (t) => {
  const { base, response, abort, native, noSegment } = await queuedFetch(t)
  const error = new TypeError('native delivery failed')
  native.error(error)
  await nextTurn()
  assert.equal(noSegment(), true)
  assert.equal(base.observations[0]?.outcome, 'failure')
  assert.equal(base.observations[0]?.failureKind, 'body')
  abort.abort('late')
  await assert.rejects(response.arrayBuffer(), (reason) => reason === error)
  assert.equal(base.observations.length, 1)
})

test('V241 Fetch native close requires consumed EOF to confirm success', async (t) => {
  const { base, response, native, noSegment } = await queuedFetch(t)
  native.close()
  await nextTurn()
  assert.equal(noSegment(), true)
  assert.equal(base.observations.length, 0)
  assert.equal((await response.arrayBuffer()).byteLength, 70 * 1024)
  assert.equal(base.observations.length, 1)
  assert.equal(base.observations[0]?.outcome, 'success')
  assert.equal(base.observations[0]?.bytes, 70 * 1024)
})

test('V241 Fetch pending cancel waits for native rejection and keeps both reasons', async (t) => {
  const done = deferred<void>()
  const reasons: unknown[] = []
  const { base, response, noSegment, abort } = await queuedFetch(t, (reason) => {
    reasons.push(reason)
    return done.promise
  })
  const reason = { from: 'consumer' }
  const failure = new Error('native cleanup failed')
  const cancelled = assert.rejects(response.body!.cancel(reason), (error) => error === failure)
  abort.abort('late')
  await nextTurn()
  assert.equal(noSegment(), true)
  done.reject(failure)
  await cancelled
  assert.equal(noSegment(), true)
  assert.equal(reasons.length, 1)
  assert.equal(reasons[0], reason)
  assert.deepEqual(
    base.observations.map((entry) => entry.outcome),
    ['abort'],
  )
})

test('V241 Fetch concurrent read and reader failure preserve a parallel send', async (t) => {
  const { base, response, native, noSegment, abort } = await queuedFetch(t)
  const second = await base.fakeWindow.fetch(base.gatedUrl)
  const reader = response.body!.getReader()
  base.scope.defer(() => reader.releaseLock())
  assert.equal((await reader.read()).value?.byteLength, 70 * 1024)
  const pending = assert.rejects(reader.read(), (reason) => reason === false)
  abort.abort(false)
  native.error(false)
  await pending
  await nextTurn()
  assert.equal(noSegment(), false)
  assert.equal(base.observations.length, 1)
  assert.equal(base.observations[0]?.outcome, 'abort')
  await second.body!.cancel('other request')
  assert.equal(noSegment(), false)
  assert.equal(base.observations.length, 2)
  assert.notEqual(
    base.observations[0]?.request?.requestId,
    base.observations[1]?.request?.requestId,
  )
})

test('HTTPDNS Fetch uses native dispatch without reading the body', async (t) => {
  const base = await createTransportFixture(t)
  const url = 'https://httpdns.bilivideo.com/resolve'
  const request = new Request(url)
  Object.defineProperty(request, 'href', { value: base.passDecision.url })
  const allowed = await base.fakeWindow.fetch(request)
  t.after(() => allowed.body?.cancel())
  assert.equal(allowed.status, 206)
  assert.deepEqual(base.nativeFetchUrls, [url])
  assert.equal(base.readerAcquisitions, 0)
  assert.deepEqual(base.dispatch, [])
  assert.deepEqual(base.observations, [])
  assert.equal(base.transformed, 0)
})

test('disabled mode passes site fetch through [2]', { timeout: 5000 }, async (t) => {
  await checkDisabledModePassesSiteFetchThrough2(t)
})

test('rewritten Request preserves request headers [3]', { timeout: 5000 }, async (t) => {
  await checkRewrittenRequestPreservesRequestHeaders3(t)
})

test('blacklisted non-GET Fetch never reaches native fetch [4]', { timeout: 5000 }, async (t) => {
  await checkBlacklistedNonGETFetchNeverReachesNativeFetch4(t)
})

test('init.method override is preserved for native Fetch [5]', { timeout: 5000 }, async (t) => {
  await checkInitMethodOverrideIsPreservedForNativeFetch5(t)
})
