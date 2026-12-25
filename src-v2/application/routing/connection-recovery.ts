import { FAILURE_WINDOW_MS, RETRY_DELAYS } from '../../domain/connection-policy.ts'
import { type RouteIdentity } from '../../domain/route-model.ts'
import { type MediaKind } from '../../domain/model.ts'
import { type EvidenceSample } from '../../domain/evidence-model.ts'
import { type ConnectionStatus } from './route-contracts.ts'

export interface PendingFailure {
  readonly identity: RouteIdentity
  readonly host: string
  readonly started: number
  readonly through: number
  readonly receipt: object
  readonly sample: EvidenceSample
  readonly valid: () => boolean
}
export interface Outage {
  readonly identity: RouteIdentity
  readonly started: number
  readonly through: number
  readonly offline: boolean
  attempts: number
  expedited: boolean
}
export class ConnectionRecovery {
  readonly #pending = new Map<MediaKind, PendingFailure>()
  readonly #active = new Map<MediaKind, Outage>()
  readonly #restored = new Map<MediaKind, RouteIdentity>()
  readonly #ignoreThrough = new Map<MediaKind, number>()
  readonly #since = new Map<MediaKind, number>()
  #online = true
  get online(): boolean {
    return this.#online
  }
  current(kind: MediaKind) {
    return this.#active.get(kind)
  }
  outages() {
    return this.#active.entries()
  }
  capacityCutoff(kind: MediaKind) {
    return this.#since.get(kind)
  }
  networkChanged(now: number): void {
    // Retire pre-transition capacity without rewriting history or resetting outage budgets.
    this.#since.set('video', now)
    this.#since.set('audio', now)
  }
  restored(kind: MediaKind) {
    return this.#restored.get(kind)
  }
  capacityConfirmed(kind: MediaKind) {
    this.#restored.delete(kind)
  }
  expired(kind: MediaKind, sequence: number | undefined): boolean {
    return (
      sequence !== undefined &&
      (sequence <= (this.#ignoreThrough.get(kind) ?? 0) ||
        sequence <= (this.#active.get(kind)?.through ?? 0))
    )
  }
  defer(failure: PendingFailure) {
    this.#pending.set(failure.identity.kind, failure)
  }
  discard(failure: PendingFailure) {
    if (this.#pending.get(failure.identity.kind) === failure)
      this.#pending.delete(failure.identity.kind)
  }
  retarget(identity: RouteIdentity) {
    const old = this.#active.get(identity.kind)
    if (old && old.identity !== identity) this.#active.set(identity.kind, { ...old, identity })
  }
  reset(content: boolean): void {
    this.#pending.clear()
    this.#active.clear()
    this.#restored.clear()
    if (content) this.#ignoreThrough.clear()
  }
  noteConnectivity(online: boolean): void {
    if (online && !this.#online) for (const outage of this.#active.values()) outage.expedited = true
    this.#online = online
  }
  waiting(kind: MediaKind, tick: number | null): PendingFailure | undefined {
    const pending = this.#pending.get(kind)
    if (
      pending &&
      tick !== null &&
      tick >= pending.started &&
      tick - pending.started <= FAILURE_WINDOW_MS &&
      pending.valid() &&
      this.#pending.get(kind) === pending
    )
      return pending
    if (pending && this.#pending.get(kind) === pending) this.#pending.delete(kind)
    return undefined
  }
  protect(identity: RouteIdentity, tick: number, through: number, now: number): void {
    const kind = identity.kind
    this.#pending.delete(kind)
    this.#restored.delete(kind)
    const old = this.#active.get(kind)
    if (old) {
      this.retarget(identity)
      return
    }
    this.#since.set(kind, now)
    this.#active.set(kind, {
      identity,
      started: tick,
      through,
      offline: !this.#online,
      attempts: 0,
      expedited: false,
    })
  }
  restore(identity: RouteIdentity, through: number): void {
    this.#active.delete(identity.kind)
    this.#restored.set(identity.kind, identity)
    this.#ignoreThrough.set(identity.kind, through)
  }
  retry(tick: number): void {
    for (const [kind, previous] of this.#active)
      if (previous.attempts >= RETRY_DELAYS.length)
        this.#active.set(kind, { ...previous, started: tick, attempts: 0, expedited: true })
  }
  delay(outage: Outage, tick: number | null): number | null {
    const delay = RETRY_DELAYS[outage.attempts]
    if (tick === null || tick < outage.started || delay === undefined) return null
    return outage.expedited ? 0 : Math.max(0, outage.started + delay - tick)
  }
  status(tick: number | null): ConnectionStatus | null {
    for (const [kind, outage] of this.#active) {
      const remaining = this.delay(outage, tick)
      return Object.freeze({
        kind,
        phase: outage.attempts === RETRY_DELAYS.length ? 'exhausted' : 'protected',
        nextSec: remaining === null ? null : Math.ceil(remaining / 1000),
      })
    }
    for (const kind of this.#restored.keys())
      return Object.freeze({ kind, phase: 'restored', nextSec: null })
    return null
  }
}
