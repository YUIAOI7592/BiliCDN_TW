import { type ClosedByteRange } from '../../domain/route-completion.ts'
import { type RouteIdentity } from '../../domain/route-model.ts'
import { type RequestContext } from '../../domain/transport-model.ts'

const TTL_MS = 15_000
const MAX_RECORDS = 32

interface AudioRangeResult {
  readonly host: string
  readonly start: number
  readonly end: number
  readonly sequence: number
  readonly tick: number
  readonly oversized: boolean
}

/** The current audio selection's short-lived observations. No URL or transport authority is stored. */
export class AudioRangeHistory {
  #identity: RouteIdentity | null = null
  #started = new WeakSet<RequestContext>()
  #results: AudioRangeResult[] = []
  #lastTick: number | null = null
  #retiredSequence = 0

  reset(identity: RouteIdentity | null = null): void {
    this.#identity = identity
    this.#started = new WeakSet()
    this.#results = []
    this.#lastTick = null
    this.#retiredSequence = 0
  }

  started(owner: RequestContext, identity: RouteIdentity | null): void {
    if (this.#identity !== identity) this.reset(identity)
    if (identity && owner.audioRangeEligible) this.#started.add(owner)
  }

  note(
    identity: RouteIdentity,
    owner: RequestContext,
    range: ClosedByteRange,
    verdict: 'oversized' | 'complete',
    tick: number | null,
  ): void {
    if (identity !== this.#identity || !this.#started.delete(owner) || !this.#prune(tick)) return
    const sequence = owner.dispatchSequence!
    const index = this.#results.findIndex(
      (row) => row.host === owner.targetHost && row.start === range.start && row.end === range.end,
    )
    const prior = this.#results[index]
    if (sequence <= (prior?.sequence ?? this.#retiredSequence)) return
    if (prior) this.#results.splice(index, 1)
    this.#results.push({
      host: owner.targetHost,
      start: range.start,
      end: range.end,
      sequence,
      tick: tick!,
      oversized: verdict === 'oversized',
    })
    if (this.#results.length > MAX_RECORDS) {
      // Once the exact key is forgotten, older in-flight responses must not revive it.
      const oldest = this.#results.shift()!
      this.#retiredSequence = Math.max(this.#retiredSequence, oldest.sequence)
    }
  }

  avoided(identity: RouteIdentity, tick: number | null): ReadonlySet<string> | null {
    if (this.#identity !== identity || !this.#prune(tick)) return null
    return new Set(this.#results.filter((row) => row.oversized).map((row) => row.host))
  }

  #prune(tick: number | null): boolean {
    if (tick === null || (this.#lastTick !== null && tick < this.#lastTick)) {
      this.reset(this.#identity)
      return false
    }
    this.#lastTick = tick
    while (this.#results.length && tick - this.#results[0]!.tick >= TTL_MS) {
      this.#retiredSequence = Math.max(this.#retiredSequence, this.#results.shift()!.sequence)
    }
    return true
  }
}
