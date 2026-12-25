import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { type TransportObservation } from '../../../src-v2/domain/transport-model.ts'
import { SharedEvidenceStorage } from '../../support/shared-evidence-storage.ts'
import { testScope } from '../../support/scope.ts'
import { prepare, start, finish } from '../../support/route-dispatch.ts'
import { dash, fixture, media } from './routing-fixture.ts'

const bytes = 512 * 1024
const a = 'a'.repeat(64)
const b = 'b'.repeat(64)
const basisFetch = 'fetch-consumer'
const basisXhr = 'xhr-terminal'
type Basis = typeof basisFetch | typeof basisXhr
async function scene(
  t: TestContext,
  basis: Basis = basisFetch,
  rate = 2,
  grouped = true,
  native = false,
) {
  const scope = testScope(t)
  const f = fixture(scope, new SharedEvidenceStorage(), true)
  const network = f.network!
  if (grouped) assert.ok(network.select(a))
  const url = media('241/001', 'video.m4s')
  const audio = media('241/001', 'audio.m4s')
  const info = dash(url)
  const next = TRUSTED_CATALOG[2]
  if (native) {
    await f.settings.update({ considerNativeSources: true })
    info.data.dash.video[0]!.backup_url.push(url.replace(new URL(url).hostname, next))
  }
  f.adapter.transform({
    code: 0,
    data: {
      dash: {
        video: info.data.dash.video,
        audio: [
          { id: 30280, codecs: 'mp4a.40.2', bandwidth: 192000, base_url: audio, backup_url: [] },
        ],
      },
    },
  })
  f.routes.observePlaybackRate(rate)
  for (const n of [1, 2]) await finish(f, start(f, url, n))
  const old = f.session.get().affinity!
  assert.ok(old)
  assert.notEqual(next, old.host)
  let serial = 2
  const sample = async (host: string, mbps: number, timingBasis = basis) => {
    f.clock.advance(1)
    await f.evidence.record(host, 'video', {
      requestId: 'seek-' + ++serial,
      at: f.clock.now(),
      source: 'transport',
      outcome: 'success',
      throughputMbps: mbps,
      ttfbMs: 10,
      failureKind: null,
      bytes: mbps * 125000,
      elapsedMs: 1000,
      timingBasis,
    })
  }
  for (const host of [old.host, next])
    for (const _ of [1, 2]) await sample(host, host === next ? 20 : 3)
  f.routes.observePlaybackFacts(null)
  const offer = (current = () => true, actualRate = rate) =>
    f.routes.offerSeekRoute({ rate: actualRate, current })
  const dispatch = () => start(f, url, ++serial, 'video', basis, bytes, true)
  const pending = () => prepare(f, url, ++serial, 'video', basis, bytes, true)
  const response = (work: ReturnType<typeof start>, patch: Partial<TransportObservation> = {}) => {
    f.clock.advance(100)
    const r = work.request
    return f.routes.observe({
      ...r,
      request: r,
      status: 206,
      streamKey: work.applied.streamKey,
      outcome: 'success',
      bytes,
      finalHost: r.targetHost,
      responseUrlMatchesRequest: true,
      speedEligible: true,
      ...(basis === basisXhr && { trustedTerminal: true, circuitVerified: true }),
      elapsedMs: 100,
      ttfbMs: 10,
      completedAt: f.clock.now(),
      ...patch,
    })
  }
  const retained = () => {
    assert.equal(f.routes.snapshot().activePlan?.id, old.decisionId)
    assert.equal(f.session.get().affinity?.host, old.host)
  }
  return {
    ...f,
    network,
    url,
    audio,
    old,
    next,
    dispatch,
    pending,
    offer,
    response,
    retained,
    sample,
  }
}

