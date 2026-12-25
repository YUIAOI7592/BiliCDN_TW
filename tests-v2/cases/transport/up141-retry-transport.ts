import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fixture, media } from '../routing/routing-fixture.ts'
import { testScope } from '../../support/scope.ts'
import { installProgressEvent } from '../../support/progress-event.ts'
import { requestId } from '../../../src-v2/domain/model.ts'
import {
  type RequestContext,
  type TransportObservation,
} from '../../../src-v2/domain/transport-model.ts'
import { TransportAdapter } from '../../../src-v2/adapters/transport/transport.ts'
import { createRuntimeIds } from '../../../src-v2/platform/runtime-ids.ts'
import { SETTINGS_KEY } from '../../../src-v2/state/settings-store.ts'
const first = 'upos-sz-mirroraliov.bilivideo.com'
const alternative = 'upos-sz-mirrorbos.bilivideo.com'

async function routeFixture(
  t: Parameters<typeof testScope>[0],
  {
    suppressed = false,
    verified = true,
    native = false,
    additionalProofs = [],
  }: {
    suppressed?: boolean
    verified?: boolean
    native?: boolean
    additionalProofs?: readonly {
      host: string
      bytes: number
      elapsedMs: number
      ttfbMs: number
    }[]
  } = {},
  existing?: ReturnType<typeof fixture> & { scope: ReturnType<typeof testScope> },
) {
  const scope = existing?.scope ?? testScope(t),
    f = existing ?? fixture(scope)
  await f.settings.update({ considerNativeSources: native })
  const state = f.session.get(),
    original = media('retry', 'video.m4s')
  const rep = f.vault.register({
    generation: state.generation,
    epoch: state.epoch,
    kind: 'video',
    key: 'video',
    height: 1080,
    codec: 'avc',
    bandwidth: 1_000_000,
    urls: [original],
    source: 'trusted-api',
  })!
  const applied = f.routes.apply(original)
  assert.ok(applied.context)
  let request: RequestContext = {
    timingBasis: 'xhr-terminal',
    requestId: requestId('retry-current'),
    generation: state.generation,
    epoch: state.epoch,
    representation: rep,
    authorityRevision: applied.context.authorityRevision,
    routePolicyRevision: f.routes.policyRevision(),
    decisionId: applied.decision.id,
    kind: 'video',
    attributionStatus: 'matched',
    attributionSource: 'exact',
    routeType: 'catalog-generated',
    originalHost: first,
    targetHost: first,
    sourceHost: first,
    playurlHostChanged: false,
    playurlOutput: null,
    hostChanged: false,
    startedAt: f.clock.now(),
  }
  const select = (host: string) => {
    const url = new URL(original)
    url.hostname = host
    const context = f.vault.identity(rep)!
    assert.ok(
      f.routes.commitStartupChoice(
        original,
        {
          host,
          type: 'catalog-generated',
          url: url.href,
          original: false,
          cachedSafeMbps: null,
          context,
        },
        'retry-fixture-owned-route',
      ),
    )
    const output = f.routes.apply(original)
    assert.equal(output.decision.host, host)
    return output
  }
  if (suppressed) scope.defer(f.routes.suppressEarlyRetryEvidence(['retry-past-1', 'retry-past-2']))
  const proofs = [
    { host: alternative, bytes: 256 * 1024, elapsedMs: 100, ttfbMs: 20 },
    ...additionalProofs,
  ]
  for (const [index, proof] of proofs.entries()) {
    const priorApplied = select(proof.host)
    for (const serial of [1, 2]) {
      const past = {
        ...request,
        requestId: requestId(
          index === 0 ? `retry-past-${serial}` : `retry-extra-${index}-${serial}`,
        ),
        decisionId: priorApplied.decision.id,
        targetHost: proof.host,
        startedAt: f.clock.now() - proof.elapsedMs,
      }
      f.routes.requestStarted(past)
      const observation: TransportObservation = {
        timingBasis: 'xhr-terminal',
        ...(verified ? { retryVerifiedBytes: proof.bytes } : {}),
        request: past,
        generation: past.generation,
        epoch: past.epoch,
        decisionId: past.decisionId,
        representation: rep,
        kind: 'video',
        routeType: 'catalog-generated',
        originalHost: first,
        targetHost: proof.host,
        finalHost: proof.host,
        responseUrlMatchesRequest: true,
        streamKey: applied.streamKey,
        status: 206,
        bytes: proof.bytes,
        ttfbMs: proof.ttfbMs,
        elapsedMs: proof.elapsedMs,
        completedAt: f.clock.now(),
        outcome: 'success',
      }
      await f.routes.observe(observation)
    }
  }
  const current = select(first)
  request = { ...request, decisionId: current.decision.id }
  f.routes.requestStarted(request)
  return { ...f, request, original, rep, scope }
}

const slowerProof = {
  host: 'upos-sz-mirroralib.bilivideo.com',
  bytes: 128 * 1024,
  elapsedMs: 200,
  ttfbMs: 20,
}

