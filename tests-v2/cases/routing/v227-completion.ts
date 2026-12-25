import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rankRoutes, type RankRoutesInput } from '../../../src-v2/domain/routing.ts'
import { emptyEvidence } from '../../../src-v2/domain/evidence.ts'
import { evaluateEarlyRetry } from '../../../src-v2/domain/early-retry.ts'
import { type EvidenceSample, type RouteEvidence } from '../../../src-v2/domain/evidence-model.ts'
import { closedRangeLength, predictCompletionMs } from '../../../src-v2/domain/route-completion.ts'
import { seekRouteCompletion } from '../../../src-v2/domain/seek-route.ts'

const now = 2_000_000_000_000
function facts(incomplete = false, age = 0, requestBytes: number | null = 65536): RankRoutesInput {
  const rows = new Map<string, RouteEvidence>(
    ['fast-start.example', 'fast-body.example'].map((host, index) => [
      host,
      {
        ...emptyEvidence(host, 'video'),
        samples: [0, 1].map((i) => ({
          requestId: host + i,
          at: now,
          source: 'transport' as const,
          outcome: 'success' as const,
          throughputMbps: index === 0 ? 10 : 20,
          ttfbMs: index === 0 ? 10 : 300,
          failureKind: null,
          timingBasis: 'xhr-terminal' as const,
          ...(incomplete && index === 0
            ? {}
            : { bytes: 1_000_000, elapsedMs: index === 0 ? 800 : 400 }),
        })),
        updatedAt: now,
      },
    ]),
  )
  return {
    candidates: [...rows.keys()].map((host) => ({
      host,

      type: 'catalog-generated' as const,
      kind: 'video' as const,
    })),
    evidenceFor: (host: string) => rows.get(host) ?? null,
    restrictions: {
      disabledCatalogHosts: new Set<string>(),
      defaultUnavailableHosts: new Set<string>(),
      blackHosts: new Set<string>(),
      deadHosts: new Set<string>(),
      hostLocked: new Set<string>(),
    },
    demand: { kind: 'video' as const, requiredMbps: 5, highDemand: false },
    fixedHost: null,
    current: null,
    boundary: 'startup' as const,
    failedHost: null,
    completionBudget: {
      requestBytes,
      playableBufferSec: 1,
      sampledAt: now - age,
      timingBasis: 'xhr-terminal',
    },
  }
}
test('V227 completion: a small request prefers fast response over greater body capacity', () => {
  const rows = rankRoutes(facts(), now)
  assert.equal(rows[0]?.candidate.host, 'fast-start.example')
  assert.equal(Reflect.get(rows[0]!, 'comparisonMode'), 'completion')
})
test('V227 completion: an incomplete candidate switches its entire cohort to throughput comparison', () => {
  const rows = rankRoutes(facts(true), now)
  assert.equal(rows[0]?.candidate.host, 'fast-body.example')
  assert.ok(rows.every((row) => Reflect.get(row, 'comparisonMode') === 'throughput'))
})
for (const [age, host] of [
  [2000, 'fast-start.example'],
  [2001, 'fast-body.example'],
] as const) {
  test(`V227 completion: playback fact age ${age}ms is bounded`, () => {
    assert.equal(rankRoutes(facts(false, age), now)[0]?.candidate.host, host)
  })
}
test('V227 completion: missing size keeps throughput ordering without fabricating bytes', () => {
  assert.equal(rankRoutes(facts(false, 0, null), now)[0]?.candidate.host, 'fast-body.example')
})
test('V227 completion: a larger request selects body capacity using the same time model', () => {
  assert.equal(rankRoutes(facts(false, 0, 10_000_000), now)[0]?.candidate.host, 'fast-body.example')
})
test('V227 completion: early retry adds TTFB only to body transfer time', () => {
  const result = evaluateEarlyRetry({
    now: 2000,
    startedAt: 0,
    currentHost: 'old.example',
    loadedBytes: 100_000,
    totalBytes: 1_000_000,
    recentBytesPerSec: 10_000,
    playableBufferSec: 4,
    requiredMbps: 1,
    alternative: {
      host: 'next.example',
      safeMbps: 8 / 3,
      ttfbMs: 2500,
      successCount: 2,
      oldestAt: 1000,
      ...{ safePayloadMbps: 16 },
    },
  })
  assert.equal(predictCompletionMs(1_000_000, 16, 2500), 3000, 'TTFB is included exactly once')
  assert.equal(
    result.eligible,
    false,
    'three-second delivery plus two-second handoff exceeds 80% of four seconds',
  )
  assert.equal(result.reason, 'alternative-late')
  const eligible = evaluateEarlyRetry({
    now: 2000,
    startedAt: 0,
    currentHost: 'old.example',
    loadedBytes: 100_000,
    totalBytes: 1_000_000,
    recentBytesPerSec: 10_000,
    playableBufferSec: 4,
    requiredMbps: 1,
    alternative: {
      host: 'next.example',
      safeMbps: 8 / 3,
      safePayloadMbps: 16,
      ttfbMs: 500,
      successCount: 2,
      oldestAt: 1000,
    },
  })
  assert.equal(eligible.eligible, true)
  assert.equal(eligible.remainingSec, 90, 'remaining bytes exclude the already delivered bytes')
  assert.equal(eligible.alternativeSec, 3, 'two-second handoff plus one-second complete retry')
})
for (const [value, length] of [
  ['bytes=0-0', 1],
  ['bytes=10-65545', 65536],
  [' bytes=0-99 ', 100],
  ['bytes=1-', null],
  ['bytes=-100', null],
  ['bytes=0-1,3-4', null],
  ['bytes=10-9', null],
  ['bytes=0-9007199254740992', null],
  ['bytes=0-9007199254740991', null],
  ['', null],
] as const) {
  test(`V227 completion: closed Range ${value} yields only a bounded exact length`, () =>
    assert.equal(closedRangeLength(value), length))
}
test('V227 completion: unknown body timing cannot acquire an early retry assessment', () => {
  const result = evaluateEarlyRetry({
    now: 2000,
    startedAt: 0,
    currentHost: 'old.example',
    loadedBytes: 100_000,
    totalBytes: 1_000_000,
    recentBytesPerSec: 10_000,
    playableBufferSec: 4,
    requiredMbps: 1,
    alternative: {
      host: 'next.example',
      safeMbps: 20,
      ttfbMs: 10,
      successCount: 2,
      oldestAt: 1000,
    },
  })
  assert.equal(result.eligible, false)
  assert.equal(result.reason, 'alternative-timing')
})

