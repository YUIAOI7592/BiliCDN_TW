import { type CapacityConfidence } from './evidence-model.ts'
import {
  type CompletionBudget,
  type PredictionReason,
  completionReason,
  predictCompletionMs,
} from './route-completion.ts'
export const ROUTE_HEADROOM = 1
export const EARLY_RETRY_HEADROOM = 1.35
export const STABLE_BUFFER_SEC = 10
export const EMERGENCY_BUFFER_SEC = 6
export const SLOW_RATIO = 0.8

export function capacityGrade(ratio: number | null) {
  if (ratio === null || !Number.isFinite(ratio) || ratio <= 0) return 'unknown'
  if (ratio >= EARLY_RETRY_HEADROOM) return 'ample'
  if (ratio >= ROUTE_HEADROOM) return 'adequate'
  if (ratio >= SLOW_RATIO) return 'marginal'
  if (ratio >= 0.5) return 'slow'
  return 'critical'
}

export interface CapacityFacts {
  readonly capacityConfidence: CapacityConfidence
  readonly safeThroughputMbps: number | null
  readonly demandRatio: number | null
}

interface TimedCapacity extends CapacityFacts {
  readonly estimatedCompletionMs: number | null
}

/** Compare only like-for-like predictions, otherwise the conservative speeds suffice. */
export function improvesSlowRoute(current: TimedCapacity, next: TimedCapacity): boolean {
  return (
    recentCapacity(current) &&
    recentCapacity(next) &&
    current.safeThroughputMbps !== null &&
    current.safeThroughputMbps > 0 &&
    next.safeThroughputMbps !== null &&
    next.safeThroughputMbps >= 1.25 * current.safeThroughputMbps &&
    (current.estimatedCompletionMs === null ||
      next.estimatedCompletionMs === null ||
      next.estimatedCompletionMs <= current.estimatedCompletionMs * 0.8)
  )
}

export function bufferTrend(
  samples: readonly { readonly playableBufferSec: number; readonly sampledTick: number }[],
): 'pressure' | 'recovered' | 'steady' {
  const first = samples[0],
    last = samples[2]
  if (!first || !last || last.sampledTick - first.sampledTick < 2000) return 'steady'
  if (samples.every((s) => s.playableBufferSec >= STABLE_BUFFER_SEC)) return 'recovered'
  return last.playableBufferSec < STABLE_BUFFER_SEC &&
    first.playableBufferSec - last.playableBufferSec >= 1
    ? 'pressure'
    : 'steady'
}

/** Only ordinary video improvements consume the cooldown. Failure routing never calls this. */
export function capacityMove(
  current: TimedCapacity,
  next: TimedCapacity,
  state: { pressured: boolean; severe: boolean; cooling: boolean; urgent: boolean },
  returning: boolean,
  revalidated: boolean,
): 'ordinary' | 'emergency' | null {
  if (
    current.demandRatio === null ||
    current.demandRatio >= ROUTE_HEADROOM ||
    !improvesSlowRoute(current, next)
  )
    return null
  if (
    !state.pressured &&
    (!state.severe || current.demandRatio >= SLOW_RATIO || !adequateCapacity(next))
  )
    return null
  if (!state.cooling && !returning) return 'ordinary'
  if (!state.urgent || (returning && (!revalidated || !adequateCapacity(next)))) return null
  return 'emergency'
}
export function recentCapacity(row: Pick<CapacityFacts, 'capacityConfidence'>): boolean {
  return row.capacityConfidence === 'sufficient' || row.capacityConfidence === 'provisional'
}
export function adequateCapacity(row: CapacityFacts): boolean {
  return (
    recentCapacity(row) &&
    row.safeThroughputMbps !== null &&
    Number.isFinite(row.safeThroughputMbps) &&
    row.safeThroughputMbps > 0 &&
    Number.isFinite(row.demandRatio) &&
    (row.demandRatio ?? 0) >= ROUTE_HEADROOM
  )
}
export function capacityPriority(row: CapacityFacts): number {
  if (adequateCapacity(row)) return row.capacityConfidence === 'sufficient' ? 0 : 1
  if (recentCapacity(row) && row.safeThroughputMbps !== null) return 2
  if (
    row.safeThroughputMbps !== null &&
    Number.isFinite(row.safeThroughputMbps) &&
    row.safeThroughputMbps > 0
  )
    return 3
  return 4
}

export interface ComparedCapacity extends CapacityFacts {
  readonly eligible?: boolean
  readonly candidateOrder: number
  readonly safePayloadMbps: number | null
  readonly predictionTtfbMs: number | null
}
export function orderCapacityRows<T extends ComparedCapacity>(
  rows: readonly T[],
  budget: CompletionBudget | null | undefined,
  now: number,
): readonly (T & {
  readonly comparisonMode: 'throughput' | 'completion'
  readonly predictionReason: PredictionReason
  readonly estimatedCompletionMs: number | null
})[] {
  const reason = completionReason(budget, now)
  const predicted = rows.map((row) => ({
    row,
    time:
      reason === 'available' && recentCapacity(row)
        ? predictCompletionMs(budget!.requestBytes, row.safePayloadMbps, row.predictionTtfbMs)
        : null,
  }))
  const complete = new Map<number, boolean>()
  const cohort = (row: T): number => (adequateCapacity(row) ? 0 : capacityPriority(row))
  for (const item of predicted) {
    if (item.row.eligible === false) continue
    const tier = cohort(item.row)
    complete.set(tier, (complete.get(tier) ?? true) && item.time !== null)
  }
  const decorated = predicted.map(({ row, time }) =>
    Object.freeze({
      ...row,
      estimatedCompletionMs: time,
      comparisonMode:
        row.eligible !== false && complete.get(cohort(row)) === true
          ? ('completion' as const)
          : ('throughput' as const),
      predictionReason:
        reason !== 'available'
          ? reason
          : time === null
            ? ('unknown-body-rate' as const)
            : complete.get(cohort(row))
              ? ('available' as const)
              : ('cohort-incomplete' as const),
    }),
  )
  return Object.freeze(
    decorated.sort((a, b) => {
      if (a.eligible !== false && b.eligible === false) return -1
      if (a.eligible === false && b.eligible !== false) return 1
      const merged = adequateCapacity(a) && adequateCapacity(b) && complete.get(0) === true
      const tier = merged ? 0 : capacityPriority(a) - capacityPriority(b)
      if (tier) return tier
      if (a.comparisonMode === 'completion' && b.comparisonMode === 'completion') {
        return (
          a.estimatedCompletionMs! - b.estimatedCompletionMs! ||
          capacityPriority(a) - capacityPriority(b) ||
          a.candidateOrder - b.candidateOrder
        )
      }
      return (
        (b.safeThroughputMbps ?? -1) - (a.safeThroughputMbps ?? -1) ||
        a.candidateOrder - b.candidateOrder
      )
    }),
  )
}
