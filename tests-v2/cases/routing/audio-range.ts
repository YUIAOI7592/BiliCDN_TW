import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { requestId } from '../../../src-v2/domain/model.ts'
import { type RequestContext } from '../../../src-v2/domain/transport-model.ts'
import { testScope } from '../../support/scope.ts'
import { fixture, media } from './routing-fixture.ts'
import { slowScenario } from './slow-scenario.ts'
import { start, prepare } from '../../support/route-dispatch.ts'

const firstRange = { start: 100, end: 4099, length: 4000 }
const secondRange = { start: 4100, end: 8099, length: 4000 }

function audioFixture(t: TestContext) {
  const f = fixture(testScope(t))
  const url = media('audio-range', 'audio.m4s')
  function register(
    resource: string,
    key: string,
    kind: 'audio' | 'video' = 'audio',
    backups: readonly string[] = [],
  ) {
    const { generation, epoch } = f.session.get()
    const rep = f.vault.register({
      generation,
      epoch,
      kind,
      key,
      codec: kind === 'audio' ? 'mp4a' : 'av1',
      height: kind === 'audio' ? 0 : 1080,
      bandwidth: 160_000,
      urls: [resource, ...backups],
      source: 'trusted-api',
      refreshTrustedSources: true,
    })
    assert.ok(rep)
    return rep
  }
  const rep = register(url, 'audio')
  let serial = 0
  function choose(
    resource = url,
    range = true,
    basis: 'xhr-terminal' | 'fetch-consumer' = 'xhr-terminal',
  ) {
    return f.routes.apply(
      resource,
      null,
      undefined,
      false,
      firstRange.length,
      basis,
      range ? firstRange : null,
    )
  }
  function dispatch(resource = url, started = true, range = true) {
    const applied = choose(resource, range)
    const id = applied.context
    assert.ok(id && applied.url && applied.decision.host && applied.sourceHost)
    const request: RequestContext = {
      requestId: requestId(`audio-range-${++serial}`),
      generation: id.generation,
      epoch: id.epoch,
      representation: id.representation,
      authorityRevision: id.authorityRevision,
      routePolicyRevision: f.routes.policyRevision(),
      kind: id.kind,
      decisionId: applied.decision.id,
      attributionStatus: applied.attributionStatus!,
      attributionSource: applied.attributionSource!,
      ...(applied.mediaRangeEligible && { mediaRangeEligible: true }),
      routeType: applied.decision.routeType,
      originalHost: new URL(resource).host,
      targetHost: applied.decision.host,
      sourceHost: applied.sourceHost,
      playurlHostChanged: false,
      playurlOutput: null,
      hostChanged: false,
      startedAt: f.clock.now(),
      timingBasis: 'xhr-terminal',
      expectedBytes: firstRange.length,
    }
    const owned = f.routes.prepareRequest(request)
    if (started) {
      f.routes.requestStarted(owned)
      f.routes.dispatchAccepted(owned)
    }
    return owned
  }
  return { f, rep, url, register, choose, dispatch }
}

test('V233 Range: an accepted same-host completion does not end avoidance for Fetch or XHR', (t) => {
  const c = audioFixture(t)
  const first = c.dispatch(),
    second = c.dispatch()
  c.f.routes.noteMediaRange(first, firstRange, 'oversized')
  c.f.routes.noteMediaRange(second, firstRange, 'complete')
  for (const basis of ['fetch-consumer', 'xhr-terminal'] as const)
    assert.notEqual(c.choose(c.url, true, basis).decision.host, first.targetHost)
})

test('V233 Range: rejected and unaccepted native sends cannot avoid a host', (t) => {
  for (const rejected of [false, true]) {
    const c = audioFixture(t)
    const request = c.dispatch(c.url, false)
    c.f.routes.requestStarted(request)
    if (rejected) c.f.routes.dispatchRejected(request)
    c.f.routes.noteMediaRange(request, firstRange, 'oversized')
    assert.equal(c.choose().decision.host, request.targetHost)
  }
})