function seekFacts() {
  const input = facts(false, 0, 1_000_000)
  return {
    grouped: true,
    now,
    timingBasis: 'xhr-terminal' as const,
    requestBytes: 1_000_000,
    requiredMbps: 15,
    current: input.evidenceFor('fast-start.example', 'video')!,
    candidate: input.evidenceFor('fast-body.example', 'video')!,
  }
}

test('V241 seek route requires two recent real transfers per video host', () => {
  const input = seekFacts()
  const { current, candidate } = input
  const mixed: RouteEvidence = {
    ...candidate,
    samples: [
      candidate.samples[0]!,
      { ...candidate.samples[1]!, source: 'challenge', timingBasis: 'probe-reader' },
    ],
  }
  assert.equal(seekRouteCompletion({ ...input, candidate: mixed }), null)
  assert.equal(seekRouteCompletion(input), 400)
  for (const host of [current, candidate]) {
    const [first, second] = host.samples
    assert.ok(first && second)
    const { bytes, elapsedMs, timingBasis, ...legacy } = second
    assert.ok(bytes && elapsedMs && timingBasis)
    const compare = (changed: EvidenceSample) => {
      const row = { ...host, samples: [first, changed] }
      return seekRouteCompletion(
        host === current ? { ...input, current: row } : { ...input, candidate: row },
      )
    }
    assert.equal(compare({ ...second, at: now - 300_000 }), 400)
    for (const change of [
      { at: now - 300_001 },
      { at: now + 1 },
      { requestId: first.requestId },
      { requestId: '' },
      { bytes: 65_535 },
      { source: 'challenge' },
      { timingBasis: 'fetch-consumer' },
      { outcome: 'failure', failureKind: 'body' },
      { throughputMbps: null },
      { ttfbMs: null },
      { ttfbMs: elapsedMs },
      { elapsedMs: NaN },
    ] as const)
      assert.equal(compare({ ...second, ...change }), null, JSON.stringify(change))
    assert.equal(compare({ ...legacy, bytes, elapsedMs }), null)
    assert.equal(compare({ ...legacy, timingBasis, elapsedMs }), null)
    assert.equal(compare({ ...legacy, timingBasis, bytes }), null)
  }
})

