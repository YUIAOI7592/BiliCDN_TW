import type { RouteDecision } from '../../domain/route-model.ts'
import type { EvidenceMetrics, RouteEvidence } from '../../domain/evidence-model.ts'
import { EVIDENCE_TTL_MS } from '../../domain/evidence.ts'
import { predictCompletionMs, type CompletionBudget } from '../../domain/route-completion.ts'
import type { CurrentRouteCapacity, RoutePlanSummary, RouteSnapshot } from './route-contracts.ts'

type SelectionSummary = NonNullable<RouteSnapshot['selection']>

export function selectionSummary(
  selection: Pick<SelectionSummary, 'phase'> | null,
  pendingSampleCount: number,
): SelectionSummary | null {
  if (!selection) return null
  return Object.freeze({
    phase: selection.phase,
    sampleCount: selection.phase === 'confirmed' ? 2 : pendingSampleCount,
  })
}

export function activePlanSummary(
  decision: RouteDecision | null | undefined,
): RouteSnapshot['activePlan'] {
  if (!decision) return null
  const restrictedCandidates: RoutePlanSummary['restrictedCandidates'][number][] = []
  // Eligible rows rank first. Limit the explanation, never the decision or its search range.
  for (const row of decision.ranking) {
    if (row.eligible) continue
    restrictedCandidates.push(Object.freeze({ host: row.candidate.host, reasons: row.reasons }))
    if (restrictedCandidates.length === 5) break
  }
  return Object.freeze({
    id: decision.id,
    action: decision.action,
    routeType: decision.routeType,
    host: decision.host,
    restrictedCandidates: Object.freeze(restrictedCandidates),
  })
}

/** Numeric assembly only; ownership checks and fresh external reads stay with the coordinator. */
export function capacityNumbers(
  evidence: RouteEvidence | null,
  metrics: EvidenceMetrics,
  now: number,
  budget: CompletionBudget | null,
) {
  const speed = metrics.safeThroughputMbps
  const estimatedCompletionMs = budget
    ? predictCompletionMs(budget.requestBytes, metrics.safePayloadMbps, metrics.predictionTtfbMs)
    : null
  const safeMbps = speed !== null && Number.isFinite(speed) && speed > 0 ? speed : null
  const speeds =
    evidence?.samples.filter(
      (sample) =>
        sample.outcome === 'success' &&
        sample.throughputMbps !== null &&
        Number.isFinite(sample.throughputMbps) &&
        sample.throughputMbps > 0,
    ) ?? []
  const sampleStatus: CurrentRouteCapacity['sampleStatus'] =
    safeMbps !== null
      ? 'available'
      : speeds.length > 0 && speeds.every((sample) => now - sample.at > EVIDENCE_TTL_MS)
        ? 'expired'
        : 'missing'
  return { estimatedCompletionMs, safeMbps, speeds, sampleStatus }
}
