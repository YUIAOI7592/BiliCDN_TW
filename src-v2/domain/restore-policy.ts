export interface RestorePositionFacts {
  readonly positionSec: number | null
  readonly rate: number | null
  readonly paused: boolean | null
  readonly seeking: boolean | null
  readonly landing: { readonly positionSec: number; readonly at: number } | null
}
interface PositionBaseline {
  readonly positionSec: number
  readonly at: number
  readonly rate: number
  readonly paused: boolean
}

/** Supplied observations only; no command, owner or correction allowance is created here. */
export function restorePositionMatches(
  reading: RestorePositionFacts,
  anchor: PositionBaseline | null | undefined,
  now: () => number,
): boolean {
  if (anchor) {
    if (
      reading.positionSec === null ||
      reading.rate === null ||
      reading.paused === null ||
      reading.seeking !== false
    )
      return false
    const elapsed = Math.max(0, now() - anchor.at) / 1000
    const oldRate = anchor.paused ? 0 : anchor.rate
    const nextRate = reading.paused ? 0 : reading.rate
    const low = anchor.positionSec + Math.min(oldRate, nextRate) * elapsed - 1
    const high = anchor.positionSec + Math.max(oldRate, nextRate) * elapsed + 1
    return (
      Number.isFinite(low) &&
      Number.isFinite(high) &&
      reading.positionSec >= low &&
      reading.positionSec <= high
    )
  }
  if (
    !reading.landing ||
    reading.positionSec === null ||
    reading.seeking !== false ||
    reading.paused === null
  )
    return false
  if (!reading.paused && reading.rate === null) return false
  const expected =
    reading.landing.positionSec +
    (reading.paused ? 0 : (reading.rate! * Math.max(0, now() - reading.landing.at)) / 1000)
  return Math.abs(reading.positionSec - expected) <= 1
}

export function restorePositionMismatch(
  reading: RestorePositionFacts,
  targetSec: number,
  now: () => number,
): boolean {
  return (
    reading.positionSec !== null &&
    reading.paused !== null &&
    (reading.paused || reading.rate !== null) &&
    Math.abs(
      reading.positionSec -
        (reading.landing
          ? reading.landing.positionSec +
            (reading.paused ? 0 : (reading.rate! * Math.max(0, now() - reading.landing.at)) / 1000)
          : targetSec),
    ) > 1
  )
}

/** A pending play can spend any part of the elapsed time waiting for data. */
export function restorePositionReachable(
  baseline: { readonly positionSec: number; readonly at: number; readonly rate: number },
  positionSec: number,
  now: number,
): boolean {
  const elapsed = Math.max(0, now - baseline.at) / 1000
  return (
    Number.isFinite(positionSec) &&
    positionSec >= baseline.positionSec - 1 &&
    positionSec <= baseline.positionSec + baseline.rate * elapsed + 1
  )
}
export function restoreProgressMatches(
  baseline: { readonly positionSec: number; readonly at: number; readonly rate: number },
  snapshot: { readonly currentTime: number; readonly playbackRate: number },
  now: () => number,
): boolean {
  const positionMatches = restorePositionReachable(baseline, snapshot.currentTime, now())
  return snapshot.playbackRate === baseline.rate && positionMatches
}