test('V234 retired retry switch cannot suppress a qualified Catalog XHR', async (t) => {
  const f = await xhrFixture(t)
  f.storage.remote(SETTINGS_KEY, { ...f.settings.get(), earlyRetryEnabled: false })
  const sample = await f.ready(f.open())
  assert.ok(sample, 'a qualified video XHR should still be observed')
  assert.equal(f.routes.earlyRetryRequestCurrent(sample.request), true)
  const permit = f.routes.prepareEarlyRetry(sample.request, alternative, {
    kind: 'video',
    requiredMbps: 2,
    highDemand: false,
  })
  assert.ok(permit)
  assert.equal(f.transport.arm(sample.request.requestId, permit), true)
})

test('V2213 retry route lists every qualified alternative in Catalog order', async (t) => {
  const f = await routeFixture(t, { additionalProofs: [slowerProof] }),
    demand = { kind: 'video' as const, requiredMbps: 2, highDemand: false }
  const alternatives = f.routes.earlyRetryAlternatives(f.request, demand)
  assert.deepEqual(
    alternatives.map((row) => row.host),
    [slowerProof.host, alternative],
  )
  assert.equal(alternatives[0]!.successCount, 2)
  assert.equal(alternatives[1]!.successCount, 2)
  assert.ok(alternatives[0]!.safeMbps < alternatives[1]!.safeMbps)
  assert.ok(Object.isFrozen(alternatives))
  assert.ok(alternatives.every(Object.isFrozen))
})

test('V2213 retry route prepares and claims the selected slower host without re-ranking', async (t) => {
  const f = await routeFixture(t, { additionalProofs: [slowerProof] }),
    demand = { kind: 'video' as const, requiredMbps: 2, highDemand: false }
  const before = f.session.get().affinity
  const permit = f.routes.prepareEarlyRetry(f.request, slowerProof.host, demand)
  assert.ok(permit)
  assert.deepEqual(f.session.get().affinity, before)
  const selected = f.routes.applyEarlyRetry(f.original, permit)
  assert.ok(selected)
  assert.equal(new URL(selected.url!).hostname, slowerProof.host)
  assert.notEqual(before?.decisionId, selected.decision.id, 'dispatch must commit a new decision')
  assert.deepEqual(f.session.get().affinity, before)
  const retry = {
    ...f.request,
    requestId: requestId('retry-slower-selected'),
    targetHost: slowerProof.host,
    decisionId: selected.decision.id,
  }
  f.routes.requestStarted(retry)
  assert.equal(f.routes.acceptEarlyRetry(permit, retry), true)
  assert.deepEqual(f.session.get().affinity, {
    type: 'catalog-generated',
    host: slowerProof.host,
    confirmedAt: f.clock.now(),
    decisionId: selected.decision.id,
    representation: f.rep,
  })
  assert.equal(f.routes.acceptEarlyRetry(permit, retry), false)
})

test('V2213 retry route cannot substitute a different host after selected proof is revoked', async (t) => {
  const f = await routeFixture(t, { additionalProofs: [slowerProof] }),
    demand = { kind: 'video' as const, requiredMbps: 2, highDemand: false }
  const permit = f.routes.prepareEarlyRetry(f.request, slowerProof.host, demand)
  assert.ok(permit)
  const before = f.session.get().affinity
  f.vault.invalidate(f.rep, slowerProof.host)
  assert.deepEqual(
    f.routes.earlyRetryAlternatives(f.request, demand).map((row) => row.host),
    [alternative],
  )
  assert.equal(f.routes.applyEarlyRetry(f.original, permit), null)
  assert.deepEqual(f.session.get().affinity, before)
})

test('V2213 retry route refuses a revoked selected host before preparing a permit', async (t) => {
  const f = await routeFixture(t, { additionalProofs: [slowerProof] }),
    demand = { kind: 'video' as const, requiredMbps: 2, highDemand: false }
  const before = f.session.get().affinity
  f.vault.invalidate(f.rep, slowerProof.host)
  assert.equal(f.routes.prepareEarlyRetry(f.request, slowerProof.host, demand), null)
  assert.ok(f.routes.prepareEarlyRetry(f.request, alternative, demand))
  assert.deepEqual(f.session.get().affinity, before)
})

test('V226 H04: real Catalog proof remains eligible with Native globally enabled', async (t) => {
  const f = await routeFixture(t, { native: true })
  assert.equal(f.routes.isCatalogOnly(), false)
  assert.equal(f.routes.earlyRetryRequestCurrent(f.request), true)
  assert.equal(
    f.routes.earlyRetryAlternatives(f.request, {
      kind: 'video',
      requiredMbps: 2,
      highDemand: false,
    })[0]?.host,
    alternative,
  )
  assert.equal(
    f.routes.earlyRetryRequestCurrent({ ...f.request, routeType: 'native-signed' }),
    false,
  )
})

test('UP141-RETRY expired or policy-revoked route permit cannot be consumed', async (t) => {
  const f = await routeFixture(t)
  const demand = { kind: 'video' as const, requiredMbps: 2, highDemand: false }
  const permit = f.routes.prepareEarlyRetry(f.request, alternative, demand)
  assert.ok(permit)
  await f.clock.advance(2001)
  assert.equal(f.routes.applyEarlyRetry(f.original, permit), null)
  const next = f.routes.prepareEarlyRetry(f.request, alternative, demand)
  assert.ok(next)
  f.routes.invalidateForUserSetting()
  assert.equal(f.routes.applyEarlyRetry(f.original, next), null)
})