test('V241 seek route compares only grouped video transfers with the same timing basis', () => {
  const input = seekFacts()
  const { current, candidate } = input
  assert.equal(seekRouteCompletion({ ...input, grouped: false }), null)
  assert.equal(seekRouteCompletion({ ...input, current: null }), null)
  assert.equal(seekRouteCompletion({ ...input, candidate: null }), null)
  for (const row of [
    { ...candidate, host: current.host },
    { ...candidate, kind: 'audio' as const },
    { ...candidate, circuitUntil: now + 1 },
    { ...candidate, circuitUntil: now },
  ])
    assert.equal(seekRouteCompletion({ ...input, candidate: row }), null)
  for (const requestBytes of [null, 0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1])
    assert.equal(seekRouteCompletion({ ...input, requestBytes }), null)
  for (const requiredMbps of [NaN, 0, -1, Infinity])
    assert.equal(seekRouteCompletion({ ...input, requiredMbps }), null)
  for (const timingBasis of ['fetch-consumer', 'probe-reader', undefined] as const) {
    assert.equal(seekRouteCompletion({ ...input, timingBasis }), null)
    if (!timingBasis) continue
    const convert = (row: RouteEvidence) => ({
      ...row,
      samples: row.samples.map((sample) => ({ ...sample, timingBasis })),
    })
    assert.equal(
      seekRouteCompletion({
        ...input,
        timingBasis,
        current: convert(current),
        candidate: convert(candidate),
      }),
      timingBasis === 'fetch-consumer' ? 400 : null,
    )
  }
})

test('V241 seek route ignores mixed history but honors a recent slow transfer', () => {
  const input = seekFacts()
  const { candidate } = input
  const slow = {
    ...candidate.samples[0]!,
    requestId: 'slower',
    throughputMbps: 1,
    elapsedMs: 8000,
  }
  const compare = (sample: EvidenceSample) =>
    seekRouteCompletion({
      ...input,
      candidate: { ...candidate, samples: [...candidate.samples, sample] },
    })
  assert.equal(compare({ ...slow, at: now - 300_001 }), 400)
  assert.equal(compare({ ...slow, timingBasis: 'fetch-consumer' }), 400)
  assert.equal(compare({ ...slow, source: 'challenge' }), 400)
  assert.equal(compare({ ...slow, outcome: 'failure', failureKind: 'network' }), 400)
  assert.equal(compare(slow), null)
  assert.equal(compare({ ...slow, at: now - 1 }), null, 'recovery follows the slower EWMA')
})

test('V243 seek route compares adequate hosts at both improvement boundaries', () => {
  const base = seekFacts()
  const speed = (row: RouteEvidence, mbps: number, wait: number) => ({
    ...row,
    samples: row.samples.map((sample) => ({
      ...sample,
      bytes: 40_000_000,
      elapsedMs: 320_000 / mbps,
      ttfbMs: wait,
      throughputMbps: mbps,
    })),
  })
  const facts = {
    ...base,
    requiredMbps: 29.11,
    requestBytes: 20_000_000,
    current: speed(base.current, 40, 0),
  }
  const compare = (mbps: number, wait: number) =>
    seekRouteCompletion({ ...facts, candidate: speed(base.candidate, mbps, wait) })
  assert.equal(compare(50, 0), 3200)
  assert.equal(compare(49.99, 0), null)
  assert.equal(compare(50, 2), null, '3201 ms misses the time threshold')
})

test('V243 seek route requires adequate candidate supply and both improvement thresholds', () => {
  const input = seekFacts()
  assert.equal(seekRouteCompletion({ ...input, requiredMbps: 10 }), 400)
  assert.equal(seekRouteCompletion({ ...input, requiredMbps: 20.01 }), null)
  assert.equal(seekRouteCompletion({ ...input, requestBytes: 65_536 }), null, 'high response wait')
  const change = (row: RouteEvidence, elapsedMs: number, ttfbMs: number) => ({
    ...row,
    samples: row.samples.map((sample) => ({
      ...sample,
      bytes: 65_536,
      elapsedMs,
      ttfbMs,
      throughputMbps: (65_536 * 8) / elapsedMs / 1000,
    })),
  })
  const exact = {
    ...input,
    current: change(input.current, 64, 0),
    candidate: change(input.candidate, 51.2, 0),
    requiredMbps: 10.24,
    requestBytes: 65_536,
  }
  assert.equal(seekRouteCompletion(exact), 51.2)
  assert.equal(seekRouteCompletion({ ...exact, requestBytes: 65535 }), null)
  assert.equal(
    seekRouteCompletion({
      ...exact,
      current: change(input.current, 64, 0.01),
      requestBytes: 131_072,
    }),
    null,
    'an adequate candidate must still reduce estimated completion by at least 20 percent',
  )
  assert.equal(
    seekRouteCompletion({
      ...exact,
      candidate: change(input.candidate, 52, 40),
      requiredMbps: 9,
      requestBytes: 1_000_000,
    }),
    null,
    'faster completion alone cannot bypass the throughput threshold',
  )
})