test('V233 Range: a delayed audio retry can stay once with recent same-resource proof, without clearing avoidance', (t) => {
  const c = audioFixture(t)
  const previous = c.dispatch()
  c.f.routes.noteMediaRange(previous, secondRange, 'complete')
  c.f.clock.advance(29_000)
  const bad = c.dispatch()
  c.f.routes.noteMediaRange(bad, firstRange, 'oversized')
  c.f.clock.advance(5999)
  assert.notEqual(c.choose().decision.host, bad.targetHost)
  c.f.clock.advance(1)
  assert.equal(c.dispatch().targetHost, bad.targetHost)
  assert.notEqual(c.choose().decision.host, bad.targetHost)
  assert.equal(c.f.routes.snapshot().mediaRanges?.[0]?.action, 'retained')
})

test('V233 Range: a pending audio retry reserves its proof until native acceptance or refusal', (t) => {
  const c = audioFixture(t)
  const routes = c.f.routes
  routes.noteMediaRange(c.dispatch(), secondRange, 'complete')
  const bad = c.dispatch()
  routes.noteMediaRange(bad, firstRange, 'oversized')
  c.f.clock.advance(6000)
  const outer = c.dispatch(c.url, false)
  assert.equal(outer.targetHost, bad.targetHost)
  routes.requestStarted(outer)
  const nested = c.dispatch(c.url, false)
  assert.notEqual(nested.targetHost, bad.targetHost)
  routes.requestStarted(nested)
  routes.dispatchRejected(nested)
  assert.notEqual(c.choose().decision.host, bad.targetHost)
  const unrelated = c.dispatch(c.url, false, false)
  routes.requestStarted(unrelated)
  routes.dispatchRejected(unrelated)
  assert.equal(routes.latestRequested('audio'), outer)
  routes.dispatchRejected(outer)
  assert.equal(routes.latestRequested('audio'), bad)
  assert.equal(c.dispatch().targetHost, bad.targetHost)
  assert.notEqual(c.choose().decision.host, bad.targetHost)
})

test('V233 Range: video avoids once, then urgent reuse consumes the shared allowance without bouncing', async (t) => {
  const f = await slowScenario(t, false, true)
  await f.alternative(40, f.current)
  const segment = { start: 0, end: 399999, length: 400000 }
  const send = (id: number) =>
    start(f, f.url, id, 'video', 'xhr-terminal', segment.length, true).request
  const initial = send(500)
  assert.equal(initial.targetHost, f.current)
  f.routes.noteMediaRange(initial, segment, 'oversized')
  const backup = send(501)
  assert.equal(backup.targetHost, f.backup)
  await f.transfer(5)
  await f.transfer(5)
  for (const seconds of [8, 7, 6]) f.sample(seconds)
  const check = () =>
    f.routes.apply(f.url, 'video', undefined, false, segment.length, 'xhr-terminal', segment)
  assert.equal(check().decision.host, f.backup)
  f.sample(5)
  const rejected = prepare(f, f.url, 502, 'video', 'xhr-terminal', segment.length, true)
  assert.equal(rejected.request.targetHost, f.current)
  f.routes.dispatchRejected(rejected.request)
  const rescue = send(503)
  assert.equal(rescue.targetHost, f.current)
  assert.equal(send(504).targetHost, f.current)
  f.sample(4)
  assert.equal(f.routes.snapshot().stability?.emergencyUsed, true)
  assert.equal(f.routes.snapshot().mediaRanges?.[0]?.action, 'emergency')
  f.routes.noteMediaRange(rescue, segment, 'outside-range')
  assert.notEqual(f.routes.snapshot().mediaRanges?.[0]?.action, 'emergency')
})

test('V233 Range: known insufficient video backup is not forced by an oversized response', async (t) => {
  const f = await slowScenario(t, false, true)
  await f.alternative(3)
  const { request } = start(f, f.url, 500, 'video', 'xhr-terminal', firstRange.length, true)
  f.routes.noteMediaRange(request, firstRange, 'oversized')
  assert.equal(
    start(f, f.url, 501, 'video', 'fetch-consumer', firstRange.length, true).request.targetHost,
    f.current,
  )
})

test('V233 Range: new faults extend a deadline once and old signals never extend it', (t) => {
  const c = audioFixture(t)
  const old = c.dispatch(),
    first = c.dispatch(),
    next = c.dispatch()
  c.f.routes.noteMediaRange(first, firstRange, 'oversized')
  c.f.clock.advance(10_000)
  c.f.routes.noteMediaRange(next, firstRange, 'outside-range')
  c.f.clock.advance(7000)
  c.f.routes.noteMediaRange(old, firstRange, 'oversized')
  c.f.routes.noteMediaRange(next, firstRange, 'oversized')
  assert.equal(c.f.routes.snapshot().mediaRanges?.[0]?.issue, 'outside-range')
  assert.notEqual(c.choose().decision.host, first.targetHost)
  c.f.clock.advance(8000)
  assert.equal(c.choose().decision.host, first.targetHost)
})

