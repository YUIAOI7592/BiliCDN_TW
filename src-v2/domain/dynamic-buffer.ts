import { observedPlaybackDemand } from './playback-demand.ts'

/** A bounded, oldest-first window of comparable, ordinary transfers. */
export interface BufferSupply {
  readonly bitrateBps: number
  readonly samplesMbps: readonly number[]
  readonly current: () => boolean
}

const stepDown = (seconds: number): number => Math.floor(seconds / 5) * 5

export function bufferLimitSeconds(
  original: number,
  bitrateBps: number,
  remaining: number,
): number {
  if (![original, bitrateBps, remaining].every((n) => Number.isFinite(n) && n > 0)) return original
  // Decimal MB. Only the total includes back buffer and a 20% overhead allowance.
  const total = (240e6 * 8) / 1.2 / bitrateBps - 20
  const additional = (60e6 * 8) / bitrateBps
  return Math.max(original, stepDown(Math.min(180, remaining, total, original + additional)))
}

export type BufferTarget = (original: number, applied: number) => number

export function bufferTarget(
  { bitrateBps, samplesMbps }: BufferSupply,
  rate: number,
  ahead: number,
  remaining: number,
): BufferTarget | null {
  const demand = observedPlaybackDemand('video', bitrateBps, rate)
  if (
    !demand ||
    !Number.isFinite(ahead) ||
    ahead / rate < 10 ||
    !Number.isFinite(remaining) ||
    remaining <= 0 ||
    samplesMbps.length < 3 ||
    samplesMbps.some((n) => !Number.isFinite(n) || n <= 0) ||
    samplesMbps.slice(-2).some((n) => n < demand.requiredMbps) ||
    Math.min(...samplesMbps) > Math.max(...samplesMbps) * 0.75
  )
    return null

  return (original, applied) => {
    const limit = bufferLimitSeconds(original, bitrateBps, remaining)
    if (limit <= applied) return limit
    // Allow the site to fill most of the previous step before raising it again.
    return ahead >= applied * 0.8 ? Math.min(limit, stepDown(applied + 15)) : applied
  }
}
