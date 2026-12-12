import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { capacityGrade, improvesSlowRoute } from '../../../src-v2/domain/route-capacity.ts'
import { type TransportObservation } from '../../../src-v2/domain/transport-model.ts'
import { dash, fixture, media } from './routing-fixture.ts'
import { start, finish } from '../../support/route-dispatch.ts'
import { testScope } from '../../support/scope.ts'

async function scenario(t: Parameters<typeof testScope>[0], native = false) {
  const f = fixture(testScope(t)),
    url = media('231/100', 'video.m4s')
  if (native) await f.settings.update({ considerNativeSources: true })
  assert.equal(f.adapter.transform(dash(url)).accepted, true)
  await finish(f, start(f, url, 1))
  await finish(f, start(f, url, 2))
  const initial = f.routes.latestRequested('video')!,
    rep = initial.representation!,
    current = initial.targetHost,
    backup = TRUSTED_CATALOG[2]
  assert.notEqual(current, backup)
  assert.equal(f.session.get().representation, rep)
  let serial = 2
  const transfer = async (mbps: number, overrides: Partial<TransportObservation> = {}) => {
    const { request, applied } = start(f, url, ++serial, 'video', 'xhr-terminal')
    f.clock.advance(200)
    await f.routes.observe({
      ...request,
      request,
      finalHost: request.targetHost,
      streamKey: applied.streamKey,
      status: 206,
      bytes: mbps * 25000,
      ttfbMs: 20,
      elapsedMs: 200,
      completedAt: f.clock.now(),
      outcome: 'success',
      circuitVerified: true,
      responseUrlMatchesRequest: true,
      ...overrides,
    })
  }
  const sample = (seconds: number, delay = 1000) => {
    f.clock.advance(delay)
    const request = f.routes.latestRequested('video')!
    f.routes.observePlaybackFacts({
      generation: request.generation,
      epoch: request.epoch,
      representation: request.representation,
      authorityRevision: request.authorityRevision!,
      routePolicyRevision: request.routePolicyRevision,
      selectionRevision: request.selectionRevision!,
      sampledAt: f.clock.now(),
      sampledTick: f.clock.monotonicNow(),
      playbackRate: f.routes.playbackRate(),
      bufferAheadSec: seconds * f.routes.playbackRate(),
      playbackRevision: 0,
      playableBufferSec: seconds,
    })
  }
  const pressure = () => {
    for (const seconds of [11, 10, 9]) sample(seconds)
  }
  const alternative = async (mbps: number, host: string = backup, ttfbMs = 20) => {
    for (let i = 0; i < 2; i++)
      await f.evidence.record(host, 'video', {
        requestId: 'alternative-' + ++serial,
        at: f.clock.now(),
        source: 'transport',
        outcome: 'success',
        throughputMbps: mbps,
        ttfbMs,
        failureKind: null,
        bytes: mbps * 125000,
        elapsedMs: 1000,
        timingBasis: 'xhr-terminal',
      })
  }
  sample(14)
  const choose = (bytes: number | null = null) =>
    f.routes.apply(url, 'video', undefined, false, bytes, 'xhr-terminal').decision.host
  return { ...f, current, backup, rep, url, transfer, sample, pressure, alternative, choose }
}

for (const native of [false, true]) {
  test(`V231 slow: a 5 to 8 Mbps improvement uses the next ordinary request native=${native}`, async (t) => {
    const f = await scenario(t, native)
    await f.transfer(5)
    await f.transfer(5)
    await f.alternative(8)
    f.pressure()
    assert.equal(f.choose(), f.backup)
    assert.equal(f.session.get().affinity?.host, f.current)
    assert.equal(f.evidence.get(f.current, 'video')?.circuitLevel, 0)
  })
}

test('V231 slow: grades and conservative speed and timing cutoffs are inclusive', () => {
  assert.deepEqual([null, NaN, 0.49, 0.5, 0.8, 1, 1.35].map(capacityGrade), [
    'unknown',
    'unknown',
    'critical',
    'slow',
    'marginal',
    'adequate',
    'ample',
  ])
  const base = {
    capacityConfidence: 'sufficient' as const,
    safeThroughputMbps: 5,
    demandRatio: 0.5,
    estimatedCompletionMs: 1000,
  }
  const better = { ...base, safeThroughputMbps: 6.25, estimatedCompletionMs: 800 }
  assert.equal(improvesSlowRoute(base, better), true)
  assert.equal(improvesSlowRoute(base, { ...better, safeThroughputMbps: 6.24 }), false)
  assert.equal(improvesSlowRoute(base, { ...better, estimatedCompletionMs: 801 }), false)
  assert.equal(improvesSlowRoute(base, { ...better, estimatedCompletionMs: null }), true)
  assert.equal(improvesSlowRoute(base, { ...better, capacityConfidence: 'historical' }), false)
})

test('V231 slow: only consecutive distinct ordinary trusted transfers can start a challenge', async (t) => {
  const f = await scenario(t)
  await f.transfer(5)
  await f.transfer(5, { circuitVerified: false })
  await f.transfer(5, { responseUrlMatchesRequest: false })
  await f.transfer(5, { speedEligible: false })
  await f.transfer(5, { outcome: 'abort' })
  await f.transfer(5, { bytes: 65535 })
  assert.equal(f.routes.slowChallengeNeeded(f.rep), false)
  await f.transfer(10)
  await f.transfer(5)
  assert.equal(f.routes.slowChallengeNeeded(f.rep), false)
  await f.transfer(5)
  assert.equal(f.routes.slowChallengeNeeded(f.rep), true)
  f.sample(13, 30_001)
  assert.equal(f.routes.slowChallengeNeeded(f.rep), false)
})