test('V233 Range: blocked challenge is rechecked after selection and before dispatch', (t) => {
  const c = audioFixture(t)
  const owner = c.dispatch()
  const excluded = new Set(TRUSTED_CATALOG.filter((host) => host !== owner.targetHost))
  const proposal = c.f.routes.proposeChallenge(c.rep, false, excluded)
  assert.ok(proposal)
  const live = c.f.routes.commitChallenge(proposal)
  assert.ok(live && live.isCurrent())
  c.f.routes.noteMediaRange(owner, firstRange, 'oversized')
  assert.equal(live.isCurrent(), false)
  assert.equal(c.f.routes.proposeChallenge(c.rep, false, excluded), null)
})

test('V233 Range: a real XHR timeout can escape to the only legal avoided host', async (t) => {
  const f = await slowScenario(t, false, true)
  const send = (n: number) => start(f, f.url, n, 'video', 'xhr-terminal', firstRange.length, true)
  const prior = send(500)
  f.routes.noteMediaRange(prior.request, firstRange, 'oversized')
  const { request, applied } = send(501)
  assert.equal(request.targetHost, f.backup)
  const done = f.routes.observe({
    ...request,
    request,
    streamKey: applied.streamKey,
    finalHost: null,
    status: 0,
    bytes: 0,
    ttfbMs: null,
    elapsedMs: 1000,
    completedAt: f.clock.now(),
    outcome: 'failure',
    failureKind: 'timeout',
    nativeXhrTimeout: true,
    trustedTerminal: true,
  })
  assert.equal(send(502).request.targetHost, prior.request.targetHost)
  await done
})

test('V233 Range: rejecting a prepared alternative leaves the original plan and cooldown intact', async (t) => {
  const f = await slowScenario(t, false, true)
  const send = (n: number) => prepare(f, f.url, n, 'video', 'xhr-terminal', firstRange.length, true)
  const primary = send(500)
  f.routes.dispatchAccepted(primary.request)
  f.routes.noteMediaRange(primary.request, firstRange, 'oversized')
  const next = send(501)
  assert.equal(next.request.targetHost, f.backup)
  assert.equal(f.routes.fixedDispatchCurrent(next.request, next.applied), true)
  f.routes.dispatchRejected(next.request)
  assert.equal(f.routes.snapshot().activePlan?.host, f.current)
  assert.equal(f.routes.snapshot().stability?.cooldownSeconds, 0)
  assert.equal(f.routes.snapshot().mediaRanges?.[0]?.action, 'pending')
  const retry = send(502)
  f.routes.invalidateForUserSetting()
  assert.equal(f.routes.fixedDispatchCurrent(retry.request, retry.applied), false)
  f.routes.dispatchAccepted(retry.request)
  assert.deepEqual(f.routes.snapshot().mediaRanges, [])
})

test('V233 Range: previewing an expired status never consumes the live routing observation', (t) => {
  const c = audioFixture(t)
  let tick = 100
  c.f.clock.monotonicNow = () => tick
  const first = c.dispatch()
  c.f.routes.noteMediaRange(first, firstRange, 'oversized')
  tick = 15_100
  assert.deepEqual(c.f.routes.snapshot().mediaRanges, [])
  tick = 101
  assert.notEqual(c.choose().decision.host, first.targetHost)
})

test('V233 Range: nested native dispatch keeps the accepted owner when either send refuses', async (t) => {
  for (const innerAccepts of [true, false]) {
    const f = await slowScenario(t, false, true)
    const prepareNext = (n: number) =>
      prepare(f, f.url, n, 'video', 'xhr-terminal', firstRange.length, true)
    const original = prepareNext(560)
    f.routes.dispatchAccepted(original.request)
    f.routes.noteMediaRange(original.request, firstRange, 'oversized')
    const outer = prepareNext(561),
      inner = prepareNext(562)
    assert.equal(inner.request.targetHost, f.backup)
    assert.equal(outer.request.targetHost, f.backup)
    if (innerAccepts) {
      f.routes.dispatchAccepted(inner.request)
      f.routes.dispatchRejected(outer.request)
    } else {
      f.routes.dispatchRejected(inner.request)
      assert.equal(f.routes.fixedDispatchCurrent(outer.request, outer.applied), true)
      f.routes.dispatchAccepted(outer.request)
    }
    assert.equal(
      f.routes.latestRequested('video')?.requestId,
      (innerAccepts ? inner : outer).request.requestId,
    )
    assert.equal(f.routes.snapshot().activePlan?.host, f.backup)
    assert.equal(f.routes.snapshot().mediaRanges?.[0]?.action, 'alternative')
  }
})

