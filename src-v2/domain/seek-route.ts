import {
  evidenceWithPayload,
  FRESH_EVIDENCE_MS,
  MIN_THROUGHPUT_BYTES,
  sampleTiming,
} from './evidence.ts'
import type { RouteEvidence } from './evidence-model.ts'
import type { TimingBasis } from './measurement-time.ts'
import { adequateCapacity, improvesSlowRoute } from './route-capacity.ts'
import { predictCompletionMs } from './route-completion.ts'

interface SeekRouteInput {
  readonly now: number
  readonly requestBytes: number | null
  readonly timingBasis: TimingBasis | undefined
  readonly requiredMbps: number
  readonly current: RouteEvidence | null
}

/** Only completed XHR bodies expose a terminal time independent of Fetch consumer pauses. */
function seekPayload(
  bodies: readonly { bytes: number; rate: number }[],
  requestBytes: number,
  baseline: number,
): number {
  if (bodies.length < 3) return baseline
  const rates = bodies.map((body) => body.rate)
  if (Math.min(...rates) * 1.25 > Math.max(...rates)) return baseline

  // Extrapolating past the largest body? Prefer requests at least half as large.
  // Otherwise keep the newest observations so a recovery is not hidden.
  const comparable = bodies.every((body) => body.bytes < requestBytes)
    ? bodies.filter((body) => body.bytes >= requestBytes / 2)
    : bodies
  const recent = (comparable.length >= 3 ? comparable : bodies).slice(-4)
  const lower = recent.map((body) => body.rate).sort((a, b) => a - b)[1]!
  const latest = rates.at(-1)!,
    previous = rates.at(-2)!,
    earlier = rates.at(-3)!
  // Project one step only after two consecutive drops. Limit that step to 25%.
  const trend =
    latest < previous && previous < earlier && latest * 1.25 <= earlier
      ? latest * Math.max(0.75, latest / previous, previous / earlier)
      : latest
  // Two faster comparable transfers signal recovery. A burst of tiny ones does not.
  const recovered = recent.slice(-2).every((body) => body.rate >= 1.25 * lower)
  return recovered ? Math.min(baseline, trend) : Math.min(baseline, lower, trend)
}

function transferMetrics(evidence: RouteEvidence | null, input: SeekRouteInput) {
  if (evidence?.kind !== 'video') return null
  // Narrow both the throughput and body estimates before counting distinct transfers.
  const samples = evidence.samples.filter(
    (sample) =>
      sample.requestId &&
      sample.source === 'transport' &&
      sample.outcome === 'success' &&
      sample.timingBasis === input.timingBasis &&
      input.now - sample.at <= FRESH_EVIDENCE_MS &&
      Number.isFinite(sample.ttfbMs) &&
      sampleTiming(sample.bytes, sample.elapsedMs, sample.ttfbMs),
  )
  const { metrics, payload } = evidenceWithPayload(
    { ...evidence, samples },
    input.now,
    input.timingBasis,
  )
  if (input.timingBasis !== 'xhr-terminal' || !input.requestBytes || !metrics.safePayloadMbps)
    return metrics
  return {
    ...metrics,
    safePayloadMbps: seekPayload(payload, input.requestBytes, metrics.safePayloadMbps),
  }
}

function seekCapacity(evidence: RouteEvidence | null, input: SeekRouteInput) {
  const metrics = transferMetrics(evidence, input)
  if (
    !metrics ||
    metrics.state === 'circuit-open' ||
    metrics.capacityConfidence !== 'sufficient' ||
    metrics.safeThroughputMbps === null
  )
    return null
  const estimatedCompletionMs = predictCompletionMs(
    input.requestBytes,
    metrics.safePayloadMbps,
    metrics.predictionTtfbMs,
  )
  if (estimatedCompletionMs === null) return null
  return {
    capacityConfidence: metrics.capacityConfidence,
    safeThroughputMbps: metrics.safeThroughputMbps,
    demandRatio: metrics.safeThroughputMbps / input.requiredMbps,
    estimatedCompletionMs,
  }
}

function comparableOrigin(input: SeekRouteInput) {
  if (
    (input.requestBytes ?? 0) < MIN_THROUGHPUT_BYTES ||
    (input.timingBasis !== 'fetch-consumer' && input.timingBasis !== 'xhr-terminal') ||
    !Number.isFinite(input.requiredMbps) ||
    input.requiredMbps <= 0
  )
    return null
  return seekCapacity(input.current, input)
}

interface SeekPair extends SeekRouteInput {
  readonly candidate: RouteEvidence | null
}

/** A player-selected backup can supply missing observations but never a comparison by itself. */
export function missingBackupTransfers(input: SeekPair, stableBuffer = false): number {
  if (input.current?.host === input.candidate?.host) return 0
  const current = comparableOrigin(input)
  if (!current || (adequateCapacity(current) && !stableBuffer)) return 0
  const metrics = transferMetrics(input.candidate, input)
  if (metrics?.state === 'circuit-open' || metrics?.revalidationRequired) return 0
  return Math.max(0, 2 - (metrics?.freshSpeedCount ?? 0))
}

/** Reuse the origin only for this ranking. Rebuild after evidence changes. */
export function prepareSeekComparison(input: SeekRouteInput) {
  const current = comparableOrigin(input)
  if (!current) return null
  return (candidate: RouteEvidence | null): number | null => {
    if (candidate?.host === input.current?.host) return null
    const next = seekCapacity(candidate, input)
    return next && adequateCapacity(next) && improvesSlowRoute(current, next)
      ? next.estimatedCompletionMs
      : null
  }
}

export function seekRouteCompletion(input: SeekPair): number | null {
  return prepareSeekComparison(input)?.(input.candidate) ?? null
}