test('V231 slow: pause and a 2x to 1x to 2x transition reset the streak without erasing capacity', async (t) => {
  const f = await scenario(t)
  await f.transfer(5)
  await f.transfer(5)
  assert.equal(f.routes.slowChallengeNeeded(f.rep), true)
  f.routes.observePlaybackFacts(null)
  f.sample(14)
  await f.transfer(5)
  assert.equal(f.routes.slowChallengeNeeded(f.rep), false)
  await f.transfer(5)
  assert.equal(f.routes.slowChallengeNeeded(f.rep), true)
  f.routes.observePlaybackRate(1)
  f.sample(14)
  await f.transfer(5)
  await f.transfer(5)
  assert.equal(f.routes.slowChallengeNeeded(f.rep), false)
  f.routes.observePlaybackRate(2)
  f.sample(14)
  await f.transfer(5)
  assert.equal(f.routes.slowChallengeNeeded(f.rep), false)
  assert.equal(f.evidence.get(f.current, 'video')?.samples.at(-1)?.throughputMbps, 5)
})

test('V231 slow: enough capacity suppresses probing and allows normal selection even without pressure', async (t) => {
  const f = await scenario(t)
  await f.transfer(5)
  await f.transfer(5)
  assert.equal(f.routes.slowChallengeNeeded(f.rep), true)
  await f.alternative(20)
  assert.equal(f.routes.slowChallengeNeeded(f.rep), false)
  assert.equal(f.choose(), f.backup)
})

test('V231 slow: a pause during the final owner check cancels a pending challenge', async (t) => {
  const f = await scenario(t)
  await f.transfer(5)
  await f.transfer(5)
  assert.equal(f.routes.slowChallengeNeeded(f.rep), true)
  const read = f.evidence.get.bind(f.evidence),
    restrictions = f.restrictions.snapshot.bind(f.restrictions)
  let rankedBackup = false,
    paused = false
  f.evidence.get = (host, kind) => {
    if (host === f.backup && kind === 'video') rankedBackup = true
    return read(host, kind)
  }
  f.restrictions.snapshot = (kind) => {
    if (rankedBackup && !paused) {
      paused = true
      f.routes.observePlaybackFacts(null)
    }
    return restrictions(kind)
  }
  const challenge = f.routes.slowChallengeNeeded(f.rep)
  assert.equal(paused, true)
  assert.equal(challenge, false)
})

test('V231 slow: 5 to 5.5 Mbps cannot move the route or open a circuit under pressure', async (t) => {
  const f = await scenario(t)
  await f.transfer(5)
  await f.transfer(5)
  await f.alternative(5.5)
  f.pressure()
  assert.equal(f.choose(), f.current)
  assert.equal(f.evidence.get(f.current, 'video')?.circuitLevel, 0)
})

test('V231 slow: three fresh ticks must span two seconds and lose a second below ten', async (t) => {
  const f = await scenario(t)
  await f.transfer(5)
  await f.transfer(5)
  await f.alternative(8)
  for (const seconds of [12, 11, 10]) f.sample(seconds)
  assert.equal(f.choose(), f.current)
  f.sample(9, 999)
  assert.equal(f.choose(), f.current)
  for (const seconds of [9, 8.9, 8.8]) f.sample(seconds)
  assert.equal(f.choose(), f.current)
  f.pressure()
  f.clock.advance(2001)
  assert.equal(f.choose(), f.current)
  f.pressure()
  assert.equal(f.choose(), f.backup)
})

test('V231 slow: a comparable high TTFB vetoes a quicker payload only for matching timing', async (t) => {
  const f = await scenario(t)
  await f.transfer(5)
  await f.transfer(5)
  await f.alternative(8, f.backup, 900)
  f.pressure()
  assert.equal(f.choose(65536), f.current)
  assert.equal(
    f.routes.apply(f.url, 'video', undefined, false, 65536, 'fetch-consumer').decision.host,
    f.backup,
  )
})

test('V231 slow: a committed switch waits thirty seconds before another improvement', async (t) => {
  const f = await scenario(t)
  await f.transfer(5)
  await f.transfer(5)
  await f.alternative(8)
  f.pressure()
  assert.equal(start(f, f.url, 101, 'video', 'xhr-terminal').request.targetHost, f.backup)
  f.sample(14)
  await f.transfer(4)
  await f.transfer(4)
  const third = TRUSTED_CATALOG[3]
  await f.alternative(9, third)
  f.pressure()
  assert.equal(f.choose(), f.backup)
  f.sample(14, 23000)
  f.pressure()
  assert.equal(f.choose(), third)
})

test('V231 slow: return to the previous source is deferred for sixty seconds', async (t) => {
  const f = await scenario(t)
  await f.transfer(5)
  await f.transfer(5)
  await f.alternative(8)
  f.pressure()
  assert.equal(start(f, f.url, 101, 'video', 'xhr-terminal').request.targetHost, f.backup)
  for (const expected of [f.backup, f.current]) {
    f.sample(14, 30000)
    await f.transfer(3)
    await f.transfer(3)
    f.pressure()
    assert.equal(f.choose(), expected)
  }
})
