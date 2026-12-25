import { type RoutePlaybackFacts } from '../../domain/playback-demand.ts'
import { type RequestContext } from '../../domain/transport-model.ts'
import {
  bufferTrend,
  EMERGENCY_BUFFER_SEC,
  SLOW_RATIO,
  STABLE_BUFFER_SEC,
} from '../../domain/route-capacity.ts'

const SLOW_WINDOW_MS = 30_000
const SWITCH_GAP_MS = 30_000
const RETURN_GAP_MS = 60_000

/** Only a successful, currently owned dispatch can start a new observation period. */
export class SlowTransfers {
  #receipts = new WeakSet<RequestContext>()
  #samples: { id: string; tick: number; ratio: number }[] = []
  #buffers: RoutePlaybackFacts[] = []
  #switches: { host: string; tick: number; revalidated: boolean }[] = []
  #emergency: number | null = null
  #observing = false

  reset(): void {
    this.invalidate()
    this.#switches = []
    this.#emergency = null
    this.#observing = false
  }

  invalidate(): void {
    this.#receipts = new WeakSet()
    this.#samples = []
    this.#buffers = []
  }

  networkChanged(): void {
    this.invalidate()
    // Keep cooldowns and emergency use, but do not carry a speed proof across networks.
    for (const departure of this.#switches) departure.revalidated = false
  }

  started(request: RequestContext, previous: RequestContext | undefined): void {
    if (previous?.selectionRevision !== request.selectionRevision) this.reset()
    else if (
      previous?.targetHost !== request.targetHost ||
      previous?.routeRevision !== request.routeRevision
    ) {
      this.invalidate()
      this.#observing = previous?.targetHost !== request.targetHost
    }
    if (request.attributionStatus === 'matched') this.#receipts.add(request)
  }

  switched(host: string, tick: number, emergency: boolean): void {
    this.#switches = this.#switches.filter((s) => tick - s.tick < RETURN_GAP_MS && s.host !== host)
    this.#switches.push({ host, tick, revalidated: false })
    // At most two ordinary and two emergency departures in a rolling minute.
    this.#switches = this.#switches.slice(-4)
    if (emergency) this.#emergency = tick
  }

  revalidate(host: string, started: number, now: number): void {
    const item = this.returning(host, now)
    if (item && started > item.tick && started <= now) item.revalidated = true
  }

  returning(host: string, now: number) {
    return this.#switches.find((item) => item.host === host && now - item.tick < RETURN_GAP_MS)
  }

  record(request: RequestContext, ratio: number, tick: number): void {
    if (!this.#receipts.delete(request) || !Number.isFinite(ratio) || ratio <= 0) return
    if (this.#samples.some((s) => s.id === request.requestId)) return
    this.#samples.push({ id: request.requestId, tick, ratio })
    this.#samples.sort((a, b) => a.tick - b.tick)
    this.#samples = this.#samples.slice(-2)
    if (this.#samples.length === 2) this.#observing = false
  }

  playback(facts: RoutePlaybackFacts): void {
    const last = this.#buffers.at(-1)
    if (
      last &&
      (last.playbackRevision !== facts.playbackRevision ||
        last.playbackRate !== facts.playbackRate ||
        last.selectionRevision !== facts.selectionRevision ||
        last.sampledTick > facts.sampledTick)
    )
      this.invalidate()
    else if (last && facts.sampledTick - last.sampledTick > 2000) this.#buffers = []
    else if (last?.sampledTick === facts.sampledTick) return
    this.#buffers.push(facts)
    this.#buffers = this.#buffers.slice(-3)

    if (
      this.#emergency !== null &&
      facts.sampledTick - this.#emergency >= SWITCH_GAP_MS &&
      bufferTrend(this.#buffers) === 'recovered'
    )
      this.#emergency = null
  }

  sustained(now: number | null, limit = 1): boolean {
    return (
      now !== null &&
      this.#samples.length === 2 &&
      this.#samples.every((s) => s.ratio < limit && now >= s.tick && now - s.tick <= SLOW_WINDOW_MS)
    )
  }

  // Seeking invalidates buffer samples but never clears a confirmed departure.
  cooldownMs(now: number): number {
    const previous = this.#switches.at(-1)
    return previous ? Math.max(0, previous.tick + SWITCH_GAP_MS - now) : 0
  }

  state(now: number) {
    const last = this.#buffers.at(-1)
    if (!last || now < last.sampledTick || now - last.sampledTick > 2000) return null
    const pressured = bufferTrend(this.#buffers) === 'pressure'
    const remaining = this.cooldownMs(now)
    return {
      pressured,
      severe: last.playableBufferSec >= STABLE_BUFFER_SEC && this.sustained(now, SLOW_RATIO),
      cooling: remaining > 0,
      urgent:
        pressured && last.playableBufferSec < EMERGENCY_BUFFER_SEC && this.#emergency === null,
      samples: this.#samples.length,
      observing: this.#observing,
      cooldownSeconds: Math.ceil(remaining / 1000),
      emergencyUsed: this.#emergency !== null,
    }
  }
}
