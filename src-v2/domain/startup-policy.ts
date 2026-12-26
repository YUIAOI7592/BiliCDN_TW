import {
  capacityPriority,
  adequateCapacity,
  recentCapacity,
  type ComparedCapacity,
} from './route-capacity.ts'
/** Exploration uses admitted cursor order and shares the existing three-slot budget. */
export function startupCapacityPool<
  T extends ComparedCapacity & { readonly revalidationRequired: boolean },
>(rows: readonly T[]) {
  const ranked = [...rows].sort(
    (a, b) =>
      capacityPriority(a) - capacityPriority(b) ||
      (b.safeThroughputMbps ?? -1) - (a.safeThroughputMbps ?? -1) ||
      a.candidateOrder - b.candidateOrder,
  )
  let exploration: T | null = null
  if (ranked.some(adequateCapacity)) {
    const priority = (row: T) =>
      row.revalidationRequired ? 0 : row.capacityConfidence === 'missing' ? 1 : 2
    for (const row of ranked) {
      if (recentCapacity(row)) continue
      if (
        !exploration ||
        (priority(row) - priority(exploration) || row.candidateOrder - exploration.candidateOrder) <
          0
      )
        exploration = row
    }
  }
  return { ranked, exploration }
}
export function startupSelection<T>(
  ranked: readonly T[],
  exploration: T | null | undefined,
): readonly T[] {
  if (!exploration) return ranked.slice(0, 3)
  const index = ranked.indexOf(exploration)
  if (index < 0) return ranked.slice(0, 2)
  return index < 3 ? ranked.slice(0, 3) : [ranked[0]!, ranked[1]!, exploration]
}
