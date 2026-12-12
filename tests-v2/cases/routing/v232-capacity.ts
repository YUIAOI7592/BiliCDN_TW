import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { start, finish, prepare } from '../../support/route-dispatch.ts'
import { slowScenario as scenario } from './slow-scenario.ts'

for (const [first, second, buffer, backup, change] of [
  [20, 20, 14, 30, false],
  [5, null, 14, 20, false],
  [5, 5, 14, 20, true],
  [8, 8, 14, 20, false],
  [8, 7.99, 14, 20, false],
  [7.99, 7.99, 14, 20, true],
  [9, 9, 10, 20, false],
  [9, 9, 8, 20, true],
  [9, 9, 8, 11.24, false],
  [9, 9, 8, 11.25, true],
] as const)
  test(`V232 capacity: ${first} then ${second} Mbps, buffer ${buffer}, backup ${backup}`, async (t) => {
    const f = await scenario(t)
    await f.transfer(first)
    if (second !== null) await f.transfer(second)
    await f.alternative(backup)
    for (const seconds of [buffer + 2, buffer + 1, buffer]) f.sample(seconds)
    assert.equal(f.choose(), change ? f.backup : f.current)
    assert.equal(f.evidence.get(f.current, 'video')?.circuitLevel, 0)
  })

test('V232 capacity: open and a stale or missing buffer cannot switch but a fresh send can', async (t) => {
  const f = await scenario(t)
  await f.transfer(5)
  await f.transfer(5)
  await f.alternative(20)
  assert.equal(f.routes.apply(f.url, 'video').decision.host, f.current)
  f.clock.advance(1601)
  assert.equal(f.choose(), f.current)
  f.routes.observePlaybackFacts(null)
  assert.equal(f.choose(), f.current)
  f.sample(15)
  await f.transfer(5)
  await f.transfer(5)
  assert.equal(f.choose(), f.backup)
})

test('V232 capacity: a slower completion vetoes an otherwise sufficient alternative', async (t) => {
  const f = await scenario(t)
  await f.transfer(5)
  await f.transfer(5)
  await f.alternative(20, f.backup, 900)
  f.pressure()
  assert.equal(f.choose(65536), f.current)
  assert.equal(f.choose(null), f.backup)
})

const third = TRUSTED_CATALOG[3],
  fourth = TRUSTED_CATALOG[4]
type Fixture = Awaited<ReturnType<typeof scenario>>
const send = (f: Fixture, serial: number) => start(f, f.url, serial, 'video', 'xhr-terminal')
async function switched(t: TestContext, onlyPair = false) {
  const f = await scenario(t, false, onlyPair)
  const original = f.routes.apply(f.url, 'video')
  await f.transfer(5)
  await f.transfer(5)
  await f.alternative(20)
  const next = send(f, 101)
  assert.equal(next.request.targetHost, f.backup)
  return { ...f, original, next, at: f.clock.monotonicNow() }
}
function falling(f: Fixture, last: number) {
  for (const value of [last + 2, last + 1, last]) f.sample(value)
}
async function slowAgain(f: Fixture, speed = 4) {
  f.sample(14)
  await f.transfer(speed)
  await f.transfer(speed)
}

for (const [delay, returning, change] of [
  [29_999, false, false],
  [30_000, false, true],
  [59_999, true, false],
  [60_000, true, true],
] as const)
  test(`V232 capacity: accepted switch at +${delay}ms return=${returning}`, async (t) => {
    const f = await switched(t)
    const target = returning ? f.current : third
    f.sample(14, delay - 1400)
    await slowAgain(f)
    await f.alternative(30, target)
    assert.equal(f.clock.monotonicNow() - f.at, delay)
    assert.equal(f.choose(), change ? target : f.backup)
  })

for (const [last, change] of [
  [6, false],
  [5.99, true],
] as const)
  test(`V232 emergency: falling to ${last}s during cooldown`, async (t) => {
    const f = await switched(t)
    await slowAgain(f)
    await f.alternative(20, third)
    falling(f, last)
    const work = send(f, 102)
    assert.equal(work.request.targetHost, change ? third : f.backup)
    if (change) {
      await slowAgain(f)
      await f.alternative(20, fourth)
      falling(f, 4)
      assert.equal(f.choose(), third)
    }
  })

test('V232 emergency: one sample on the new host and stale pressure cannot bypass cooldown', async (t) => {
  const f = await switched(t)
  f.sample(10)
  await f.transfer(4)
  await f.alternative(20, third)
  falling(f, 5)
  assert.equal(f.choose(), f.backup)
  await f.transfer(4)
  f.clock.advance(2001)
  assert.equal(f.choose(), f.backup)
  falling(f, 5)
  assert.equal(f.choose(), third)
})

test('V232 capacity: pause and rate changes clear slow samples but keep an accepted switch', async (t) => {
  const f = await switched(t)
  f.routes.observePlaybackFacts(null)
  f.routes.observePlaybackRate(1)
  f.routes.observePlaybackRate(2)
  await slowAgain(f)
  await f.alternative(20, third)
  assert.equal(f.choose(), f.backup)
  f.pressure()
  assert.equal(f.choose(), f.backup)
})

