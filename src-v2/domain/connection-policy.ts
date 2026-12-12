import { type FailureKind, type RouteEvidence } from './evidence-model.ts'

export const FAILURE_WINDOW_MS = 30_000
export const RETRY_DELAYS = Object.freeze([2000, 5000, 10000, 20000, 40000, 60000])
export const networkFailure = (kind: FailureKind | null) =>
  kind === 'timeout' || kind === 'body' || kind === 'network'

/** A speed observation, 5xx, missing history or a future timestamp cannot prove a shared outage. */
export function lastNetworkFailure(row: RouteEvidence | null, now: number): number | null {
  if (!row || row.circuitUntil <= now) return null
  let latest: number | null = null,
    network = false
  for (const sample of row.samples) {
    if (sample.source !== 'transport' || sample.outcome !== 'failure') continue
    if (sample.at > now || !Number.isFinite(sample.at)) return null
    if (latest === null || sample.at > latest) {
      latest = sample.at
      network = networkFailure(sample.failureKind)
    } else if (sample.at === latest && !networkFailure(sample.failureKind)) network = false
  }
  return network ? latest : null
}

export function correlatedFailure(
  row: RouteEvidence,
  peers: readonly RouteEvidence[],
  now: number,
): boolean {
  const last = lastNetworkFailure(row, now)
  return (
    last !== null &&
    peers.some((other) => {
      if (other.host === row.host || other.kind !== row.kind) return false
      const at = lastNetworkFailure(other, now)
      return at !== null && Math.abs(at - last) <= FAILURE_WINDOW_MS
    })
  )
}