for (const basis of [basisFetch, basisXhr] as const)
  for (const rate of [1, 2])
    test(`V241 seek route: ${basis} at ${rate}x promotes only the completed trial`, async (t) => {
      const f = await scene(t, basis, rate)
      f.offer()
      f.clock.advance(34)
      assert.equal(f.routes.apply(f.url).decision.host, f.old.host)
      const work = f.pending()
      assert.equal(work.request.targetHost, f.next)
      assert.ok(f.routes.fixedDispatchCurrent(work.request, work.applied))
      f.retained()
      f.routes.dispatchAccepted(work.request)
      f.retained()
      const parallel = f.dispatch()
      assert.equal(parallel.request.targetHost, f.old.host)
      await f.response(work)
      assert.equal(f.routes.snapshot().activePlan?.id, work.request.decisionId)
      assert.equal(f.session.get().affinity?.host, f.next)
      const confirmed = f.session.get().affinity
      await f.response(work)
      assert.equal(f.session.get().affinity, confirmed)
      await f.response(parallel)
      assert.equal(f.session.get().affinity?.host, f.next)
      assert.equal(f.dispatch().request.targetHost, f.next)
    })

for (const [name, patch] of [
  ['abort', { outcome: 'abort' }],
  ['truncated', { bytes: bytes - 1 }],
  ['redirected', { responseUrlMatchesRequest: false }],
  ['untrusted', { trustedTerminal: false }],
  ['no body timing', { ttfbMs: null }],
  ['unverified body size', { circuitVerified: false }],
  ['body error', { outcome: 'failure', status: 0, failureKind: 'body' }],
  ['timeout', { outcome: 'failure', status: 0, failureKind: 'timeout', nativeXhrTimeout: true }],
  ['no content', { status: 204, bytes: 0 }],
  ['unconfirmed full response', { status: 200, mediaRangeIssue: 'unverified-200' }],
] as const)
  test(`V241 seek route: ${name} never promotes the trial`, async (t) => {
    const f = await scene(t, basisXhr)
    f.offer()
    const work = f.dispatch()
    assert.equal(work.request.targetHost, f.next)
    await f.response(work, patch)
    f.retained()
    assert.equal(f.dispatch().request.targetHost, f.old.host)
  })

test('V241 seek route: rejection or a missing result cannot leak into later sends', async (t) => {
  const f = await scene(t)
  f.offer()
  const rejected = f.pending()
  assert.equal(rejected.request.targetHost, f.next)
  f.routes.dispatchRejected(rejected.request)
  await f.response(rejected)
  assert.equal(f.dispatch().request.targetHost, f.old.host)
  f.offer()
  const noResult = f.dispatch()
  assert.equal(noResult.request.targetHost, f.next)
  assert.equal(f.dispatch().request.targetHost, f.old.host)
  f.retained()
})

test('V241 seek route: audio and preview cannot consume an eligible video trial', async (t) => {
  const f = await scene(t)
  f.offer()
  start(f, f.audio, 101, 'audio', basisFetch, bytes, true)
  assert.equal(f.routes.apply(f.url).decision.host, f.old.host)
  const work = f.dispatch()
  assert.equal(work.request.targetHost, f.next)
  await f.response(work)
  assert.equal(f.session.get().affinity?.host, f.next)
})

test('V241 seek route: a short range keeps the original route and reserves the first measurable video transfer', async (t) => {
  const f = await scene(t)
  f.offer()
  const small = start(f, f.url, 85, 'video', basisFetch, 32 * 1024, true)
  assert.equal(small.request.targetHost, f.old.host)
  await f.response(small, { bytes: 32 * 1024, elapsedMs: 4000 })
  f.retained()
  const work = start(f, f.url, 86, 'video', basisFetch, 64 * 1024, true)
  assert.equal(work.request.targetHost, f.next)
  await f.response(work, { bytes: 64 * 1024, elapsedMs: 25 })
  assert.equal(f.session.get().affinity?.host, f.next)
})

test('V241 seek route: ungrouped history cannot authorize a switch', async (t) => {
  const f = await scene(t, basisFetch, 2, false)
  f.offer()
  assert.equal(f.dispatch().request.targetHost, f.old.host)
  f.retained()
})