for (const [kind, target] of [
  ['fresh', 'original'],
  ['late', 'stay'],
  ['small', 'stay'],
  ['ineligible', 'stay'],
  ['revoked', 'stay'],
  ['alternative', 'third'],
] as const)
  test(`V232 emergency: return evidence ${kind}`, async (t) => {
    const f = await switched(t)
    await slowAgain(f)
    assert.equal(f.session.get().affinity?.host, f.backup)
    const excluded = new Set(TRUSTED_CATALOG.filter((h) => h !== f.current))
    assert.equal(f.routes.proposeChallenge(f.rep, false, excluded), null)
    if (kind === 'alternative') await f.alternative(12, third)
    // The ordinary six-hour eligibility gate above stays closed. Inject a result
    // only at the evidence boundary to exercise the independent return proof.
    await f.alternative(40, f.current)
    const startedTick = kind === 'late' ? f.at - 1 : f.clock.monotonicNow()
    f.clock.advance(100)
    const committed = await f.routes.recordChallenge(
      f.original,
      kind === 'small' ? 16 * 1024 : 384 * 1024,
      100,
      10,
      'success',
      null,
      () => kind !== 'revoked',
      { timingBasis: 'probe-reader', speedEligible: kind !== 'ineligible', startedTick },
    )
    assert.equal(committed, kind !== 'revoked')
    falling(f, 5)
    assert.equal(
      f.choose(),
      target === 'original' ? f.current : target === 'third' ? third : f.backup,
    )
  })

for (const failure of ['timeout', 'http-5xx'] as const)
  test(`V232 capacity: ${failure} can escape to the only legal cooling host`, async (t) => {
    const f = await switched(t, true)
    if (failure === 'timeout') {
      const { request, applied } = f.next
      f.clock.advance(100)
      await f.routes.observe({
        ...request,
        request,
        finalHost: request.targetHost,
        streamKey: applied.streamKey,
        status: 0,
        bytes: 0,
        elapsedMs: 100,
        ttfbMs: null,
        completedAt: f.clock.now(),
        outcome: 'failure',
        failureKind: 'timeout',
        nativeXhrTimeout: true,
        trustedTerminal: true,
      })
    } else await finish(f, f.next, 'http-5xx')
    assert.equal(f.routes.networkProtected('video'), false)
    assert.equal(f.choose(), f.current)
  })

for (const delayed of [false, true])
  test(`V232 emergency: rearm requires both thirty seconds and three recovered samples delayed=${delayed}`, async (t) => {
    const f = await switched(t)
    await slowAgain(f)
    await f.alternative(20, third)
    falling(f, 5)
    assert.equal(send(f, 102).request.targetHost, third)
    const used = () => f.routes.snapshot().stability?.emergencyUsed
    if (delayed) {
      f.sample(10, 30_000)
      f.sample(10)
      f.sample(9.99)
      f.sample(10)
    } else f.sample(10, 27_000)
    f.sample(10)
    assert.equal(used(), true)
    f.sample(10)
    if (!delayed) {
      assert.equal(used(), true)
      f.sample(10)
    }
    assert.equal(used(), false)
  })

test('V232 emergency: late ordinary success improves old capacity without granting early return', async (t) => {
  const f = await scenario(t)
  const old = send(f, 90)
  await f.transfer(5)
  await f.transfer(5)
  await f.alternative(20)
  assert.equal(send(f, 101).request.targetHost, f.backup)
  await slowAgain(f)
  const { request, applied } = old
  const elapsedMs = f.clock.now() - request.startedAt
  await f.routes.observe({
    ...request,
    request,
    finalHost: request.targetHost,
    streamKey: applied.streamKey,
    status: 206,
    bytes: elapsedMs * 12500,
    elapsedMs,
    ttfbMs: 20,
    completedAt: f.clock.now(),
    outcome: 'success',
    trustedTerminal: true,
    circuitVerified: true,
    responseUrlMatchesRequest: true,
    speedEligible: true,
  })
  assert.equal(f.evidence.get(f.current, 'video')?.samples.at(-1)?.throughputMbps, 100)
  assert.equal(f.session.get().affinity?.host, f.backup)
  falling(f, 5)
  assert.equal(f.choose(), f.backup)
})

test('V232 capacity: a rejected provisional change cannot consume cooldown or suppress the next eligible send', async (t) => {
  const f = await scenario(t)
  await f.transfer(5)
  await f.transfer(5)
  await f.alternative(20)
  const offered = prepare(f, f.url, 101, 'video', 'xhr-terminal')
  assert.equal(offered.request.targetHost, f.backup)
  f.routes.dispatchRejected(offered.request)
  f.sample(14)
  assert.equal(f.routes.snapshot().stability?.cooldownSeconds ?? 0, 0)
  assert.equal(send(f, 102).request.targetHost, f.backup)
  f.sample(14)
  assert.equal(f.routes.snapshot().stability?.cooldownSeconds, 29)
})

