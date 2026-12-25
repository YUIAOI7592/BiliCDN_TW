import {
  evidenceMetrics,
  FRESH_EVIDENCE_MS,
  MIN_THROUGHPUT_BYTES,
  sampleTiming,
} from './evidence.ts'
import type { RouteEvidence } from './evidence-model.ts'
import type { TimingBasis } from './measurement-time.ts'
import { adequateCapacity, improvesSlowRoute } from './route-capacity.ts'
import { predictCompletionMs } from './route-completion.ts'

interface SeekRouteInput {
  readonly grouped: boolean
  readonly now: number
  readonly requestBytes: number | null
  readonly timingBasis: TimingBasis | undefined
  readonly requiredMbps: number
  readonly current: RouteEvidence | null
  readonly candidate: RouteEvidence | null
}

function seekCapacity(evidence: RouteEvidence | null, input: SeekRouteInput) {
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
  const metrics = evidenceMetrics({ ...evidence, samples }, input.now, input.timingBasis)
  if (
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

/** The caller supplies both hosts from the same active network group and owns route eligibility. */
export function seekRouteCompletion(input: SeekRouteInput): number | null {
  if (
    !input.grouped ||
    (input.requestBytes ?? 0) < MIN_THROUGHPUT_BYTES ||
    (input.timingBasis !== 'fetch-consumer' && input.timingBasis !== 'xhr-terminal') ||
    !Number.isFinite(input.requiredMbps) ||
    input.requiredMbps <= 0 ||
    input.current?.host === input.candidate?.host
  )
    return null
  const current = seekCapacity(input.current, input)
  if (!current || adequateCapacity(current)) return null
  const next = seekCapacity(input.candidate, input)
  return next && adequateCapacity(next) && improvesSlowRoute(current, next)
    ? next.estimatedCompletionMs
    : null
}