test('UP141-RETRY verified alternative evidence expires after 60 seconds', async (t) => {
  const f = await routeFixture(t)
  const demand = { kind: 'video' as const, requiredMbps: 2, highDemand: false }
  assert.equal(f.routes.earlyRetryAlternatives(f.request, demand)[0]?.successCount, 2)
  await f.clock.advance(60001)
  assert.deepEqual(f.routes.earlyRetryAlternatives(f.request, demand), [])
  assert.equal(f.routes.prepareEarlyRetry(f.request, alternative, demand), null)
})

async function xhrFixture(
  t: Parameters<typeof testScope>[0],
  capability:
    | 'normal'
    | 'missing-timeout'
    | 'fixed-timeout'
    | 'throwing-header'
    | 'throwing-timeout-getter' = 'normal',
) {
  const f = await routeFixture(t)
  class NativeEvent extends Event {
    override get isTrusted() {
      return true
    }
  }
  class NativeProgress extends NativeEvent {
    constructor(readonly loaded: number) {
      super('progress')
    }
  }
  class NativeXhr extends EventTarget {
    static nextSend: (() => void) | null = null
    #ready = 0
    #status = 0
    #responseURL = ''
    #timeout = 0
    #sent = false
    #started = 0
    get readyState() {
      return this.#ready
    }
    get status() {
      return this.#status
    }
    get responseURL() {
      return this.#responseURL
    }
    get timeout() {
      return this.#timeout
    }
    set timeout(value: number) {
      void this.#timeout
      const converted = +value
      this.#timeout = Number.isFinite(converted) ? Math.trunc(converted) >>> 0 : 0
      if (this.#sent && this.#timeout > 0 && this.#timeout <= f.clock.now() - this.#started)
        queueMicrotask(() => {
          if (!this.#sent || this.#timeout === 0) return
          this.#sent = false
          this.#ready = 4
          this.#status = 0
          this.#responseURL = ''
          this.nativeTimeouts++
          this.dispatchEvent(new NativeEvent('readystatechange'))
          this.dispatchEvent(new NativeEvent('timeout'))
          this.dispatchEvent(new NativeEvent('loadend'))
        })
    }
    get response() {
      return ''
    }
    get responseText() {
      return ''
    }
    responseType: XMLHttpRequestResponseType = ''
    withCredentials = false
    url = ''
    headers: [string, string][] = []
    nativeSends = 0
    nativeTimeouts = 0
    responseOverride: string | null = null
    contentRange = 'bytes 0-399999/1000000'
    contentLength: string | null = null
    open(_method: string, url: string, _async = true) {
      this.#ready = 1
      this.#status = 0
      this.#responseURL = ''
      this.#sent = false
      this.url = url
      this.headers = []
      this.dispatchEvent(new NativeEvent('readystatechange'))
    }
    send() {
      if (this.#ready !== 1 || this.#sent) throw new DOMException('send state', 'InvalidStateError')
      this.#sent = true
      this.#started = f.clock.now()
      this.nativeSends++
      const callback = NativeXhr.nextSend
      NativeXhr.nextSend = null
      callback?.()
    }
    setRequestHeader(name: string, value: string) {
      this.headers.push([`${name}`, `${value}`])
    }
    getResponseHeader(name: string) {
      if (name.toLowerCase() === 'content-length') return this.contentLength
      return name.toLowerCase() === 'content-range' ? this.contentRange : null
    }
    abort() {
      this.#sent = false
      this.#ready = 0
      this.dispatchEvent(new NativeEvent('abort'))
    }
    progress(loaded: number, trusted = true, status = 206) {
      this.#ready = 3
      this.#status = status
      this.#responseURL = this.responseOverride ?? this.url
      this.dispatchEvent(new NativeEvent('readystatechange'))
      const event = trusted
        ? new NativeProgress(loaded)
        : Object.assign(new Event('progress'), { loaded })
      this.dispatchEvent(event)
    }
    complete(loaded = 400000, status = 206) {
      this.progress(loaded, true, status)
      this.#ready = 4
      this.#sent = false
      this.dispatchEvent(new NativeEvent('load'))
      this.dispatchEvent(new NativeEvent('loadend'))
    }
  }
  const nativeTimeout = Object.getOwnPropertyDescriptor(NativeXhr.prototype, 'timeout')!
  if (capability === 'missing-timeout') Reflect.deleteProperty(NativeXhr.prototype, 'timeout')
  if (capability === 'fixed-timeout')
    Object.defineProperty(NativeXhr.prototype, 'timeout', { ...nativeTimeout, configurable: false })
  if (capability === 'throwing-header')
    Object.defineProperty(NativeXhr.prototype, 'getResponseHeader', {
      configurable: true,
      get() {
        throw Error('host header getter')
      },
    })
  if (capability === 'throwing-timeout-getter')
    Object.defineProperty(NativeXhr.prototype, 'timeout', {
      ...nativeTimeout,
      get() {
        throw Error('host timeout getter')
      },
    })
  const fetches: string[] = []
  const nativeFetch = async (input: RequestInfo | URL): Promise<Response> => {
    fetches.push(input instanceof Request ? input.url : String(input))
    return new Response(null)
  }
  const realm = { XMLHttpRequest: NativeXhr, fetch: nativeFetch }
  f.scope.defineGlobal('unsafeWindow', { configurable: true, value: realm })
  f.scope.defineGlobal('location', {
    configurable: true,
    value: new URL('https://www.bilibili.com/video/BVfixture'),
  })
  f.scope.defineGlobal('document', {
    configurable: true,
    value: { baseURI: 'https://www.bilibili.com/' },
  })
  const transport = f.scope.own(
    new TransportAdapter(
      f.session,
      f.settings,
      f.routes,
      f.adapter,
      {
        willGateStartup: () => false,
        prepareStartup: async () => undefined,
        noteUnpreflighted: () => undefined,
      },
      f.clock.now,
      createRuntimeIds((bytes) => bytes.fill(42)),
      f.routes,
      f.clock.now,
    ),
  )
  transport.install()
  assert.equal(transport.snapshot().hookState, 'installed')
  const open = (range = 'bytes=0-399999') => {
    const xhr = new NativeXhr()
    xhr.open('GET', f.original)
    xhr.setRequestHeader('Range', range)
    xhr.send()
    return xhr
  }
  const ready = async (xhr: NativeXhr) => {
    xhr.progress(1000)
    await f.clock.advance(1600)
    xhr.progress(11000)
    return transport.samples(f.clock.now())[0]!
  }
  const arm = async (xhr: NativeXhr) => {
    const sample = await ready(xhr)
    assert.ok(sample)
    const permit = f.routes.prepareEarlyRetry(sample.request, alternative, {
      kind: 'video',
      requiredMbps: 2,
      highDemand: false,
    })
    assert.ok(permit)
    assert.equal(transport.arm(sample.request.requestId, permit), true)
    return permit
  }
  return {
    ...f,
    NativeXhr,
    nativeTimeout,
    transport,
    open,
    ready,
    arm,
    realm,
    nativeFetch,
    fetches,
  }
}

for (const change of ['epoch', 'generation'] as const)
  test(`V246 XHR: an older ${change} cannot claim the live retry for the same bytes`, async (t) => {
    const f = await xhrFixture(t)
    await f.settings.update({ considerNativeSources: true })
    const stale = new f.NativeXhr()
    stale.open('GET', f.original)
    stale.setRequestHeader('Range', 'Bytes=0-399999')
    const current = change === 'epoch' ? f.session.beginEpoch() : f.session.beginGeneration()
    f.vault.reset(current.generation, current.epoch)
    f.routes.resetEpoch()
    await routeFixture(t, { native: true }, f)
    const xhr = f.open()
    const retry = new f.NativeXhr()
    xhr.addEventListener('timeout', () => {
      stale.send()
      retry.open('GET', f.original)
      retry.setRequestHeader('Range', 'Bytes=0-399999')
      retry.send()
    })
    const permit = await f.arm(xhr)
    await Promise.resolve()
    assert.equal(stale.nativeSends, 1)
    assert.equal(stale.url, f.original)
    assert.deepEqual(stale.headers, [['Range', 'Bytes=0-399999']])
    assert.equal(retry.nativeSends, 1)
    assert.equal(new URL(retry.url).hostname, alternative)
    assert.equal(f.transport.state(permit), 'dispatched')
    retry.complete()
    stale.complete()
    assert.equal(f.transport.state(permit), 'succeeded')
  })

test('V246 XHR: mixed-case byte units retain the exact retry interval', async (t) => {
  const f = await xhrFixture(t)
  const xhr = f.open('Bytes=0-399999')
  xhr.contentRange = 'BYTES 0-399999/1000000'
  const retry = new f.NativeXhr()
  xhr.addEventListener('timeout', () => {
    retry.open('GET', f.original)
    retry.setRequestHeader('Range', 'BYTES=0-399999')
    retry.send()
  })
  const permit = await f.arm(xhr)
  await Promise.resolve()
  assert.equal(f.transport.state(permit), 'dispatched')
  assert.equal(new URL(retry.url).hostname, alternative)
  assert.deepEqual(retry.headers, [['Range', 'BYTES=0-399999']])
  retry.complete()
  assert.equal(f.transport.state(permit), 'succeeded')
})

test('V246 XHR: mixed-case retry cannot claim a shifted interval of equal length', async (t) => {
  const f = await xhrFixture(t)
  const xhr = f.open('BYTES=0-399999')
  const retry = new f.NativeXhr()
  xhr.addEventListener('timeout', () => {
    retry.open('GET', f.original)
    retry.setRequestHeader('Range', 'Bytes=1-400000')
    retry.send()
  })
  const permit = await f.arm(xhr)
  await Promise.resolve()
  assert.equal(f.transport.state(permit), 'timedout')
  assert.equal(retry.nativeSends, 1)
  assert.notEqual(new URL(retry.url).hostname, alternative)
  assert.deepEqual(retry.headers, [['Range', 'Bytes=1-400000']])
  retry.contentRange = 'Bytes 1-400000/1000000'
  retry.complete()
  assert.deepEqual(
    f.transport.observations(permit).map((entry) => entry.state),
    ['timedout'],
  )
})

test('UP141-RETRY native timeout hands matching website retry to alternative only after native send', async (t) => {
  const f = await xhrFixture(t),
    xhr = f.open()
  const events: string[] = []
  f.scope.defer(
    f.routes.subscribe((event) => {
      if (event.type === 'recovery') events.push('recovery')
    }),
  )
  let retry: InstanceType<typeof f.NativeXhr> | undefined
  xhr.addEventListener('timeout', () => {
    retry = f.open()
  })
  const permit = await f.arm(xhr)
  await Promise.resolve()
  assert.equal(xhr.nativeTimeouts, 1)
  assert.ok(retry)
  assert.equal(new URL(retry.url).hostname, alternative)
  assert.equal(retry.nativeSends, 1)
  assert.equal(f.transport.state(permit), 'dispatched')
  assert.equal(xhr.timeout, 0)
  retry.complete()
  await Promise.resolve()
  assert.equal(f.transport.state(permit), 'succeeded')
  assert.deepEqual(
    f.transport.observations(permit).map((row) => row.state),
    ['timedout', 'claimed'],
  )
  assert.deepEqual(events, [])
  assert.equal(
    f.evidence.get(first, 'video')?.samples.some((sample) => sample.failureKind === 'timeout') ??
      false,
    false,
  )
})

test('V233 Range a permitted retry cannot promote an unrelated Catalog alias to a trusted segment', async (t) => {
  const f = await routeFixture(t)
  const permit = f.routes.prepareEarlyRetry(f.request, alternative, {
    kind: 'video',
    requiredMbps: 2,
    highDemand: false,
  })
  assert.ok(permit)
  const alias = new URL(media('retry', 'video.m4s', 'unrelated'))
  alias.hostname = first
  f.vault.registerAlias(f.rep, alias.href)
  assert.equal(f.vault.match(alias.href).source, 'catalog-alias')
  const untrusted = f.routes.applyEarlyRetry(alias.href, permit, true)
  assert.ok(untrusted)
  assert.notEqual(untrusted.mediaRangeEligible, true)
  assert.equal(f.routes.applyEarlyRetry(f.original, permit, true)?.mediaRangeEligible, true)
})

test('V233 Range If-Range keeps a matching website retry outside segment avoidance', async (t) => {
  const f = await xhrFixture(t)
  const xhr = f.open()
  const retry = new f.NativeXhr()
  xhr.addEventListener('timeout', () => {
    retry.open('GET', f.original)
    retry.setRequestHeader('Range', 'bytes=0-399999')
    retry.setRequestHeader('If-Range', '"fixture"')
    retry.send()
  })
  const permit = await f.arm(xhr)
  await Promise.resolve()
  assert.equal(f.transport.state(permit), 'dispatched')
  assert.equal(new URL(retry.url).hostname, alternative)
  assert.notEqual(f.routes.latestRequested('video')?.mediaRangeEligible, true)
  retry.contentLength = '1000000'
  retry.complete(1000000, 200)
  assert.deepEqual(f.routes.snapshot().mediaRanges ?? [], [])
})

for (const status of [200, 206]) {
  test(`V233 Range authorized website early retry rejects invalid ${status} credit and avoids the accepted host`, async (t) => {
    const f = await xhrFixture(t)
    const xhr = f.open()
    let retry: InstanceType<typeof f.NativeXhr> | undefined
    xhr.addEventListener('timeout', () => {
      retry = f.open()
    })
    const permit = await f.arm(xhr)
    await Promise.resolve()
    assert.ok(retry)
    assert.equal(f.transport.state(permit), 'dispatched')
    assert.equal(new URL(retry.url).hostname, alternative)
    const before = f.evidence.get(alternative, 'video')?.samples
    const received = status === 200 ? 1000000 : 400000
    retry.contentLength = String(received)
    retry.contentRange = 'bytes 1-400000/1000000'
    retry.progress(1000, true, status)
    assert.equal(
      f.routes.snapshot().mediaRanges?.[0]?.issue,
      status === 200 ? 'oversized' : 'outside-range',
    )
    await f.clock.advance(100)
    retry.complete(received, status)
    await new Promise<void>((resolve) => setImmediate(resolve))
    assert.equal(f.transport.state(permit), 'failed')
    assert.deepEqual(f.evidence.get(alternative, 'video')?.samples, before)
    assert.equal(retry.nativeSends, 1)
    assert.notEqual(new URL(f.open().url).hostname, alternative)
  })
}

for (const timeout of [0, 1, 13000]) {
  test(`V2212 retry qualification: website timeout ${timeout} preserves the existing eligibility boundary`, async (t) => {
    const f = await xhrFixture(t),
      xhr = new f.NativeXhr()
    xhr.open('GET', f.original)
    xhr.timeout = timeout
    xhr.setRequestHeader('Range', 'bytes=0-399999')
    xhr.send()
    await f.ready(xhr)
    const samples = f.transport.samples(f.clock.now())
    assert.equal(samples.length, timeout === 0 ? 1 : 0)
    if (timeout === 0) {
      assert.equal(samples[0]!.request.kind, 'video')
      assert.equal(samples[0]!.request.routeType, 'catalog-generated')
      assert.equal(samples[0]!.loadedBytes, 11000)
      assert.equal(samples[0]!.recentBytesPerSec, 6250)
    }
    assert.equal(xhr.timeout, timeout)
    assert.equal(xhr.nativeSends, 1)
    assert.equal(xhr.nativeTimeouts, 0, 'qualification itself does not request a timeout')
  })
}

for (const exclusion of [
  'sync',
  'post',
  'no-range',
  'open-range',
  'multi-range',
  'audio',
  'status-200',
  'disabled',
] as const) {
  test(`V2212 retry qualification: zero timeout still respects ${exclusion}`, async (t) => {
    const f = await xhrFixture(t)
    installProgressEvent(f.scope)
    if (exclusion === 'disabled') await f.settings.update({ disabled: true })
    let url = f.original
    if (exclusion === 'audio') {
      url = media('retry', 'audio.m4s')
      const state = f.session.get()
      f.vault.register({
        generation: state.generation,
        epoch: state.epoch,
        kind: 'audio',
        key: 'audio',
        height: 0,
        codec: 'other',
        bandwidth: 128000,
        urls: [url],
        source: 'trusted-api',
      })
    }
    const xhr = new f.NativeXhr()
    xhr.open(exclusion === 'post' ? 'POST' : 'GET', url, exclusion !== 'sync')
    if (exclusion !== 'no-range')
      xhr.setRequestHeader(
        'Range',
        exclusion === 'open-range'
          ? 'bytes=0-'
          : exclusion === 'multi-range'
            ? 'bytes=0-10,20-30'
            : 'bytes=0-399999',
      )
    xhr.send()
    xhr.progress(1000, true, exclusion === 'status-200' ? 200 : 206)
    f.clock.advance(1600)
    xhr.progress(11000, true, exclusion === 'status-200' ? 200 : 206)
    const samples = f.transport.samples(f.clock.now())
    assert.deepEqual(samples, [])
    assert.equal(xhr.timeout, 0)
    assert.equal(
      xhr.nativeSends,
      exclusion === 'post' ? 0 : 1,
      'Catalog-only non-GET rejection preserves the existing native-send boundary',
    )
    assert.equal(xhr.nativeTimeouts, 0)
    await Promise.resolve()
  })
}

test('UP141-RETRY same-value website timeout write revokes lease and survives cancellation', async (t) => {
  const f = await xhrFixture(t),
    xhr = f.open(),
    sample = await f.ready(xhr)
  const permit = f.routes.prepareEarlyRetry(sample.request, alternative, {
    kind: 'video',
    requiredMbps: 2,
    highDemand: false,
  })!
  assert.equal(f.transport.arm(sample.request.requestId, permit), true)
  const written = xhr.timeout
  xhr.timeout = written
  f.transport.cancel(permit)
  assert.equal(xhr.timeout, written)
  assert.equal(f.transport.state(permit), 'expired')
  await Promise.resolve()
})

test('UP141-RETRY timeout reuse restores zero before next open and keeps one native send per request', async (t) => {
  const f = await xhrFixture(t),
    xhr = f.open()
  xhr.addEventListener('timeout', () => {
    xhr.open('GET', f.original)
    assert.equal(xhr.timeout, 0)
    xhr.setRequestHeader('Range', 'bytes=0-399999')
    xhr.send()
  })
  const permit = await f.arm(xhr)
  await Promise.resolve()
  assert.equal(xhr.nativeSends, 2)
  assert.equal(f.transport.state(permit), 'dispatched')
  assert.equal(xhr.timeout, 0)
})

test('UP141-RETRY synthetic progress and malformed Content-Range cannot authorize early timeout', async (t) => {
  const f = await xhrFixture(t),
    xhr = f.open()
  xhr.progress(50000, false)
  await f.clock.advance(1600)
  const samples = f.transport.samples(f.clock.now())
  assert.equal(samples.length, 1)
  assert.equal(samples[0]!.loadedBytes, 0)
  assert.equal(samples[0]!.recentBytesPerSec, null)
  xhr.contentRange = 'bytes 1-399999/1000000'
  assert.deepEqual(f.transport.samples(f.clock.now()), [])
  assert.equal(xhr.timeout, 0)
})

test('V233 Range confirmed offset cannot be repaired by later progress to arm early retry', async (t) => {
  const f = await xhrFixture(t)
  const xhr = f.open()
  xhr.contentRange = 'bytes 1-400000/1000000'
  xhr.progress(5000)
  assert.equal(f.routes.snapshot().mediaRanges?.[0]?.issue, 'outside-range')
  xhr.contentRange = 'bytes 0-399999/1000000'
  await f.clock.advance(1600)
  xhr.progress(10000)
  assert.deepEqual(f.transport.samples(f.clock.now()), [])
  assert.equal(xhr.timeout, 0)
  assert.equal(xhr.nativeSends, 1)
  xhr.complete()
  await new Promise<void>((resolve) => setImmediate(resolve))
  assert.equal(f.evidence.get(first, 'video'), null)
})

test('UP141-RETRY timeout setter preserves native brand and performs user conversion once', async (t) => {
  const f = await xhrFixture(t),
    xhr = new f.NativeXhr()
  const wrapped = Object.getOwnPropertyDescriptor(f.NativeXhr.prototype, 'timeout')!
  assert.throws(() => wrapped.get!.call({}), TypeError)
  assert.throws(() => wrapped.set!.call({}, 1), TypeError)
  let conversions = 0
  wrapped.set!.call(xhr, {
    valueOf() {
      conversions++
      return 7
    },
  })
  assert.equal(conversions, 1)
  assert.equal(xhr.timeout, 7)
  const failure = Error('conversion')
  assert.throws(
    () =>
      wrapped.set!.call(xhr, {
        valueOf() {
          throw failure
        },
      }),
    (error) => error === failure,
  )
  assert.equal(xhr.timeout, 7)
  f.transport.dispose()
  assert.equal(
    Object.getOwnPropertyDescriptor(f.NativeXhr.prototype, 'timeout')?.set,
    f.nativeTimeout.set,
  )
})

test('UP141-RETRY sub250ms progress keeps rate sample bytes paired with their original time', async (t) => {
  const f = await xhrFixture(t),
    xhr = f.open()
  xhr.progress(0)
  for (let i = 1; i <= 20; i++) {
    await f.clock.advance(50)
    xhr.progress(i * 10000)
  }
  const sample = f.transport.samples(f.clock.now())[0]!
  assert.equal(sample.loadedBytes, 200000)
  assert.equal(sample.recentBytesPerSec, 200000)
})

test('UP141-RETRY native timeout brand errors precede bookkeeping and argument conversion', async (t) => {
  const f = await xhrFixture(t)
  const setter = Object.getOwnPropertyDescriptor(f.NativeXhr.prototype, 'timeout')!.set!
  const error = (fn: () => void) => {
    try {
      fn()
      return null
    } catch (value) {
      const e = value as Error
      return { name: e.name, message: e.message }
    }
  }
  for (const receiver of [1, null, {}]) {
    let conversions = 0
    const value = {
      valueOf() {
        conversions++
        return 5
      },
    }
    assert.deepEqual(
      error(() => setter.call(receiver, value)),
      error(() => f.nativeTimeout.set!.call(receiver, value)),
    )
    assert.equal(conversions, 0)
  }
})

test('UP141-RETRY tool-owned suppression excludes controlled successes from private alternative ledger', async (t) => {
  const f = await routeFixture(t, { suppressed: true })
  assert.equal(f.evidence.get(alternative, 'video')?.samples.length, 2)
  assert.deepEqual(
    f.routes.earlyRetryAlternatives(f.request, {
      kind: 'video',
      requiredMbps: 2,
      highDemand: false,
    }),
    [],
  )
  assert.throws(
    () => f.routes.suppressEarlyRetryEvidence(Array.from({ length: 33 }, (_, i) => `scope-${i}`)),
    RangeError,
  )
})

test('UP141-RETRY exact response path and query must match before timeout can be armed', async (t) => {
  const f = await xhrFixture(t),
    xhr = f.open()
  xhr.responseOverride = xhr.url.replace('video.m4s', 'different.m4s')
  xhr.progress(1000)
  await f.clock.advance(1600)
  xhr.progress(2000)
  assert.deepEqual(f.transport.samples(f.clock.now()), [])
  xhr.responseOverride = xhr.url + '&extra=query'
  xhr.progress(3000)
  assert.deepEqual(f.transport.samples(f.clock.now()), [])
  assert.equal(xhr.timeout, 0)
})

test('UP141-RETRY invalid trusted progress after arm restores owned timeout before removing tracking', async (t) => {
  const f = await xhrFixture(t),
    xhr = f.open(),
    sample = await f.ready(xhr)
  const permit = f.routes.prepareEarlyRetry(sample.request, alternative, {
    kind: 'video',
    requiredMbps: 2,
    highDemand: false,
  })!
  assert.equal(f.transport.arm(sample.request.requestId, permit), true)
  xhr.progress(500000)
  assert.equal(xhr.timeout, 0)
  assert.equal(f.transport.state(permit), 'failed')
  await Promise.resolve()
  assert.equal(xhr.nativeTimeouts, 0)
})

test('UP141-RETRY native send reentry cannot reuse the same permit for two requests', async (t) => {
  const f = await xhrFixture(t),
    xhr = f.open()
  let outer: InstanceType<typeof f.NativeXhr> | undefined,
    nested: InstanceType<typeof f.NativeXhr> | undefined
  xhr.addEventListener('timeout', () => {
    f.NativeXhr.nextSend = () => {
      nested = f.open()
    }
    outer = f.open()
  })
  await f.arm(xhr)
  await Promise.resolve()
  assert.ok(outer && nested)
  assert.equal(new URL(outer.url).hostname, alternative)
  assert.equal(new URL(nested.url).hostname, first)
  assert.equal(outer.nativeSends, 1)
  assert.equal(nested.nativeSends, 1)
})

test('UP141-RETRY post-send route listener failure never changes native successful send return', async (t) => {
  const f = await xhrFixture(t),
    xhr = f.open(),
    expected = Error('observer')
  let observed = 0
  f.scope.defer(
    f.routes.subscribe((event) => {
      if (event.type === 'route-decision' && event.decision.reason === 'early-retry') {
        observed++
        throw expected
      }
    }),
  )
  let retry: InstanceType<typeof f.NativeXhr> | undefined, error: unknown
  xhr.addEventListener('timeout', () => {
    try {
      retry = f.open()
    } catch (value) {
      error = value
    }
  })
  await f.arm(xhr)
  await Promise.resolve()
  assert.equal(observed, 1, 'the throwing listener actually executes after accepted retry dispatch')
  assert.equal(error, undefined)
  assert.equal(retry?.nativeSends, 1)
})

for (const capability of ['missing-timeout', 'fixed-timeout', 'throwing-header'] as const) {
  test(`UP141-RETRY optional capability ${capability} leaves ordinary Fetch and XHR hooks installed`, async (t) => {
    const f = await xhrFixture(t, capability),
      xhr = f.open()
    assert.equal(f.transport.snapshot().hookState, 'installed')
    assert.equal(xhr.nativeSends, 1)
    assert.equal(new URL(xhr.url).hostname, first, 'ordinary XHR rewriting remains installed')
    assert.notEqual(f.realm.fetch, f.nativeFetch)
    const response = await f.realm.fetch(f.original)
    assert.equal(response.status, 200)
    assert.equal(f.fetches.length, 1)
    assert.equal(
      new URL(f.fetches[0]!).hostname,
      first,
      'ordinary Fetch rewriting remains installed',
    )
    assert.deepEqual(f.transport.samples(f.clock.now()), [])
  })
}

test('UP141-RETRY timeout conversion reopen then throw cannot leak old script deadline', async (t) => {
  const f = await xhrFixture(t),
    xhr = f.open(),
    sample = await f.ready(xhr)
  const permit = f.routes.prepareEarlyRetry(sample.request, alternative, {
    kind: 'video',
    requiredMbps: 2,
    highDemand: false,
  })!
  assert.equal(f.transport.arm(sample.request.requestId, permit), true)
  const failure = Error('conversion reopen')
  const setter = Object.getOwnPropertyDescriptor(f.NativeXhr.prototype, 'timeout')!.set!
  assert.throws(
    () =>
      setter.call(xhr, {
        valueOf() {
          xhr.open('GET', f.original)
          xhr.setRequestHeader('Range', 'bytes=0-399999')
          xhr.send()
          throw failure
        },
      }),
    (error) => error === failure,
  )
  assert.equal(xhr.timeout, 0)
})

test('UP141-RETRY restoring hooks preserves a replacement getter that retained our timeout setter', async (t) => {
  const f = await xhrFixture(t)
  const descriptor = Object.getOwnPropertyDescriptor(f.NativeXhr.prototype, 'timeout')!
  const getter = function () {
    return 11
  }
  Object.defineProperty(f.NativeXhr.prototype, 'timeout', { ...descriptor, get: getter })
  f.transport.dispose()
  assert.equal(Object.getOwnPropertyDescriptor(f.NativeXhr.prototype, 'timeout')?.get, getter)
})

test('UP141-RETRY off-mode timeout assignment delegates native setter without extra getter reads', async (t) => {
  const f = await xhrFixture(t, 'throwing-timeout-getter')
  await f.settings.update({ disabled: true })
  const xhr = new f.NativeXhr()
  assert.doesNotThrow(() => {
    xhr.timeout = 7
  })
  assert.equal(f.nativeTimeout.get!.call(xhr), 7)
})

test('UP141-RETRY passive byte counts without verified native range bytes cannot qualify alternatives', async (t) => {
  const f = await routeFixture(t, { verified: false })
  assert.deepEqual(
    f.routes.earlyRetryAlternatives(f.request, {
      kind: 'video',
      requiredMbps: 2,
      highDemand: false,
    }),
    [],
  )
})

test('UP141-RETRY synthetic timeout and load cannot become native retry handoff evidence', async (t) => {
  const f = await xhrFixture(t),
    xhr = f.open(),
    sample = await f.ready(xhr)
  const permit = f.routes.prepareEarlyRetry(sample.request, alternative, {
    kind: 'video',
    requiredMbps: 2,
    highDemand: false,
  })!
  assert.equal(f.transport.arm(sample.request.requestId, permit), true)
  xhr.dispatchEvent(new Event('timeout'))
  assert.equal(f.transport.state(permit), 'pending')
  assert.equal(xhr.timeout, 1600)
  let retry: InstanceType<typeof f.NativeXhr> | undefined
  xhr.addEventListener('timeout', (event) => {
    if (event.isTrusted) retry = f.open()
  })
  await Promise.resolve()
  assert.ok(retry)
  retry.dispatchEvent(new Event('load'))
  assert.equal(f.transport.state(permit), 'dispatched')
  retry.complete()
  assert.equal(f.transport.state(permit), 'succeeded')
})

for (const mode of ['synthetic-terminal', 'synthetic-bytes', 'native'] as const) {
  test(`V2211 ordinary XHR ${mode} has independent native circuit proof with positive timeout`, async (t) => {
    const f = await xhrFixture(t)
    const observations: TransportObservation[] = [],
      observe = f.routes.observe.bind(f.routes)
    f.routes.observe = async (observation) => {
      observations.push(observation)
      await observe(observation)
    }
    // Keep this ordinary event-credit contract outside the closed Range observation path.
    const xhr = f.open(mode === 'synthetic-terminal' ? 'bytes=0-' : 'bytes=0-399999')
    xhr.timeout = 19000
    xhr.progress(1)
    f.clock.advance(100)
    if (mode === 'native') xhr.complete()
    else {
      xhr.progress(400000, false)
      if (mode === 'synthetic-terminal') xhr.dispatchEvent(new Event('load'))
      else xhr.complete(1)
    }
    assert.equal(observations.length, 1)
    assert.equal(observations[0]!.circuitVerified, mode === 'native')
    assert.equal(xhr.timeout, 19000)
    assert.equal(xhr.nativeSends, 1)
  })
}