test('V232 capacity: a reentrant acceptance owns the only switch despite stale callbacks', async (t) => {
  const f = await scenario(t)
  await f.transfer(5)
  await f.transfer(5)
  await f.alternative(20)
  const outer = prepare(f, f.url, 101, 'video', 'xhr-terminal')
  assert.equal(outer.request.targetHost, f.backup)
  assert.equal(f.routes.fixedDispatchCurrent(outer.request, outer.applied), true)
  const inner = prepare(f, f.url, 102, 'video', 'xhr-terminal')
  assert.equal(f.routes.fixedDispatchCurrent(inner.request, inner.applied), true)
  f.routes.dispatchAccepted(inner.request)
  assert.equal(inner.request.targetHost, f.backup)
  f.sample(14)
  f.routes.dispatchRejected(outer.request)
  f.routes.dispatchAccepted(outer.request)
  f.routes.dispatchAccepted(inner.request)
  assert.equal(f.routes.latestRequested('video')?.requestId, inner.request.requestId)
  assert.equal(f.routes.snapshot().stability?.cooldownSeconds, 29)
  await slowAgain(f)
  await f.alternative(20, third)
  assert.equal(f.choose(), f.backup)
})

for (const accept of [true, false])
  test(`V232 capacity: nested refusal restores the outer send accepted=${accept}`, async (t) => {
    const f = await scenario(t)
    await f.transfer(5)
    await f.transfer(5)
    await f.alternative(20)
    const outer = prepare(f, f.url, 101, 'video', 'xhr-terminal')
    const inner = prepare(f, f.url, 102, 'video', 'xhr-terminal')
    assert.equal(inner.request.targetHost, f.backup)
    assert.equal(f.routes.fixedDispatchCurrent(inner.request, inner.applied), true)
    f.routes.dispatchRejected(inner.request)
    assert.equal(f.routes.latestRequested('video')?.requestId, outer.request.requestId)
    assert.equal(f.routes.fixedDispatchCurrent(outer.request, outer.applied), true)
    if (accept) f.routes.dispatchAccepted(outer.request)
    else f.routes.dispatchRejected(outer.request)
    f.routes.dispatchAccepted(inner.request)
    f.sample(14)
    assert.equal(f.routes.latestRequested('video')?.targetHost, accept ? f.backup : f.current)
    assert.equal(f.routes.snapshot().stability?.cooldownSeconds ?? 0, accept ? 29 : 0)
    if (!accept) assert.equal(send(f, 103).request.targetHost, f.backup)
  })

test('V232 emergency: revoking playback before dispatch releases the emergency opportunity', async (t) => {
  const f = await switched(t)
  await slowAgain(f)
  await f.alternative(20, third)
  falling(f, 5)
  const offered = prepare(f, f.url, 102, 'video', 'xhr-terminal')
  assert.equal(offered.request.targetHost, third)
  assert.equal(f.routes.fixedDispatchCurrent(offered.request, offered.applied), true)
  f.routes.observePlaybackFacts(null)
  assert.equal(f.routes.fixedDispatchCurrent(offered.request, offered.applied), false)
  f.routes.dispatchRejected(offered.request)
  await slowAgain(f)
  falling(f, 5)
  assert.equal(f.routes.snapshot().stability?.emergencyUsed, false)
  assert.equal(send(f, 103).request.targetHost, third)
  f.sample(5)
  assert.equal(f.routes.snapshot().stability?.emergencyUsed, true)
})

test('V232 capacity: a flat eight second buffer keeps the slow host until real pressure', async (t) => {
  const f = await scenario(t)
  await f.transfer(5)
  await f.transfer(5)
  await f.alternative(20)
  for (let index = 0; index < 3; index++) f.sample(8)
  assert.equal(f.choose(), f.current)
  f.sample(7.5)
  f.sample(7)
  assert.equal(f.choose(), f.backup)
})

for (const native of [false, true])
  test(`V232 capacity: a stale planned switch cannot replace an accepted inner dispatch native=${native}`, async (t) => {
    const f = await scenario(t, native)
    await f.transfer(5)
    await f.transfer(5)
    await f.alternative(20)
    const inner: ReturnType<typeof start>[] = []
    let reentered = false
    f.scope.defer(
      f.routes.subscribe((event) => {
        if (
          reentered ||
          event.type !== 'route-planned' ||
          event.decision.reason !== 'slow-alternative'
        )
          return
        reentered = true
        f.routes.observePlaybackFacts(null)
        inner.push(send(f, 100))
      }),
    )
    const outer = prepare(f, f.url, 101, 'video', 'xhr-terminal')
    assert.equal(inner.length, 1)
    assert.equal(inner[0]!.request.targetHost, f.current)
    assert.equal(outer.request.targetHost, f.backup)
    assert.equal(f.routes.fixedDispatchCurrent(outer.request, outer.applied), false)
    f.routes.dispatchRejected(outer.request)
    assert.equal(f.choose(), f.current)
    assert.equal(f.routes.latestRequested('video')?.targetHost, f.current)
    assert.equal(f.routes.latestRequested('video')?.requestId, inner[0]!.request.requestId)
  })