test('audio Range reroutes two admitted nonreplaceable Native URLs without generating a Catalog URL', async (t) => {
  const c = audioFixture(t)
  const a = 'http://a.localhost/upgcxcode/audio.m4s?route=A'
  const b = 'http://b.localhost/upgcxcode/audio.m4s?route=B'
  await c.f.settings.update({
    considerNativeSources: true,
    catalogOverrides: Object.fromEntries(TRUSTED_CATALOG.map((host) => [host, false])),
  })
  const rep = c.register(a, 'native-only', 'audio', [b])
  c.f.routes.unlockNative(rep, 'b.localhost')
  const first = c.dispatch(a)
  assert.equal(first.targetHost, 'a.localhost')
  c.f.routes.noteMediaRange(first, firstRange, 'oversized')
  const next = c.choose(a)
  assert.equal(next.url, b)
  assert.equal(next.mediaRangeEligible, true)
  assert.notEqual(c.choose(a + '&another=resource').mediaRangeEligible, true)
})

test('audio Range skips the marked host on the next eligible XHR in normal and Catalog-only routing', async (t) => {
  for (const considerNativeSources of [true, false]) {
    const c = audioFixture(t)
    await c.f.settings.update({ considerNativeSources })
    const owner = c.dispatch()
    c.f.routes.noteMediaRange(owner, firstRange, 'oversized')
    assert.equal(c.choose(c.url, false).decision.host, owner.targetHost)
    assert.notEqual(c.choose(c.url, true, 'fetch-consumer').decision.host, owner.targetHost)
    assert.equal(c.f.routes.snapshot().affinity, null)
    const next = c.choose()
    assert.ok(next.url)
    assert.notEqual(new URL(next.url).host, owner.targetHost)
    assert.equal(next.mediaRangeEligible, true)
    if (!considerNativeSources)
      assert.ok(TRUSTED_CATALOG.some((host) => host === next.decision.host))
  }
})

test('audio Range retains avoidance after a newer completion and ignores late older anomalies', (t) => {
  for (const scenario of ['matching', 'different', 'older', 'new-complete-before-old-bad']) {
    const c = audioFixture(t)
    const earlier = c.dispatch(),
      later = c.dispatch()
    if (scenario === 'new-complete-before-old-bad') {
      c.f.routes.noteMediaRange(later, firstRange, 'complete')
      c.f.routes.noteMediaRange(earlier, firstRange, 'oversized')
    } else {
      c.f.routes.noteMediaRange(scenario === 'older' ? later : earlier, firstRange, 'oversized')
      c.f.routes.noteMediaRange(
        scenario === 'older' ? earlier : later,
        scenario === 'different' ? secondRange : firstRange,
        'complete',
      )
    }
    assert.equal(
      c.choose().decision.host === earlier.targetHost,
      scenario === 'new-complete-before-old-bad',
      scenario,
    )
  }
})

test('audio Range expires at 15000 monotonic milliseconds and cannot escape fixed or single-source policy', async (t) => {
  for (const scenario of ['before', 'expiry', 'only', 'fixed']) {
    const c = audioFixture(t)
    const owner = c.dispatch()
    if (scenario === 'only')
      await c.f.settings.update({
        catalogOverrides: Object.fromEntries(
          TRUSTED_CATALOG.map((host) => [host, host === owner.targetHost]),
        ),
      })
    if (scenario === 'fixed') await c.f.settings.update({ fixedHost: owner.targetHost })
    c.f.routes.noteMediaRange(owner, firstRange, 'oversized')
    c.f.clock.advance(scenario === 'expiry' ? 15_000 : 14_999)
    assert.equal(c.choose().decision.host === owner.targetHost, scenario !== 'before', scenario)
  }
})