test('V241 seek route: an unchanged first dispatch consumes the comparison', async (t) => {
  const f = await scene(t)
  f.offer()
  assert.equal(start(f, f.url, 80, 'video', basisXhr, bytes, true).request.targetHost, f.old.host)
  assert.equal(f.dispatch().request.targetHost, f.old.host)
  f.offer()
  assert.equal(f.dispatch().request.targetHost, f.next)
})

for (const event of [
  'landed',
  'changed goal',
  'new group',
  'new drag',
  'changed representation',
  'pre-delivery cancellation',
] as const)
  test(`V241 seek route: rechecks ${event} across the evidence write`, async (t) => {
    const f = await scene(t)
    let pending = true
    let sameGoal = true
    const intent = { rate: 2, current: () => pending, owned: () => sameGoal }
    f.routes.offerSeekRoute(intent)
    const work = f.dispatch()
    assert.equal(work.request.targetHost, f.next)
    if (event === 'pre-delivery cancellation') pending = false
    const saving = f.response(work)
    pending = false
    if (event === 'changed goal') sameGoal = false
    if (event === 'new group') f.network.select(b)
    if (event === 'new drag') f.offer()
    if (event === 'changed representation') {
      const url = media('241/001', 'other.m4s')
      const { generation, epoch } = f.session.get()
      assert.ok(
        f.vault.register({
          generation,
          epoch,
          key: 'other',
          kind: 'video',
          height: 720,
          codec: 'av1',
          bandwidth: 2000000,
          urls: [url],
          source: 'trusted-api',
          refreshTrustedSources: true,
        }),
      )
      start(f, url, 300)
    }
    await saving
    assert.equal(f.session.get().affinity?.host === f.next, event === 'landed')
    assert.equal(f.routes.snapshot().activePlan?.id === work.request.decisionId, event === 'landed')
  })

for (const change of [
  'new drag',
  'network',
  'target',
  'rate',
  'disabled host',
  'authority',
] as const)
  test(`V241 seek route: ${change} revokes a delayed response`, async (t) => {
    const f = await scene(t)
    let valid = true
    f.offer(() => valid)
    const work = f.dispatch()
    assert.equal(work.request.targetHost, f.next)
    if (change === 'network') {
      f.network.select(b)
      f.network.select(a)
    } else if (change === 'new drag') f.offer()
    else if (change === 'target') valid = false
    else if (change === 'rate') f.routes.observePlaybackRate(1)
    else if (change === 'disabled host')
      await f.settings.update({ catalogOverrides: { [f.next]: false } })
    else f.adapter.transform(dash(media('241/001', 'video.m4s', 'renewed')))
    await f.response(work)
    assert.notEqual(f.session.get().affinity?.host, f.next)
    assert.notEqual(f.routes.snapshot().activePlan?.id, work.request.decisionId)
  })

for (const status of [403, 404, 410])
  test(`V241 seek route: a direct Catalog ${status} excludes only the failed trial on that stream`, async (t) => {
    const f = await scene(t)
    f.offer()
    const work = f.dispatch()
    assert.equal(work.request.targetHost, f.next)
    assert.equal(work.request.routeType, 'catalog-generated')
    await f.response(work, { outcome: 'failure', status, bytes: 0 })
    f.retained()
    f.offer()
    assert.equal(f.dispatch().request.targetHost, f.old.host)
    for (const _ of [1, 2]) await f.sample(TRUSTED_CATALOG[3], 21)
    f.offer()
    assert.equal(f.dispatch().request.targetHost, TRUSTED_CATALOG[3])
  })

test('V241 seek route: an invalid Native trial cannot spend the same authorization twice', async (t) => {
  const f = await scene(t, basisFetch, 2, true, true)
  f.offer()
  const work = f.dispatch()
  assert.equal(work.request.targetHost, f.next)
  assert.notEqual(work.request.routeType, 'catalog-generated')
  await f.response(work, {
    status: 403,
    outcome: 'failure',
    failureKind: 'native-invalid',
    bytes: 0,
  })
  f.retained()
  assert.equal(f.vault.isInvalid(work.request.representation!, f.next), true)
  f.offer()
  assert.equal(f.dispatch().request.targetHost, f.old.host)
})

