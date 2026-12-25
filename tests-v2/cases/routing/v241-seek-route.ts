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
  options: {
    source?: 'player-mpd' | 'page-hint'
    secondary?: number
    backup?: boolean
    hinted?: string
    height?: number
    codecs?: string
  } = {},
) {
  const scope = testScope(t)
  const f = fixture(scope, new SharedEvidenceStorage(), true)
  const network = f.network!
  if (grouped) assert.ok(network.select(a))
  const url = media('241/001', 'video.m4s')
  const audio = media('241/001', 'audio.m4s')
  const info = dash(url)
  const next = TRUSTED_CATALOG[2]
  const backup = url.replace(new URL(url).hostname, next)
  if (native) await f.settings.update({ considerNativeSources: true })
  if (native || options.backup) info.data.dash.video[0]!.backup_url.push(backup)
  if (options.hinted) f.adapter.transform(dash(options.hinted), 'page-hint')
  if (options.height !== undefined) info.data.dash.video[0]!.height = options.height
  if (options.codecs !== undefined) info.data.dash.video[0]!.codecs = options.codecs
  f.adapter.transform(
    {
      code: 0,
      data: {
        dash: {
          video: info.data.dash.video,
          audio: [
            { id: 30280, codecs: 'mp4a.40.2', bandwidth: 192000, base_url: audio, backup_url: [] },
          ],
        },
      },
    },
    options.source ?? 'trusted-api',
  )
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
  for (const _ of [1, 2]) await sample(old.host, 3)
  for (let n = 0; n < (options.secondary ?? 2); n++) await sample(next, 20)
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
    backup,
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

const mpd = { source: 'player-mpd' } as const

test('V242 MPD: a backup without its primary cannot acquire a trial or renew an old grant', async (t) => {
  const f = await scene(t, basisFetch, 2, true, true, mpd)
  const before = f.vault.match(f.url).context
  assert.ok(before && f.vault.mpdRevision(before))
  const info = dash('')
  info.data.dash.video[0]!.backup_url.push('', '', f.url)
  f.adapter.transform(info, 'player-mpd')
  assert.equal(f.vault.isCurrentIdentity(before), false)
  const after = f.vault.match(f.url).context
  assert.ok(after)
  assert.equal(f.vault.mpdEntry(after, f.url), null)
  f.offer()
  const work = f.dispatch()
  assert.equal(work.request.mpdRange, undefined)
  assert.notEqual(work.applied.decision.reason, 'seek-trial')
})

for (const native of [false, true])
  test(`V242 MPD: a later page hint cannot replace the playing list or plan native=${native}`, async (t) => {
    const f = await scene(t, basisFetch, 2, true, native, { ...mpd, backup: true })
    const other = media('241/001', 'video.m4s', 'other')
    const hint = dash(other)
    hint.data.dash.video[0]!.bandwidth = 100_000_000
    hint.data.dash.video[0]!.backup_url.push(f.backup)
    f.adapter.transform(hint, 'page-hint')
    f.retained()
    assert.ok(f.old.representation)
    assert.equal(f.vault.source(f.old.representation), 'player-mpd')
    assert.equal(f.vault.groupSummary(f.old.representation)?.bandwidth, 4_000_000)
    assert.notEqual(f.vault.match(other).source, 'exact')
    if (!native)
      assert.equal(new URL(hint.data.dash.video[0]!.base_url).search, new URL(other).search)
    f.offer()
    const work = f.dispatch()
    assert.equal(work.request.targetHost, f.next)
    await f.response(work)
    assert.equal(f.session.get().affinity?.host, f.next)
  })

for (const change of ['removed', 'renewed'] as const)
  test(`V242 MPD: ${change} signed backups retire an already promoted Native handle`, async (t) => {
    const f = await scene(t, basisFetch, 2, true, true, mpd)
    f.offer()
    const trial = f.dispatch()
    assert.equal(trial.request.routeType, 'native-signed')
    await f.response(trial)
    assert.equal(f.session.get().affinity?.host, f.next)
    assert.ok(trial.applied.context)
    const next = dash(f.url)
    if (change === 'renewed') next.data.dash.video[0]!.backup_url.push(f.backup + '-new')
    f.adapter.transform(next, 'player-mpd')
    assert.equal(f.vault.isCurrentIdentity(trial.applied.context), false)
    const work = f.dispatch()
    assert.ok(work.applied.context)
    assert.ok(!f.vault.sourceURLs(work.applied.context.representation).includes(f.backup))
    if (work.request.routeType === 'native-signed') assert.notEqual(work.applied.url, f.backup)
  })

test('V242 MPD: a full prior list cannot push a fresh signature out of the exact slots', async (t) => {
  const f = await scene(t, basisFetch, 2, true, false, mpd)
  for (let round = 0; round < 6; round++) {
    const url = media('241/001', 'video.m4s', 'new-' + round)
    const info = dash(url)
    for (const host of TRUSTED_CATALOG.slice(1, 4))
      info.data.dash.video[0]!.backup_url.push(url.replace(new URL(url).hostname, host))
    f.adapter.transform(info, 'player-mpd')
    const { source, context } = f.vault.match(url)
    assert.equal(source, 'exact')
    assert.ok(context)
    assert.equal(f.vault.mpdEntry(context, url)?.role, 'primary')
    assert.equal(f.vault.sourceURLs(context.representation).length, 4)
    assert.equal(f.vault.mpdEntry(context, f.url), null)
  }
})

for (const basis of [basisFetch, basisXhr] as const)
  for (const rate of [1, 2])
    for (const native of [false, true])
      test(`V242 MPD: ${basis} ${rate}x native=${native} commits only a delivered first video range`, async (t) => {
        const f = await scene(t, basis, rate, true, native, mpd)
        f.offer()
        f.clock.advance(42)
        const work = f.pending()
        assert.equal(work.request.targetHost, f.next)
        assert.equal(work.applied.decision.reason, 'seek-trial')
        assert.equal(work.applied.url, f.backup)
        assert.equal(work.request.mediaRangeEligible, undefined)
        assert.equal(work.request.routeType === 'catalog-generated', !native)
        assert.ok(f.routes.fixedDispatchCurrent(work.request, work.applied))
        assert.equal(f.routes.earlyRetryRequestCurrent(work.request), false)
        f.retained()
        f.routes.dispatchAccepted(work.request)
        f.retained()
        const concurrent = f.dispatch()
        assert.equal(concurrent.request.targetHost, f.old.host)
        await f.response(work)
        assert.equal(f.session.get().affinity?.host, f.next)
        assert.equal(f.routes.earlyRetryRequestCurrent(work.request), false)
        await f.response(concurrent)
        assert.equal(f.dispatch().request.targetHost, f.next)
      })

for (const count of [0, 1, 2])
  for (const basis of [basisFetch, basisXhr] as const)
    test(`V242 MPD: ${basis} preserves website backup ranges for ${2 - count} missing samples only`, async (t) => {
      const f = await scene(t, basis, 2, true, false, { ...mpd, secondary: count, backup: true })
      const send = (n: number) => start(f, f.backup, n, 'video', basis, bytes, true)
      for (let n = count; n < 2; n++) {
        const work = send(200 + n)
        assert.equal(work.request.targetHost, f.next)
        assert.equal(work.applied.url, f.backup)
        assert.equal(work.request.mediaRangeEligible, undefined)
        f.retained()
        assert.equal(send(300 + n).request.targetHost, f.old.host)
        await f.response(work)
        f.retained()
      }
      assert.equal(send(400).request.targetHost, f.old.host)
      f.offer()
      const trial = f.dispatch()
      assert.equal(trial.request.targetHost, f.next)
      f.retained()
      await f.response(trial)
      assert.equal(f.session.get().affinity?.host, f.next)
    })

for (const [name, options] of [
  ['page hint', { source: 'page-hint' }],
  ['missing height', { ...mpd, height: 0 }],
  ['unknown codec', { ...mpd, codecs: 'other' }],
  ['one sample', { ...mpd, secondary: 1 }],
] as const)
  test(`V242 MPD: ${name} cannot authorize a switch`, async (t) => {
    const f = await scene(t, basisFetch, 2, true, false, options)
    f.offer()
    const work = f.dispatch()
    assert.equal(work.request.targetHost, f.old.host)
    assert.equal(work.request.mediaRangeEligible, undefined)
    f.retained()
  })

for (const stale of ['hint', 'alias', 'changed signature', 'retired list'] as const)
  test(`V242 MPD: ${stale} cannot borrow exact membership`, async (t) => {
    const hinted = media('241/001', 'video.m4s', 'hint-only')
    const f = await scene(t, basisFetch, 2, true, false, { ...mpd, hinted })
    const alias = f.url.replace(new URL(f.url).hostname, TRUSTED_CATALOG[3])
    assert.ok(f.old.representation)
    f.vault.registerAlias(f.old.representation, alias)
    if (stale === 'retired list') {
      const other = dash(media('241/002', 'other.m4s'))
      other.data.dash.video[0]!.height = 720
      f.adapter.transform(other, 'player-mpd')
    }
    const input =
      stale === 'hint'
        ? hinted
        : stale === 'alias'
          ? alias
          : stale === 'changed signature'
            ? f.url + 'x'
            : f.url
    f.offer()
    const applied = f.routes.apply(input, 'video', undefined, false, bytes, basisFetch, {
      start: 0,
      end: bytes - 1,
      length: bytes,
    })
    assert.notEqual(applied.decision.reason, 'seek-trial')
    // Unattributed requests follow the independent Catalog-only policy, with no seek permit.
    assert.equal(applied.mpdRange, undefined)
    if (stale === 'alias') assert.equal(applied.decision.host, f.old.host)
    else assert.equal(applied.context, null)
    assert.equal(f.session.get().affinity?.host, f.old.host)
    assert.equal(applied.mediaRangeEligible, undefined)
  })

test('V242 MPD: unchanged first eligible dispatch consumes its comparison', async (t) => {
  const f = await scene(t, basisFetch, 2, true, false, mpd)
  f.offer()
  assert.equal(start(f, f.url, 80, 'video', basisXhr, bytes, true).request.targetHost, f.old.host)
  assert.equal(f.dispatch().request.targetHost, f.old.host)
  f.offer()
  assert.equal(f.dispatch().request.targetHost, f.next)
})

for (const [name, patch] of [
  ['abort', { outcome: 'abort' }],
  ['truncation', { bytes: bytes - 1 }],
  ['mismatched range', { mediaRangeIssue: 'outside-range' }],
  ['redirect', { responseUrlMatchesRequest: false }],
  ['unverified byte count', { circuitVerified: false }],
  [
    'timeout',
    {
      outcome: 'failure',
      status: 0,
      finalHost: null,
      failureKind: 'timeout',
      nativeXhrTimeout: true,
    },
  ],
  ['resource denial', { outcome: 'failure', status: 403 }],
  ['missing resource', { outcome: 'failure', status: 404 }],
  ['server failure', { outcome: 'failure', status: 503, failureKind: 'http-5xx' }],
] as const)
  for (const backup of [false, true])
    test(`V242 MPD: ${backup ? 'backup' : 'trial'} ${name} cannot change route or supply evidence`, async (t) => {
      const f = await scene(t, basisXhr, 2, true, false, {
        ...mpd,
        backup,
        secondary: backup ? 0 : 2,
      })
      const samples = () => f.evidence.get(f.next, 'video')?.samples.length ?? 0
      const count = samples()
      const send = (n: number) =>
        start(f, backup ? f.backup : f.url, n, 'video', basisXhr, bytes, true)
      if (!backup) f.offer()
      const work = send(300)
      assert.equal(work.request.targetHost, f.next)
      assert.equal(work.applied.decision.reason, backup ? 'mpd-backup' : 'seek-trial')
      await f.response(work, patch)
      assert.equal(samples(), count)
      f.retained()
      assert.equal(f.routes.networkProtected('video'), false)
      assert.equal(f.routes.snapshot().mediaRanges?.length, 0)
      assert.equal(send(301).request.targetHost, f.old.host)
    })

for (const change of [
  'list',
  'core',
  'authority',
  'group',
  'goal',
  'fixed',
  'ban',
  'rate',
  'epoch',
] as const)
  test(`V242 MPD: ${change} invalidates a trial while saving evidence`, async (t) => {
    const f = await scene(t, basisFetch, 2, true, false, mpd)
    let current = true
    f.offer(() => current)
    const work = f.dispatch()
    assert.equal(work.request.targetHost, f.next)
    const saving = f.response(work)
    if (change === 'list') f.adapter.transform(dash(f.url + '-fresh'), 'player-mpd')
    if (change === 'core') f.controller.retirePlayerManifest()
    if (change === 'authority') f.adapter.transform(dash(f.url))
    if (change === 'group') {
      f.network.select(b)
      f.network.select(a)
    }
    if (change === 'goal') current = false
    if (change === 'fixed') await f.settings.update({ fixedHost: f.old.host })
    if (change === 'ban') await f.settings.update({ catalogOverrides: { [f.next]: false } })
    if (change === 'rate') f.routes.observePlaybackRate(1)
    if (change === 'epoch') {
      const next = f.session.beginEpoch()
      f.vault.reset(next.generation, next.epoch)
      f.routes.resetEpoch()
    }
    await saving
    assert.notEqual(f.session.get().affinity?.decisionId, work.request.decisionId)
    assert.notEqual(f.routes.snapshot().activePlan?.id, work.request.decisionId)
    assert.equal(
      f.evidence.get(f.next, 'video')?.samples.some((s) => s.requestId === work.request.requestId),
      false,
    )
  })

for (const mode of [
  'unlisted',
  'disabled',
  'fixed',
  'network unavailable',
  'adequate',
  'short',
  'preview',
] as const)
  test(`V242 MPD: ${mode} cannot start website backup sampling`, async (t) => {
    const f = await scene(t, basisFetch, 2, mode !== 'network unavailable', false, {
      ...mpd,
      backup: mode !== 'unlisted',
      secondary: 0,
    })
    if (mode === 'disabled') await f.settings.update({ catalogOverrides: { [f.next]: false } })
    if (mode === 'fixed') await f.settings.update({ fixedHost: f.old.host })
    if (mode === 'adequate') for (const _ of [1, 2]) await f.sample(f.old.host, 120)
    const size = mode === 'short' ? 1024 : bytes
    const result =
      mode === 'preview'
        ? f.routes.apply(f.backup)
        : f.routes.apply(f.backup, 'video', undefined, false, size, basisFetch, {
            start: 0,
            end: size - 1,
            length: size,
          })
    if (mode === 'unlisted') assert.equal(result.context, null)
    assert.notEqual(result.decision.reason, 'mpd-backup')
    assert.equal(result.mpdRange?.temporary ?? false, false)
    f.retained()
  })

test('V242 MPD: trial ownership expires before dispatch even if the replacement list has the same URL', async (t) => {
  const f = await scene(t, basisFetch, 2, true, false, mpd)
  f.offer()
  const work = f.pending()
  assert.ok(f.routes.fixedDispatchCurrent(work.request, work.applied))
  f.controller.retirePlayerManifest()
  f.adapter.transform(dash(f.url), 'player-mpd')
  assert.equal(f.routes.fixedDispatchCurrent(work.request, work.applied), false)
  f.routes.dispatchRejected(work.request)
  await f.response(work)
  assert.notEqual(f.session.get().affinity?.host, f.next)
})

test('V242 MPD: rechecking the same video list retains the active identity and switch cooldown', async (t) => {
  const f = await scene(t, basisFetch, 2, true, false, mpd)
  f.offer()
  const work = f.dispatch()
  await f.response(work)
  assert.equal(f.session.get().affinity?.host, f.next)
  f.adapter.transform(dash(f.url), 'player-mpd')
  assert.ok(work.applied.context)
  assert.ok(f.vault.isCurrentIdentity(work.applied.context))
  for (const _ of [1, 2]) {
    await f.sample(f.next, 3)
    await f.sample(f.old.host, 120)
  }
  f.offer()
  assert.equal(f.dispatch().request.targetHost, f.next)
})

test('V242 MPD: only the website can choose to supply a missing backup transfer', async (t) => {
  const f = await scene(t, basisFetch, 2, true, false, { ...mpd, backup: true, secondary: 0 })
  for (const _ of [1, 2]) {
    f.offer()
    const work = f.dispatch()
    assert.equal(work.request.targetHost, f.old.host)
    await f.response(work, { elapsedMs: 2000 })
  }
  f.retained()
  assert.equal(f.evidence.get(f.next, 'video')?.samples.length ?? 0, 0)
})

for (const collision of ['input', 'target'] as const)
  for (const timing of ['before dispatch', 'before completion'] as const)
    test(`V242 MPD: ${collision} shared with another quality ${timing} cannot change affinity`, async (t) => {
      const f = await scene(t, basisFetch, 2, true, false, mpd)
      const conflict = () => {
        const hint = dash(collision === 'input' ? f.url : f.backup)
        hint.data.dash.video[0]!.height = 720
        hint.data.dash.video[0]!.id = 64
        f.adapter.transform(hint, 'page-hint')
      }
      f.offer()
      if (timing === 'before dispatch') {
        conflict()
        const applied = f.routes.apply(f.url, 'video', undefined, false, bytes, basisFetch, {
          start: 0,
          end: bytes - 1,
          length: bytes,
        })
        assert.notEqual(applied.decision.reason, 'seek-trial')
      } else {
        const work = f.dispatch()
        assert.equal(work.request.targetHost, f.next)
        conflict()
        await f.response(work)
      }
      f.retained()
    })
