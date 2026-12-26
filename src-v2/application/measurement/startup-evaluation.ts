import type { TimingBasis } from '../../domain/measurement-time.ts'
import { MIN_THROUGHPUT_BYTES } from '../../domain/evidence.ts'
import type {
  FailureKind,
  CapacityConfidence,
  EvidenceMetrics,
} from '../../domain/evidence-model.ts'
import { orderCapacityRows, type ComparedCapacity } from '../../domain/route-capacity.ts'
import type { CompletionBudget } from '../../domain/route-completion.ts'
import type { AppliedRouteDecision, StartupCandidate } from '../routing/route-contracts.ts'
import type { RangeProbeResult } from './measurement-contracts.ts'

export const STARTUP_CACHED_REACHABILITY_BYTES = 16 * 1024

export interface ProbeResult {
  readonly timingBasis?: TimingBasis
  readonly speedEligible?: boolean
  readonly candidate: StartupCandidate
  readonly valid: boolean
  readonly safeMbps: number | null
  readonly capacityConfidence: CapacityConfidence
  readonly safePayloadMbps: number | null
  readonly predictionTtfbMs: number | null
  readonly bytes: number
  readonly elapsedMs: number
  readonly ttfbMs: number | null
  readonly status: number | null
  readonly reason: string
}

export function probeResultUsable(candidate: StartupCandidate, result: RangeProbeResult): boolean {
  return (
    result.directRange &&
    Number.isSafeInteger(result.bytes) &&
    Number.isFinite(result.elapsedMs) &&
    (candidate.cachedSafeMbps !== null ||
      (result.elapsedMs > 0 && result.speedEligible !== false)) &&
    result.payloadValid !== false &&
    (candidate.cachedSafeMbps !== null
      ? result.bytes >= STARTUP_CACHED_REACHABILITY_BYTES
      : result.bytes >= MIN_THROUGHPUT_BYTES)
  )
}
export function evaluatedProbeResult(
  candidate: StartupCandidate,
  result: RangeProbeResult,
  rangeValid: boolean,
  metrics: EvidenceMetrics | null,
): ProbeResult {
  const valid =
    rangeValid &&
    !!metrics &&
    ['sufficient', 'provisional'].includes(metrics.capacityConfidence) &&
    metrics.safeThroughputMbps !== null
  return {
    candidate,
    ...result,
    valid,
    safeMbps: valid ? metrics!.safeThroughputMbps : null,
    capacityConfidence: metrics?.capacityConfidence ?? 'missing',
    safePayloadMbps: metrics?.safePayloadMbps ?? null,
    predictionTtfbMs: metrics?.predictionTtfbMs ?? null,
    reason: result.directRange ? (valid ? 'measured' : 'short-response') : result.reason,
  }
}
interface StartupRankRow extends ComparedCapacity {
  readonly result: ProbeResult
}
export function rankStartupResults(
  rows: readonly StartupRankRow[],
  qualified: readonly ProbeResult[],
  budget: CompletionBudget | null,
  now: number,
) {
  const ordered = orderCapacityRows(rows, budget, now).map((row) => row.result)
  const adequate = ordered.find((result) => qualified.includes(result))
  const winner = (adequate ?? ordered[0])?.candidate ?? null
  const grade = adequate ? 'adequate' : winner ? 'insufficient' : null
  return { ordered, winner, grade } as const
}
export function classifyProbeOutcome(applied: AppliedRouteDecision, result: RangeProbeResult) {
  const ok =
    result.directRange && result.payloadValid !== false && result.bytes >= MIN_THROUGHPUT_BYTES
  const failure: FailureKind | null =
    applied.decision.routeType === 'native-signed' && [403, 451, 959].includes(result.status ?? 0)
      ? 'native-invalid'
      : result.reason === 'timeout'
        ? 'timeout'
        : result.reason === 'network'
          ? 'network'
          : null

  return { ok, failure }
}
