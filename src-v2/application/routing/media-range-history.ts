import { type ClosedByteRange } from '../../domain/route-completion.ts'
import { type RouteIdentity } from '../../domain/route-model.ts'
import { type RequestContext } from '../../domain/transport-model.ts'
import { type MediaRangeStatus } from './route-contracts.ts'
import { type RoutePlaybackFacts } from '../../domain/playback-demand.ts'
import { EMERGENCY_BUFFER_SEC } from '../../domain/route-capacity.ts'

const TTL_MS = 15_000
const MAX_RECORDS = 32

interface RangeResult {
  readonly host: string
  readonly start: number
  readonly end: number
  readonly sequence: number
  readonly issueSequence: number
  readonly tick: number
  readonly issue: MediaRangeStatus['issue'] | null
}

/** One active representation per media kind. No URL or route authority. */
export class MediaRangeHistory {
  #identity: RouteIdentity | null = null
  #accepted = new WeakSet<RequestContext>()
  #results: RangeResult[] = []
  #lastTick: number | null = null
  #retiredSequence = 0
  #current: RequestContext | null = null
  #emergency: RequestContext | null = null
  #lastComplete: { host: string; tick: number; sequence: number } | null = null

  reset(identity: RouteIdentity | null = null): void {
    this.#identity = identity
    this.#accepted = new WeakSet()
    this.#results = []
    this.#lastTick = null
    this.#retiredSequence = 0
    this.#current = this.#emergency = null
    this.#lastComplete = null
  }

  accepted(owner: RequestContext, identity: RouteIdentity | null, emergency: boolean): void {
    if (this.#current === owner) return
    if (this.#identity !== identity) this.reset(identity)
    if (!identity) return
    if (
      this.#lastComplete &&
      this.#results.some(
        (row) =>
          row.issue &&
          row.host === owner.targetHost &&
          row.issueSequence > this.#lastComplete!.sequence,
      )
    )
      this.#lastComplete = null
    if (owner.mediaRangeEligible) this.#accepted.add(owner)
    if (emergency) this.#emergency = owner
    else if (owner.targetHost !== this.#current?.targetHost) this.#emergency = null
    this.#current = owner
  }

  note(
    identity: RouteIdentity,
    owner: RequestContext,
    range: ClosedByteRange,
    verdict: MediaRangeStatus['issue'] | 'complete',
    tick: number | null,
  ): void {
    if (this.#identity !== identity || !this.#accepted.delete(owner) || !this.#prune(tick)) return
    const host = owner.targetHost,
      sequence = owner.dispatchSequence!
    const index = this.#results.findIndex(
      (row) => row.host === host && row.start === range.start && row.end === range.end,
    )
    const prior = this.#results[index]
    if (sequence <= (prior?.sequence ?? this.#retiredSequence)) return
    if (
      verdict === 'complete' &&
      owner.kind === 'audio' &&
      sequence > (this.#lastComplete?.sequence ?? 0)
    )
      this.#lastComplete = { host, tick: tick!, sequence }
    if (verdict === 'complete' && prior?.issue) {
      // Advance the dispatch watermark without either clearing or extending the original deadline.
      this.#results[index] = { ...prior, sequence }
      return
    }
    if (prior) this.#results.splice(index, 1)
    this.#results.push({
      host,
      start: range.start,
      end: range.end,
      sequence,
      issueSequence: sequence,
      tick: tick!,
      issue: verdict === 'complete' ? null : verdict,
    })
    if (this.#results.length > MAX_RECORDS) {
      const oldest = this.#results.shift()!
      this.#retiredSequence = Math.max(this.#retiredSequence, oldest.sequence)
    }
  }

  // A delayed website retry may spend a previous good audio delivery once. It never
  // clears the avoidance or grants an exception for a different segment.
  keepRetry(
    identity: RouteIdentity,
    host: string,
    range: ClosedByteRange,
    tick: number | null,
    facts: RoutePlaybackFacts | null,
    requested: RequestContext | undefined,
  ): boolean {
    if (identity !== this.#identity || tick === null || !this.#prune(tick)) return false
    const proof = this.#lastComplete
    if (
      // A newer send may be inside native dispatch. Only its refusal can release this proof.
      requested !== this.#current ||
      !proof ||
      proof.host !== host ||
      tick - proof.tick > 60_000 ||
      (facts &&
        tick >= facts.sampledTick &&
        tick - facts.sampledTick <= 2000 &&
        facts.playableBufferSec >= EMERGENCY_BUFFER_SEC)
    )
      return false
    return this.#results.some(
      (row) =>
        row.host === host &&
        row.issue === 'oversized' &&
        row.start === range.start &&
        row.end === range.end &&
        row.issueSequence > proof.sequence &&
        row.issueSequence === this.#current?.dispatchSequence &&
        tick - row.tick >= EMERGENCY_BUFFER_SEC * 1000,
    )
  }

  avoided(identity: RouteIdentity, tick: number | null): ReadonlySet<string> | null {
    if (this.#identity !== identity || !this.#prune(tick)) return null
    const hosts = new Set<string>()
    for (const row of this.#results) if (row.issue && !this.#resumed(row)) hosts.add(row.host)
    return hosts.size ? hosts : null
  }

  status(
    tick: number | null,
    fixed: boolean,
    current: (identity: RouteIdentity) => boolean,
  ): MediaRangeStatus | null {
    if (
      !this.#identity ||
      !current(this.#identity) ||
      tick === null ||
      (this.#lastTick !== null && tick < this.#lastTick)
    )
      return null
    const row = this.#results.findLast((item) => item.issue && tick - item.tick < TTL_MS)
    if (!row?.issue) return null
    const action = fixed
      ? 'fixed'
      : this.#resumed(row)
        ? 'emergency'
        : this.#current?.targetHost !== row.host
          ? 'alternative'
          : (this.#current?.dispatchSequence ?? 0) > row.issueSequence
            ? 'retained'
            : 'pending'
    return Object.freeze({
      kind: this.#identity.kind,
      issue: row.issue,
      action,
      remainingSeconds:
        fixed || action === 'emergency' ? 0 : Math.ceil((row.tick + TTL_MS - tick) / 1000),
    })
  }

  #resumed(row: RangeResult): boolean {
    return (
      this.#emergency?.targetHost === row.host &&
      this.#emergency.dispatchSequence! > row.issueSequence
    )
  }

  #prune(tick: number | null): boolean {
    if (tick === null || (this.#lastTick !== null && tick < this.#lastTick)) {
      this.reset(this.#identity)
      return false
    }
    this.#lastTick = tick
    while (this.#results.length && tick - this.#results[0]!.tick >= TTL_MS) {
      const oldest = this.#results.shift()!
      this.#retiredSequence = Math.max(this.#retiredSequence, oldest.sequence)
    }
    return true
  }
}