for (const basis of [basisFetch, basisXhr] as const)
  test(`V241 seek route: ${basis} cannot attribute an indirect or untrusted 403`, async (t) => {
    const f = await scene(t, basis)
    f.offer()
    const work = f.dispatch()
    assert.equal(work.request.targetHost, f.next)
    await f.response(work, {
      outcome: 'failure',
      status: 403,
      bytes: 0,
      ...(basis === basisXhr ? { trustedTerminal: false } : { responseUrlMatchesRequest: false }),
    })
    f.offer()
    assert.equal(f.dispatch().request.targetHost, f.next)
    f.retained()
  })

test('V241 seek route: only a later delivery by another host verifies a network failure', async (t) => {
  const f = await scene(t)
  f.offer()
  const work = f.dispatch()
  assert.equal(work.request.targetHost, f.next)
  const failures = () =>
    f.evidence.get(f.next, 'video')!.samples.filter((s) => s.failureKind === 'network')
  await f.response(work, {
    status: 0,
    finalHost: null,
    outcome: 'failure',
    failureKind: 'network',
    bytes: 0,
    responseUrlMatchesRequest: false,
  })
  f.retained()
  assert.equal(failures().length, 0)
  const next = f.dispatch()
  assert.equal(next.request.targetHost, f.old.host)
  await f.response(next)
  assert.equal(failures().length, 1)
  assert.equal(f.routes.networkProtected('video'), false)
})

for (const reason of ['slow trial', 'recovered origin', 'expired evidence'] as const)
  test(`V241 seek route: ${reason} invalidates the original estimate without a failure`, async (t) => {
    const f = await scene(t)
    f.offer()
    const work = f.dispatch()
    assert.equal(work.request.targetHost, f.next)
    if (reason === 'recovered origin') for (const _ of [1, 2]) await f.sample(f.old.host, 100)
    if (reason === 'expired evidence') f.clock.advance(300001)
    await f.response(work, reason === 'slow trial' ? { elapsedMs: 4000 } : {})
    f.retained()
    assert.ok(f.evidence.get(f.next, 'video')!.samples.every((s) => s.outcome === 'success'))
    assert.equal(f.dispatch().request.targetHost, f.old.host)
  })

for (const returning of [true, false])
  test(`V241 seek route: respects ${returning ? '60-second return' : '30-second switch'} cooldown after promotion`, async (t) => {
    const f = await scene(t)
    f.offer()
    const work = f.dispatch()
    assert.equal(work.request.targetHost, f.next)
    await f.response(work)
    const candidate = returning ? f.old.host : TRUSTED_CATALOG[3]
    const since = f.clock.now()
    for (const _ of [1, 2]) {
      await f.sample(f.next, 3)
      await f.sample(candidate, 100)
    }
    f.clock.advance((returning ? 60000 : 30000) - 1 - (f.clock.now() - since))
    f.offer()
    assert.equal(f.dispatch().request.targetHost, f.next)
    f.clock.advance(1)
    f.offer()
    assert.equal(f.dispatch().request.targetHost, candidate)
  })

test('V241 seek route: an explicitly fixed host remains the only route', async (t) => {
  const f = await scene(t)
  await f.settings.update({ fixedHost: TRUSTED_CATALOG[3] })
  f.offer()
  assert.equal(f.dispatch().request.targetHost, TRUSTED_CATALOG[3])
})

test('V241 seek route: a new gesture during storage cannot inherit an earlier delivery', async (t) => {
  const f = await scene(t)
  f.offer()
  const work = f.dispatch()
  assert.equal(work.request.targetHost, f.next)
  const saving = f.response(work)
  f.offer()
  await saving
  f.retained()
  assert.equal(f.dispatch().request.targetHost, f.next)
})
