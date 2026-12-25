import { test } from 'node:test'
import assert from 'node:assert/strict'
import { emptyEvidence, evidenceMetrics } from '../../../src-v2/domain/evidence.ts'
import { type EvidenceSample, type RouteEvidence } from '../../../src-v2/domain/evidence-model.ts'
import { predictCompletionMs } from '../../../src-v2/domain/route-completion.ts'
import { seekRouteCompletion } from '../../../src-v2/domain/seek-route.ts'

const now = 1_000_000
function host(rates: number[], bytes = 8_000_000, ttfbMs = 60): RouteEvidence {
  return {
    ...emptyEvidence('backup.example', 'video'),
    samples: rates.map((rate, index) => {
      const elapsedMs = ttfbMs + (bytes * 8) / rate / 1000
      return {
        at: now - rates.length + index,
        requestId: String(index),
        source: 'transport',
        outcome: 'success',
        timingBasis: 'xhr-terminal',
        bytes,
        elapsedMs,
        ttfbMs,
        throughputMbps: (bytes * 8) / elapsedMs / 1000,
        failureKind: null,
      }
    }),
  }
}

function compare(candidate: RouteEvidence, requestBytes = 12_000_000) {
  const timingBasis = candidate.samples[0]!.timingBasis
  assert.ok(timingBasis)
  const origin = host([5, 5])
  const current = {
    ...origin,
    host: 'origin.example',
    samples: origin.samples.map((sample) => ({ ...sample, timingBasis })),
  }
  return seekRouteCompletion({
    grouped: true,
    now,
    timingBasis,
    requiredMbps: 10,
    requestBytes,
    current,
    candidate,
  })
}

test('V243 prediction P1 reproduces all four historical windows without using the interrupted request', () => {
  const history = [
    [5_310_384, 145.3, 52],
    [7_157_489, 163.1, 54.8],
    [6_072_892, 168.9, 45.5],
    [6_017_803, 145.4, 51.6],
    [8_392_885, 226.6, 46.6],
    [8_037_625, 218.1, 50.7],
    [8_736_819, 196.5, 48.4],
    [11_601_649, 1791.8, 50.3],
    [11_787_660, 2069.6, 45.4],
    [10_970_407, 912.4, 52],
    [10_683_556, 1562.8, 57.1],
    [10_176_772, 1951, 41.5],
  ] as const
  for (const count of [12, 5, 3, 2]) {
    const row = host(Array(count).fill(1))
    const samples = history.slice(-count).map(([bytes, elapsedMs, ttfbMs], index) => ({
      ...row.samples[index]!,
      timingBasis: 'fetch-consumer' as const,
      bytes,
      elapsedMs,
      ttfbMs,
      throughputMbps: (bytes * 8) / elapsedMs / 1000,
    }))
    const evidence = { ...row, samples }
    const metrics = evidenceMetrics(evidence, now, 'fetch-consumer')
    assert.equal(metrics.safeThroughputMbps?.toFixed(2), '41.73')
    assert.equal(compare(evidence, 20_165_712)?.toFixed(2), '3840.86')
  }
})

test('V243 prediction P2 leaves large steady bodies unchanged and bounds a sustained XHR decline', () => {
  assert.equal(compare(host([40, 40, 40, 40])), 2460)
  const declining = host([100, 80, 60, 40])
  const estimate = compare(declining)
  assert.ok(estimate && estimate > 2460 && estimate <= 3260)
  assert.equal(compare({ ...declining, samples: declining.samples.toReversed() }), estimate)
  assert.equal(compare(host([80, 40])), 2460)
})

test('V243 prediction P2 prefers repeated slow comparable bodies over a burst of small transfers', () => {
  const samples = host([25, 25, 25, 80, 80, 80, 80]).samples.map((sample, i) =>
    i < 3 ? sample : { ...sample, bytes: 800_000, elapsedMs: 140, throughputMbps: 6400 / 140 },
  )
  const candidate = { ...host([]), samples }
  assert.equal(compare(candidate), 3900)
  const baseline = evidenceMetrics(candidate, now, 'xhr-terminal')
  assert.ok(baseline.safePayloadMbps! > 25)
})

test('V243 prediction P3 counts response waiting once and ignores Fetch consumer pressure', () => {
  assert.equal(compare(host([40, 40], 8_000_000, 100)), 2500)
  assert.equal(compare(host([80, 80], 8_000_000, 100)), 1300)
  assert.equal(compare(host([40, 40], 8_000_000, 200)), 2600)
  const row = host([100, 80, 60, 40])
  const samples = row.samples.map((s) => ({ ...s, timingBasis: 'fetch-consumer' as const }))
  assert.equal(compare({ ...row, samples }), 2460)
})

test('V243 prediction P4 counts only independent successful completed transfers', () => {
  const row = host([80, 60, 40])
  const latest = row.samples[2]!
  const changes: Partial<EvidenceSample>[] = [
    { outcome: 'failure', failureKind: 'body' },
    { timingBasis: 'fetch-consumer' },
    { source: 'challenge' },
    { elapsedMs: 0 },
    { throughputMbps: null },
    { requestId: row.samples[1]!.requestId },
    { at: now + 1 },
    { bytes: 100 },
  ]
  for (const change of changes) {
    const samples = [...row.samples.slice(0, 2), { ...latest, ...change }]
    const metrics = evidenceMetrics(
      { ...row, samples: change.requestId ? samples : samples.slice(0, 2) },
      now,
      'xhr-terminal',
    )
    assert.equal(
      compare({ ...row, samples }),
      predictCompletionMs(12_000_000, metrics.safePayloadMbps, metrics.predictionTtfbMs),
    )
  }
})