test('audio Range rejects weak and promoted aliases and preserves unrelated media choices', (t) => {
  const c = audioFixture(t)
  const owner = c.dispatch()
  c.f.routes.noteMediaRange(owner, firstRange, 'oversized')
  const weak = media('audio-range', 'audio.m4s', 'different')
  const first = c.choose(weak)
  assert.notEqual(first.mediaRangeEligible, true)
  assert.ok(first.url)
  // Even an explicit alias for this other signature supplies no trusted resource proof.
  c.f.vault.registerAlias(c.rep, first.url)
  assert.notEqual(c.choose(first.url).mediaRangeEligible, true)
  assert.equal(c.choose(first.url).decision.host, owner.targetHost)
  for (const kind of ['video', 'audio'] as const) {
    const other = media('audio-range', `${kind}-other.m4s`)
    c.register(other, kind + '-other', kind)
    assert.equal(c.choose(other).decision.host, owner.targetHost)
  }
  assert.notEqual(c.choose().decision.host, owner.targetHost)
})

test('audio Range rejects copied, only prepared and retired audio owners', (t) => {
  for (const scenario of ['copy', 'prepared', 'policy', 'authority', 'representation', 'epoch']) {
    const c = audioFixture(t)
    const owner = c.dispatch(c.url, scenario !== 'prepared')
    let current = c.url
    if (scenario === 'policy') c.f.routes.invalidateForUserSetting()
    if (scenario === 'authority') {
      current = media('audio-range', 'new-authority.m4s')
      assert.equal(c.register(current, 'audio'), c.rep)
    }
    if (scenario === 'representation') {
      const other = media('audio-range', 'other-language.m4s')
      c.register(other, 'other-language')
      c.dispatch(other)
      c.dispatch(c.url)
    }
    if (scenario === 'epoch') c.f.routes.resetEpoch()
    c.f.routes.noteMediaRange(scenario === 'copy' ? { ...owner } : owner, firstRange, 'oversized')
    assert.equal(c.choose(current).decision.host, owner.targetHost, scenario)
  }
})

test('audio Range keeps other bad ranges when the same host supplies one valid partial response', (t) => {
  const c = audioFixture(t)
  const first = c.dispatch(),
    second = c.dispatch(),
    recovered = c.dispatch()
  c.f.routes.noteMediaRange(first, firstRange, 'oversized')
  c.f.routes.noteMediaRange(second, secondRange, 'oversized')
  c.f.routes.noteMediaRange(recovered, secondRange, 'complete')
  assert.notEqual(c.choose().decision.host, first.targetHost)
})

test('audio Range retains the backup after a newer in-flight completion', (t) => {
  const c = audioFixture(t)
  const bad = c.dispatch(),
    good = c.dispatch()
  const original = c.choose()
  c.f.routes.noteMediaRange(bad, firstRange, 'oversized')
  const backup = c.choose()
  assert.ok(backup.url && original.url && backup.decision.host !== original.decision.host)
  c.f.vault.registerOutput(
    c.rep,
    c.url,
    backup.url,
    [original.url],
    backup.decision.id,
    'trusted-api',
    true,
  )
  c.f.routes.noteMediaRange(good, firstRange, 'complete')
  assert.equal(c.choose(original.url).decision.host, backup.decision.host)
})

test('audio Range caps cross-request results at 32 and ignores the invalidated monotonic clock', (t) => {
  for (const scenario of ['32', '33', 'clock-backwards', 'clock-missing']) {
    const c = audioFixture(t)
    let tick = 1000
    c.f.clock.monotonicNow = () => tick
    const bad = c.dispatch()
    const parallel = Array.from({ length: 32 }, () => c.dispatch())
    c.f.routes.noteMediaRange(bad, firstRange, 'oversized')
    const count = scenario === '33' ? 32 : 31
    for (let i = 0; i < count; i++) {
      const start = firstRange.end + 1 + i * firstRange.length
      const end = start + firstRange.length - 1
      c.f.routes.noteMediaRange(parallel[i]!, { start, end, length: firstRange.length }, 'complete')
    }
    if (scenario === 'clock-backwards') tick--
    if (scenario === 'clock-missing') tick = NaN
    assert.equal(c.choose().decision.host === bad.targetHost, scenario !== '32', scenario)
  }
})
