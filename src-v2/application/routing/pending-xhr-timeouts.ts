import type { RouteIdentity } from '../../domain/route-model.ts'

const TTL_MS = 3000
const MAX_RECORDS = 32

interface PendingXhrTimeout {
  readonly identity: RouteIdentity
  readonly host: string
  readonly selectionRevision: number
  readonly policyRevision: number
  readonly startedTick: number
}

export class PendingXhrTimeouts {
  #rows = new Map<object, PendingXhrTimeout>()

  get size(): number {
    return this.#rows.size
  }

  note(receipt: object, pending: PendingXhrTimeout): void {
    this.#rows.set(receipt, pending)
    if (this.#rows.size > MAX_RECORDS) this.#rows.delete(this.#rows.keys().next().value!)
  }

  delete(receipt: object): void {
    this.#rows.delete(receipt)
  }

  clear(): void {
    this.#rows.clear()
  }

  avoided(
    identity: RouteIdentity,
    tick: number | null,
    isCurrent: (pending: PendingXhrTimeout) => boolean,
  ): ReadonlySet<string> {
    const hosts = new Set<string>()
    for (const [receipt, pending] of this.#rows) {
      if (
        tick === null ||
        tick < pending.startedTick ||
        tick - pending.startedTick >= TTL_MS ||
        !isCurrent(pending)
      )
        this.#rows.delete(receipt)
      else if (pending.identity === identity) hosts.add(pending.host)
    }
    return hosts
  }
}
