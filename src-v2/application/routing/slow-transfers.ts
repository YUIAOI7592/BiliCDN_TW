import { type RoutePlaybackFacts } from '../../domain/playback-demand.ts'
import { type RequestContext } from '../../domain/transport-model.ts'

const SLOW_WINDOW_MS = 30_000
const SWITCH_GAP_MS = 30_000
const RETURN_GAP_MS = 60_000

/** Local playback evidence. Neither stored host history nor probes can start a slow streak. */
export class SlowTransfers {
  #receipts = new WeakSet<RequestContext>()
  #samples: { id: string; tick: number }[] = []
  #buffers: RoutePlaybackFacts[] = []
  #switches: { host: string; tick: number }[] = []

  reset(): void {
    this.invalidate()
    this.#switches = []
  }

  invalidate(): void {
    this.#receipts = new WeakSet()
    this.#samples = []
    this.#buffers = []
  }

  started(
    request: RequestContext,
    previous: RequestContext | undefined,
    switchTick: number | null,
  ): void {
    if (
      previous?.selectionRevision !== request.selectionRevision ||
      previous?.targetHost !== request.targetHost
    ) {
      if (previous && switchTick !== null) {
        this.#switches.push({ host: previous.targetHost, tick: switchTick })
        this.#switches = this.#switches.slice(-2)
      }
      this.invalidate()
    }
    if (request.attributionStatus === 'matched') this.#receipts.add(request)
  }

  record(request: RequestContext, belowDemand: boolean, tick: number): void {
    if (!this.#receipts.delete(request)) return
    if (!belowDemand) {
      this.#samples = []
      return
    }
    if (this.#samples.some((s) => s.id === request.requestId)) return
    this.#samples.push({ id: request.requestId, tick })
    this.#samples = this.#samples.slice(-2)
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
  }

  sustained(now: number | null): boolean {
    return (
      now !== null &&
      this.#samples.length === 2 &&
      this.#samples.every((s) => now >= s.tick && now - s.tick <= SLOW_WINDOW_MS)
    )
  }

  pressured(now: number): boolean {
    const first = this.#buffers[0],
      last = this.#buffers[2]
    return (
      !!first &&
      !!last &&
      last.sampledTick - first.sampledTick >= 2000 &&
      now >= last.sampledTick &&
      now - last.sampledTick <= 2000 &&
      first.playableBufferSec - last.playableBufferSec >= 1 &&
      last.playableBufferSec < 10 &&
      this.#switches.every((item) => now - item.tick >= SWITCH_GAP_MS)
    )
  }

  cooling(host: string, now: number): boolean {
    return this.#switches.some((item) => item.host === host && now - item.tick < RETURN_GAP_MS)
  }
}
