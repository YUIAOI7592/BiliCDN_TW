import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { measuredTiming } from '../../../src-v2/domain/measurement-time.ts'
import { type TransportObservation } from '../../../src-v2/domain/transport-model.ts'
import { SharedEvidenceStorage } from '../../support/shared-evidence-storage.ts'
import { testScope } from '../../support/scope.ts'
import { prepare, start, finish } from '../../support/route-dispatch.ts'
import { dash, fixture, media } from './routing-fixture.ts'

const bytes = 512 * 1024
const basisFetch = 'fetch-consumer'
const basisXhr = 'xhr-terminal'
type Basis = typeof basisFetch | typeof basisXhr
async function scene(
  t: TestContext,
  basis: Basis = basisFetch,
  rate = 2,
  native = false,
  options: {
    source?: 'player-mpd' | 'page-hint'
    secondary?: number
    primaryMbps?: number
    backup?: boolean
    separateSignature?: boolean
    hinted?: string
    height?: number
    codecs?: string
  } = {},
) {
  const scope = testScope(t)
  const f = fixture(scope, new SharedEvidenceStorage())
  const url = media('241/001', 'video.m4s')
  const audio = media('241/001', 'audio.m4s')
  const info = dash(url)
  const next = TRUSTED_CATALOG[2]
  const backup =
    url.replace(new URL(url).hostname, next) + (options.separateSignature ? '-other' : '')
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
  for (const _ of [1, 2]) await sample(old.host, options.primaryMbps ?? 3)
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
    scope,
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

test('V244 seek route: recent shared history authorizes a switch without a zone', async (t) => {
  const f = await scene(t, basisFetch, 2)
  f.offer()
  assert.equal(f.dispatch().request.targetHost, f.next)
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
  'reconnect',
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
    if (event === 'reconnect') f.networkChanged()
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
      f.networkChanged()
      f.networkChanged()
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
  const f = await scene(t, basisFetch, 2, true)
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

for (const valid of [1, 2]) {
  const label = valid === 1 ? '1 timed delivery' : '2 timed deliveries'
  test(`V246 retry: untimed body cannot count or veto ${label}`, async (t) => {
    const f = await scene(t, basisXhr, 1, false, { secondary: 0, primaryMbps: 20 })
    for (let i = 0; i <= valid; i++) {
      if (i) f.clock.advance(1000)
      const work = f.dispatch()
      assert.equal(work.request.targetHost, f.old.host)
      await f.response(work, {
        retryVerifiedBytes: bytes,
        ...measuredTiming(0, i ? 10 : 100, 100),
      })
    }
    const next = f.routes
      .startupOptions(f.url)
      ?.candidates.find((candidate) => candidate.host !== f.old.host)
    assert.ok(next)
    assert.ok(f.routes.commitStartupChoice(f.url, next, 'retry-fixture-owned-route'))
    const { request } = f.dispatch()
    assert.equal(request.targetHost, next.host)
    assert.ok(f.routes.earlyRetryRequestCurrent(request))
    const demand = { kind: 'video', requiredMbps: 4, highDemand: false } as const
    const alternatives = f.routes.earlyRetryAlternatives(request, demand)
    if (valid === 1) {
      assert.deepEqual(alternatives, [])
      assert.equal(f.routes.prepareEarlyRetry(request, f.old.host, demand), null)
    } else {
      assert.equal(alternatives.length, 1)
      assert.equal(alternatives[0]?.host, f.old.host)
      assert.equal(alternatives[0]?.successCount, 2)
      assert.equal(alternatives[0]?.ttfbMs, 10)
      const permit = f.routes.prepareEarlyRetry(request, f.old.host, demand)
      assert.ok(permit)
      f.routes.revokeEarlyRetry(permit)
    }
  })
}

const disconnected = {
  status: 0,
  outcome: 'failure',
  bytes: 0,
  finalHost: null,
  failureKind: 'network',
  responseUrlMatchesRequest: false,
} as const

test('V246 403: Catalog-only challenges and reconnects exclude just the denied pairing', async (t) => {
  const f = await scene(t, basisFetch, 2, false, { secondary: 0 })
  const denied = f.dispatch()
  await f.response(denied, { status: 403, outcome: 'failure', bytes: 0 })
  const first = f.dispatch()
  assert.notEqual(first.request.targetHost, denied.request.targetHost)
  await f.response(first, disconnected)
  const second = f.dispatch()
  assert.notEqual(second.request.targetHost, first.request.targetHost)
  assert.notEqual(second.request.targetHost, denied.request.targetHost)
  await f.response(second, disconnected)
  assert.ok(f.routes.networkProtected('video'))
  f.clock.advance(2000)
  const probe = f.routes.networkProbe()
  assert.ok(probe)
  assert.notEqual(probe.host, denied.request.targetHost)
  assert.ok(await probe.accept(() => true))
  assert.equal(f.routes.networkProtected('video'), false)
  const proposal = f.routes.proposeChallenge(denied.applied.context!.representation, false)
  assert.ok(proposal)
  assert.notEqual(proposal.candidate.host, denied.request.targetHost)
  assert.ok(f.routes.commitChallenge(proposal))
})

async function lockedOrigin(t: TestContext, separateSignature = true, trusted = false) {
  const f = await scene(t, basisFetch, 1, true, { ...(trusted ? {} : mpd), separateSignature })
  const catalog = f.routes
    .startupOptions(f.url)
    ?.candidates.find((row) => row.type === 'catalog-generated' && row.host !== f.next)
  assert.ok(catalog)
  assert.ok(f.routes.commitStartupChoice(f.url, catalog, 'test-preflight'))
  const rejected = f.dispatch()
  assert.equal(rejected.request.targetHost, catalog.host)
  const reasons = new Map<string, string>()
  f.scope.defer(
    f.routes.subscribe((event) => {
      if (event.type === 'route-planned') reasons.set(event.decision.id, event.decision.reason)
    }),
  )
  await f.response(rejected, { status: 403, outcome: 'failure', bytes: 0 })
  const plan = f.routes.snapshot().activePlan
  assert.ok(plan)
  assert.equal(reasons.get(plan.id), 'startup-stall-fallback')
  assert.equal(plan.host, f.old.host)
  let serial = 110
  // A generated alias can return to the same host but never proves exact plan ownership.
  const pass = () => start(f, rejected.applied.url!, ++serial, 'video', basisFetch, bytes, true)
  return { f, plan, rejected, pass }
}

test('V246 403: the locked manifest advertises only the permitted original', async (t) => {
  const { f } = await lockedOrigin(t, false, true)
  const rep = f.vault.match(f.url).context!.representation
  const decision = f.routes.plan(
    rep,
    { kind: 'video', requiredMbps: 5, highDemand: false },
    'output-preview',
  )
  assert.deepEqual(f.routes.playerOutput(rep, f.url, decision, [f.url, f.backup]), {
    primary: f.url,
    backups: [],
  })
  assert.equal(f.routes.apply(f.backup).url, f.backup)
})

test('V246 403: only a new exact primary delivery clears a locked outage', async (t) => {
  const { f, plan, pass } = await lockedOrigin(t, false, true)
  const failed = f.dispatch()
  await f.response(failed, disconnected)
  assert.ok(f.routes.networkProtected('video'))
  assert.deepEqual(f.routes.snapshot().activePlan, plan)
  f.clock.advance(2000)
  assert.equal(f.routes.networkProbe(), null)
  await f.response(pass())
  assert.ok(f.routes.networkProtected('video'))
  await f.response(start(f, f.backup, 810, 'video', basisFetch, bytes, true))
  assert.ok(f.routes.networkProtected('video'))
  const fresh = f.dispatch()
  assert.equal(fresh.request.decisionId, plan.id)
  assert.equal(fresh.applied.lockedEntry?.role, 'primary')
  await f.response(fresh)
  assert.equal(f.routes.networkProtected('video'), false)
})

test('V246 403: fixed and automatic policy changes preserve the denied pairing', async (t) => {
  const { f, rejected } = await lockedOrigin(t, false, true)
  const rep = rejected.applied.context!.representation
  await f.settings.update({ fixedHost: rejected.request.targetHost })
  f.routes.invalidateForUserSetting()
  assert.equal(f.routes.apply(f.url).url, null)
  const fixedHost = TRUSTED_CATALOG.find((host) => host !== rejected.request.targetHost)!
  await f.settings.update({ fixedHost })
  f.routes.invalidateForUserSetting()
  const fixed = f.dispatch()
  assert.equal(fixed.request.targetHost, fixedHost)
  await f.response(fixed, disconnected)
  f.clock.advance(2000)
  const attempt = f.routes.networkProbe()
  assert.ok(attempt)
  assert.equal(attempt.host, fixedHost)
  await f.settings.update({ fixedHost: null, considerNativeSources: false })
  f.routes.invalidateForUserSetting()
  assert.equal(await attempt.accept(() => true), false)
  const proposal = f.routes.proposeChallenge(rep, false)
  assert.ok(proposal)
  assert.notEqual(proposal.candidate.host, rejected.request.targetHost)
  await f.settings.update({ considerNativeSources: true })
  f.routes.invalidateForUserSetting()
  assert.equal(f.routes.commitChallenge(proposal), null)
  assert.equal(f.routes.proposeChallenge(rep, false), null)
  const primary = f.dispatch()
  assert.equal(primary.applied.lockedEntry?.role, 'primary')
  assert.equal(primary.applied.url, f.url)
  await f.response(primary)
  assert.equal(f.session.get().affinity, null)
  const confirmed = f.dispatch()
  assert.equal(confirmed.request.decisionId, primary.request.decisionId)
  await f.response(confirmed)
  assert.equal(f.session.get().affinity?.decisionId, primary.request.decisionId)
})

for (const reason of ['black', 'invalid'])
  test(`V246 403: ${reason} original cannot promote a locked backup or stale preflight`, async (t) => {
    const f = await scene(t, basisFetch, 1, true, { secondary: 0 })
    const rep = f.old.representation!
    const before = f.routes.startupOptions(f.url)?.candidates
    const catalog = before?.find((c) => c.type === 'catalog-generated' && c.host !== f.next)
    assert.ok(catalog)
    const stale = f.routes.startupFallback(f.url, new Set([catalog.host, f.old.host]))
    assert.ok(stale)
    assert.ok(f.routes.commitStartupChoice(f.url, catalog, 'test-preflight'))
    const denied = f.dispatch()
    assert.equal(denied.request.targetHost, catalog.host)
    if (reason === 'black')
      await f.restrictions.add({
        host: f.old.host,
        type: 'black',
        kind: 'all',
        reason: 'locked',
        expireAt: f.clock.now() + 60_000,
      })
    else f.vault.invalidate(rep, f.old.host)
    await f.response(denied, { status: 403, outcome: 'failure', bytes: 0 })
    assert.equal(f.routes.snapshot().fallback.video?.plannedHost, undefined)
    assert.notEqual(f.routes.snapshot().activePlan?.id, denied.request.decisionId)
    assert.equal(f.routes.recoveryEligible(denied.request), false)
    assert.equal(f.routes.apply(f.url).url, null)
    assert.equal(f.routes.apply(f.backup).url, f.backup)
    assert.equal(f.routes.startupFallback(f.url, new Set()), null)
    assert.equal(f.routes.startupDemand(stale), null)
    assert.equal(f.routes.commitStartupChoice(f.url, stale, 'stale'), null)
    const demand = { kind: 'video', requiredMbps: 5, highDemand: false } as const
    const preview = f.routes.plan(rep, demand, 'output-preview')
    assert.equal(preview.action, 'block')
    assert.deepEqual(f.routes.playerOutput(rep, f.url, preview, [f.url, f.backup]), {
      primary: '',
      backups: [],
    })
    assert.equal(
      f.routes.recover(rep, demand, 'watchdog', denied.request.targetHost).action,
      'block',
    )
    if (reason === 'black') {
      f.clock.advance(60_000)
      const fresh = f.dispatch()
      assert.equal(fresh.applied.lockedEntry?.role, 'primary')
      assert.equal(fresh.applied.url, f.url)
    }
  })

test('V246 403: late preflight exhaustion cannot replace the locked plan', async (t) => {
  const { f, plan, rejected } = await lockedOrigin(t, false, true)
  assert.equal(f.routes.commitStartupChoice(f.url, null, 'startup-exhausted'), null)
  assert.equal(f.routes.snapshot().activePlan?.id, plan.id)
  assert.equal(f.routes.apply(rejected.applied.url!).url, f.url)
  assert.equal(f.dispatch().applied.lockedEntry?.role, 'primary')
})

for (const trusted of [false, true])
  test(`V244 403: exact ${trusted ? 'API' : 'MPD'} origin and backup retain distinct ownership`, async (t) => {
    const { f, plan, rejected } = await lockedOrigin(t, false, trusted)
    const retry = f.dispatch()
    assert.equal(retry.request.decisionId, plan.id)
    assert.ok(retry.applied.url === f.url)
    await f.response(retry)
    assert.equal(f.session.get().affinity?.decisionId, plan.id)
    const backup = start(f, f.backup, 601, 'video', basisFetch, bytes, true)
    assert.ok(backup.applied.url === f.backup)
    assert.equal(backup.applied.streamKey, rejected.applied.streamKey)
    assert.ok(f.routes.fixedDispatchCurrent(backup.request, backup.applied))
    await f.response(backup)
    assert.equal(
      f.evidence
        .get(f.next, 'video')
        ?.samples.filter((s) => s.requestId === backup.request.requestId).length,
      1,
    )
    assert.deepEqual(f.routes.snapshot().activePlan, plan)
    assert.equal(f.session.get().affinity?.decisionId, plan.id)
    assert.equal(f.routes.apply(rejected.applied.url!).url, f.url)
    assert.equal(f.routes.apply(f.url).url, f.url)
    assert.ok(
      !f.routes
        .startupOptions(f.url)
        ?.candidates.some((c) => c.host === rejected.request.targetHost),
    )
  })

for (const reason of [
  'truncated',
  'redirected',
  'cancelled',
  'failure',
  'stale',
  'blocked',
  'rejected',
  'unmeasured',
] as const)
  test(`V244 403: ${reason} backup cannot update evidence or replace the plan`, async (t) => {
    const { f, plan } = await lockedOrigin(t, false)
    const backup = prepare(f, f.backup, 602, 'video', basisFetch, bytes, true)
    assert.ok(backup.applied.url === f.backup)
    if (reason === 'rejected') f.routes.dispatchRejected(backup.request)
    else f.routes.dispatchAccepted(backup.request)
    if (reason === 'stale') f.vault.retainPlayerManifest()
    if (reason === 'blocked') await f.settings.update({ catalogOverrides: { [f.next]: false } })
    if (reason === 'blocked' || reason === 'stale')
      assert.equal(f.routes.fixedDispatchCurrent(backup.request, backup.applied), false)
    await f.response(backup, {
      ...(reason === 'truncated' && { bytes: bytes - 1 }),
      ...(reason === 'redirected' && { responseUrlMatchesRequest: false }),
      ...(reason === 'cancelled' && { outcome: 'abort' as const }),
      ...(reason === 'failure' && {
        status: 503,
        outcome: 'failure' as const,
        failureKind: 'http-5xx' as const,
      }),
      ...(reason === 'unmeasured' && { ttfbMs: null }),
    })
    assert.equal(
      f.evidence
        .get(f.next, 'video')
        ?.samples.some((s) => s.requestId === backup.request.requestId),
      false,
    )
    if (reason !== 'stale') assert.deepEqual(f.routes.snapshot().activePlan, plan)
    assert.notEqual(f.session.get().affinity?.host, f.next)
  })

test('V244 403: a due backup still needs independent revalidation after delivery', async (t) => {
  const { f, plan } = await lockedOrigin(t, false)
  await f.evidence.record(f.next, 'video', {
    at: f.clock.now(),
    requestId: 'previous-failure',
    source: 'transport',
    outcome: 'failure',
    failureKind: 'http-5xx',
    throughputMbps: null,
    ttfbMs: null,
  })
  const until = f.evidence.get(f.next, 'video')!.circuitUntil
  assert.ok(until > f.clock.now())
  f.clock.advance(until - f.clock.now())
  const work = start(f, f.backup, 604, 'video', basisFetch, bytes, true)
  assert.ok(work.applied.url === f.backup)
  await f.response(work)
  assert.equal(f.evidence.get(f.next, 'video')!.circuitUntil, until)
  assert.deepEqual(f.routes.snapshot().activePlan, plan)
})

for (const change of [
  'forbidden',
  'invalid',
  'reconnect',
  'generation',
  'fixed',
  'catalog only',
] as const)
  test(`V244 403: ${change} preserves the locked resource boundary`, async (t) => {
    const { f } = await lockedOrigin(t, false)
    const work = prepare(f, f.backup, 603, 'video', basisFetch, bytes, true)
    assert.ok(work.applied.url === f.backup)
    if (change === 'forbidden' || change === 'invalid') {
      if (change === 'forbidden')
        await f.restrictions.add({
          host: f.old.host,
          type: 'black',
          kind: 'all',
          reason: 'locked',
          expireAt: f.clock.now() + 60_000,
        })
      else {
        assert.ok(f.old.representation)
        f.vault.invalidate(f.old.representation, f.old.host)
      }
      assert.ok(f.routes.apply(f.url).url === null)
      assert.ok(f.routes.apply(f.backup).url === f.backup)
      return
    }
    if (change === 'reconnect') f.networkChanged()
    if (change === 'generation') f.session.beginGeneration(false)
    if (change === 'fixed') await f.settings.update({ fixedHost: TRUSTED_CATALOG[4] })
    if (change === 'catalog only') await f.settings.update({ considerNativeSources: false })
    assert.equal(f.routes.fixedDispatchCurrent(work.request, work.applied), false)
  })

test('V243 I1: a locked pass keeps the accepted plan for a different exact MPD resource', async (t) => {
  const { f, plan, pass } = await lockedOrigin(t)
  const initial = start(f, f.backup, 101, 'video', basisFetch, bytes, true)
  assert.equal(initial.request.decisionId, plan.id)
  assert.equal(initial.applied.url, f.url)
  await f.response(initial, { status: 200, outcome: 'abort', bytes: 0 })
  const retry = pass()
  assert.equal(retry.applied.decision.reason, 'host-locked')
  assert.notEqual(retry.request.decisionId, plan.id)
  assert.equal(retry.request.targetHost, plan.host)
  await f.response(retry, { elapsedMs: 1500 })
  assert.equal(f.routes.latestRequested('video')?.requestId, retry.request.requestId)
  assert.deepEqual(f.routes.snapshot().activePlan, plan)
  assert.equal(f.session.get().affinity?.decisionId, f.old.decisionId)

  f.offer()
  const locked = pass()
  assert.equal(locked.applied.decision.reason, 'host-locked')
  assert.equal(locked.applied.url, f.url)
  await f.response(locked, { elapsedMs: 1500 })
  f.offer()
  const trial = start(f, f.backup, 102, 'video', basisFetch, bytes, true)
  assert.equal(trial.applied.decision.reason, 'seek-trial')
  assert.equal(trial.applied.url, f.backup)
  assert.deepEqual(f.routes.snapshot().activePlan, plan)
  await f.response(trial)
  assert.equal(f.session.get().affinity?.host, f.next)
  assert.equal(f.dispatch().applied.decision.reason, 'host-locked')
})

test('V243 I1: a same-host pass cannot stand in for an unaccepted replacement plan', async (t) => {
  const { f, plan, pass } = await lockedOrigin(t)
  const locked = pass()
  assert.equal(locked.applied.decision.reason, 'host-locked')
  assert.equal(locked.request.targetHost, plan.host)
  assert.notEqual(locked.request.decisionId, plan.id)
  await f.response(locked, { elapsedMs: 1500 })
  f.offer()
  const next = start(f, f.backup, 101, 'video', basisFetch, bytes, true)
  assert.equal(next.request.decisionId, plan.id)
  assert.equal(next.request.targetHost, plan.host)
})

test('V243 I2: an unlisted signature on the same path cannot authorize a video trial', async (t) => {
  const f = await scene(t, basisFetch, 1, true, mpd)
  f.offer()
  const other = media('241/001', 'video.m4s', 'unlisted')
  const weak = f.routes.apply(other, null, undefined, false, bytes, basisFetch, {
    start: 0,
    end: bytes - 1,
    length: bytes,
  })
  assert.equal(weak.attributionSource, 'path-hint')
  assert.equal(weak.attributionStatus, 'weak')
  assert.equal(weak.context, null)
  assert.equal(weak.decision.reason, 'unattributed-original-no-preflight')
  assert.equal(weak.url, other)
  assert.equal(weak.mediaRangeEligible, undefined)
  assert.equal(weak.mpdRange, undefined)
  f.retained()
  assert.equal(f.dispatch().applied.decision.reason, 'seek-trial')
})

test('V243 I3: cancelled 200 and 403 leave the same website Range available for a later 206', async (t) => {
  const f = await scene(t, basisFetch, 1, false, mpd)
  const before = f.evidence.get(f.old.host, 'video')?.samples
  const ids = new Set<string>()
  for (const status of [200, 403]) {
    const attempt = f.dispatch()
    ids.add(attempt.request.requestId)
    assert.equal(attempt.request.routeType, 'catalog-generated')
    assert.equal(attempt.request.decisionId, f.old.decisionId)
    await f.response(attempt, { status, outcome: 'abort', bytes: 0 })
    assert.deepEqual(f.evidence.get(f.old.host, 'video')?.samples, before)
    f.retained()
  }
  const retry = f.dispatch()
  ids.add(retry.request.requestId)
  assert.equal(ids.size, 3)
  assert.equal(retry.request.decisionId, f.old.decisionId)
  assert.equal(retry.request.expectedBytes, bytes)
  await f.response(retry)
  const saved = f.evidence.get(f.old.host, 'video')?.samples.filter((s) => ids.has(s.requestId))
  assert.deepEqual(
    saved?.map((s) => s.requestId),
    [retry.request.requestId],
  )
  f.retained()
})

test('V246 MPD: retiring the manifest also retires its Catalog source handle', async (t) => {
  const f = await scene(t, basisFetch, 2, true, mpd)
  const before = f.vault.match(f.url).context!
  const rep = before.representation
  const handle = f.vault.catalogSourceHandle(rep)
  assert.ok(handle && f.vault.resolve(handle, before))
  f.vault.retainPlayerManifest()
  assert.equal(f.vault.resolve(handle, before), null)
  assert.equal(f.vault.rootUrl(rep), null)
  assert.equal(f.vault.catalogSourceHandle(rep), null)
})

test('V242 MPD: a backup without its primary cannot acquire a trial or renew an old grant', async (t) => {
  const f = await scene(t, basisFetch, 2, true, mpd)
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
    const f = await scene(t, basisFetch, 2, native, { ...mpd, backup: true })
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
    const f = await scene(t, basisFetch, 2, true, mpd)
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
  const f = await scene(t, basisFetch, 2, false, mpd)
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
        const f = await scene(t, basis, rate, native, mpd)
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
      const f = await scene(t, basis, 2, false, { ...mpd, secondary: count, backup: true })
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
    const f = await scene(t, basisFetch, 2, false, options)
    f.offer()
    const work = f.dispatch()
    assert.equal(work.request.targetHost, f.old.host)
    assert.equal(work.request.mediaRangeEligible, undefined)
    f.retained()
  })

for (const stale of ['hint', 'alias', 'changed signature', 'retired list'] as const)
  test(`V242 MPD: ${stale} cannot borrow exact membership`, async (t) => {
    const hinted = media('241/001', 'video.m4s', 'hint-only')
    const f = await scene(t, basisFetch, 2, false, { ...mpd, hinted })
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
  const f = await scene(t, basisFetch, 2, false, mpd)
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
      const f = await scene(t, basisXhr, 2, false, {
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
  'reconnect',
  'goal',
  'fixed',
  'ban',
  'rate',
  'epoch',
] as const)
  test(`V242 MPD: ${change} invalidates a trial while saving evidence`, async (t) => {
    const f = await scene(t, basisFetch, 2, false, mpd)
    let current = true
    f.offer(() => current)
    const work = f.dispatch()
    assert.equal(work.request.targetHost, f.next)
    const saving = f.response(work)
    if (change === 'list') f.adapter.transform(dash(f.url + '-fresh'), 'player-mpd')
    if (change === 'core') f.controller.retirePlayerManifest()
    if (change === 'authority') f.adapter.transform(dash(f.url))
    if (change === 'reconnect') {
      f.networkChanged()
      f.networkChanged()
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
  'adequate without stable playback',
  'short',
  'preview',
] as const)
  test(`V242 MPD: ${mode} cannot start website backup sampling`, async (t) => {
    const f = await scene(t, basisFetch, 2, false, {
      ...mpd,
      backup: mode !== 'unlisted',
      secondary: 0,
    })
    if (mode === 'network unavailable') f.routes.noteConnectivity(false)
    if (mode === 'disabled') await f.settings.update({ catalogOverrides: { [f.next]: false } })
    if (mode === 'fixed') await f.settings.update({ fixedHost: f.old.host })
    if (mode === 'adequate without stable playback')
      for (const _ of [1, 2]) await f.sample(f.old.host, 120)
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
  const f = await scene(t, basisFetch, 2, false, mpd)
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
  const f = await scene(t, basisFetch, 2, false, mpd)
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
  const f = await scene(t, basisFetch, 2, false, { ...mpd, backup: true, secondary: 0 })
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
      const f = await scene(t, basisFetch, 2, false, mpd)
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

async function steadyScene(t: TestContext, rate = 2, secondary = 0, basis: Basis = basisFetch) {
  const f = await scene(t, basis, rate, false, {
    ...mpd,
    primaryMbps: 12,
    backup: true,
    secondary,
  })
  const refresh = (seconds = 12, stablePlayback = true, playbackRate = rate) => {
    const r = f.routes.latestRequested('video')!
    const facts = {
      ...r,
      sampledAt: f.clock.now(),
      sampledTick: f.clock.monotonicNow(),
      playbackRate,
      bufferAheadSec: seconds * playbackRate,
      playbackRevision: 0,
      playableBufferSec: seconds,
      stablePlayback,
    }
    f.routes.observePlaybackFacts(facts)
  }
  refresh()
  const send = (n: number) => start(f, f.backup, n, 'video', basis, bytes, true)
  return { ...f, refresh, send }
}

for (const rate of [1, 2])
  for (const basis of [basisFetch, basisXhr] as const)
    for (const count of [0, 1, 2])
      test(`V243 B3: ${basis} ${rate}x admits ${2 - count} missing backups at twelve seconds`, async (t) => {
        const f = await steadyScene(t, rate, count, basis)
        for (let n = count; n < 2; n++) {
          f.refresh()
          const work = f.send(201 + n)
          assert.equal(work.applied.decision.reason, 'mpd-backup')
          assert.equal(work.applied.url, f.backup)
          assert.equal(f.send(301 + n).request.targetHost, f.old.host)
          f.refresh(5)
          await f.response(work)
          f.retained()
        }
        f.refresh()
        assert.equal(f.send(401).request.targetHost, f.old.host)
        f.offer()
        const trial = f.dispatch()
        assert.equal(trial.request.targetHost, f.next)
        f.retained()
        await f.response(trial)
        assert.equal(f.dispatch().request.targetHost, f.next)
      })

for (const reason of [
  'aged',
  'expired',
  'unstable',
  'rate',
  'missing',
  'buffer',
  'reconnect',
] as const)
  test(`V243 B1: ${reason} playback cannot admit an adequate backup`, async (t) => {
    const f = await steadyScene(t)
    if (reason === 'aged') f.clock.advance(500)
    if (reason === 'expired') {
      f.refresh(30)
      f.clock.advance(2001)
    }
    if (reason === 'unstable') f.refresh(30, false)
    if (reason === 'rate') f.refresh(30, true, 1)
    if (reason === 'missing') f.routes.observePlaybackFacts(null)
    if (reason === 'buffer') f.refresh(11.999)
    if (reason === 'reconnect') f.networkChanged()
    assert.notEqual(f.send(301).applied.decision.reason, 'mpd-backup')
  })

test('V243 B4: expired sampling cannot block the legal website request at dispatch', async (t) => {
  const f = await steadyScene(t)
  const work = prepare(f, f.backup, 501, 'video', basisFetch, bytes, true)
  assert.equal(work.applied.decision.reason, 'mpd-backup')
  assert.ok(f.routes.fixedDispatchCurrent(work.request, work.applied))
  f.clock.advance(500)
  assert.ok(f.routes.fixedDispatchCurrent(work.request, work.applied))
  assert.equal(work.applied.url, f.backup)
  f.routes.dispatchAccepted(work.request)
  await f.response(work)
  assert.equal(f.evidence.get(f.next, 'video')?.samples.length ?? 0, 0)
  f.retained()
})

test('V243 B4: an aborted sampling attempt cannot be renewed by changing rate', async (t) => {
  const f = await steadyScene(t)
  const work = f.send(501)
  assert.equal(work.applied.decision.reason, 'mpd-backup')
  await f.response(work, { outcome: 'abort', bytes: 0 })
  f.routes.observePlaybackRate(1)
  f.refresh(30, true, 1)
  assert.equal(f.send(502).request.targetHost, f.old.host)
  f.retained()
})

for (const tied of [false, true])
  test(`V243 R3: fastest eligible alternative with tied=${tied} preserves parallel routing`, async (t) => {
    const f = await steadyScene(t, 2, 2)
    const third = TRUSTED_CATALOG[3]
    for (const _ of [1, 2]) await f.sample(third, tied ? 20 : 40)
    f.offer()
    const work = f.dispatch()
    const winner = tied ? f.next : third
    assert.equal(work.request.targetHost, winner)
    assert.equal(f.dispatch().request.targetHost, f.old.host)
    await f.response(work)
    assert.equal(f.dispatch().request.targetHost, winner)
  })

test('V243 R5: a complete but slow trial loses its advantage over an adequate origin', async (t) => {
  const f = await steadyScene(t, 2, 2)
  f.offer()
  const trial = f.dispatch()
  assert.equal(trial.request.targetHost, f.next)
  await f.response(trial, { elapsedMs: 2000 })
  f.retained()
  assert.equal(f.dispatch().request.targetHost, f.old.host)
})

for (const kind of ['same', 'smaller', 'pending'] as const)
  test(`V243 H1/H2: ${kind} website range cannot claim a second trial`, async (t) => {
    const f = await scene(t, basisFetch, 2, false, mpd)
    f.offer()
    const work = f.dispatch()
    assert.equal(work.request.targetHost, f.next)
    const terminate = () => f.response(work, { outcome: 'abort', bytes: 1024 })
    if (kind !== 'pending') await terminate()
    const size = kind === 'smaller' ? bytes / 2 : bytes
    const retry = start(f, f.url, 708, 'video', basisFetch, size, true)
    assert.equal(retry.request.targetHost, f.old.host)
    assert.equal(retry.request.expectedBytes, size)
    if (kind === 'pending') await terminate()
    await f.response(retry, { bytes: size })
    f.retained()
  })

test('V243 B4: restoring the former rate needs a new playback observation', async (t) => {
  const f = await steadyScene(t)
  f.routes.observePlaybackRate(1)
  f.routes.observePlaybackRate(2)
  assert.equal(f.send(511).request.targetHost, f.old.host)
  f.refresh()
  assert.equal(f.send(512).applied.decision.reason, 'mpd-backup')
})

test('V243 H1: fresh evidence after an unchanged full range cannot rearm a finished request', async (t) => {
  const f = await steadyScene(t, 2, 0)
  f.offer()
  const first = f.dispatch()
  assert.equal(first.request.targetHost, f.old.host)
  await f.response(first, { outcome: 'abort', bytes: 131072 })
  for (const _ of [1, 2]) await f.sample(f.next, 50)
  const retry = f.dispatch()
  assert.equal(retry.request.targetHost, f.old.host)
  assert.equal(retry.request.expectedBytes, first.request.expectedBytes)
  await f.response(retry)
  f.retained()
  f.offer()
  assert.equal(f.dispatch().request.targetHost, f.next, 'a new gesture can use the new evidence')
})
