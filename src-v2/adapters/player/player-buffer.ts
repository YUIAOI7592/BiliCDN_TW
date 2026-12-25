import { type BufferTarget } from '../../domain/dynamic-buffer.ts'
import { isRecord, safeCall, type UnknownRecord } from './player-sdk.ts'

interface BufferField {
  readonly original: number
  applied: number
  pending?: number
  read(): number
  write(value: number): void
}

interface BufferLease {
  readonly player: UnknownRecord
  readonly core: UnknownRecord
  readonly dash: UnknownRecord
  readonly fields: readonly BufferField[]
  readonly stop: () => void
}

function bufferField(owner: UnknownRecord, name: string): BufferField {
  const getter = 'get' + name,
    setter = 'set' + name
  const get = owner[getter],
    set = owner[setter]
  if (typeof get !== 'function' || typeof set !== 'function')
    throw Error('Missing buffer capability')
  const read = () => {
    if (owner[getter] !== get || owner[setter] !== set) throw Error('Buffer methods changed')
    const value: unknown = Reflect.apply(get, owner, [])
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0)
      throw Error('Invalid buffer time')
    return value
  }
  const original = read()
  return { original, applied: original, read, write: (value) => Reflect.apply(set, owner, [value]) }
}

// SDK objects and field ownership never leave the player adapter.
export class PlayerBufferSettings {
  #lease: BufferLease | null = null
  #blocked = new WeakSet<UnknownRecord>()
  #busy = false
  #revoked = false

  constructor(
    private readonly player: () => UnknownRecord | null,
    private readonly video: () => HTMLVideoElement | null,
    private readonly visible: () => boolean,
  ) {}

  #sameCore(lease: BufferLease): boolean {
    return (
      this.player() === lease.player &&
      safeCall(lease.player, '__core') === lease.core &&
      safeCall(lease.core, 'getCorePlayer') === lease.dash
    )
  }

  #acquire(target: BufferTarget, current: () => boolean): BufferLease | null {
    const player = this.player(),
      core = safeCall(player, '__core'),
      dash = safeCall(core, 'getCorePlayer')
    if (!player || !isRecord(core) || !isRecord(dash) || this.#blocked.has(core)) return null
    const stable = bufferField(core, 'StableBufferTime')
    const fields = [
      stable,
      bufferField(dash, 'BufferTimeAtTopQuality'),
      bufferField(dash, 'BufferTimeAtTopQualityLongForm'),
    ]
    const on = dash.on,
      off = dash.off
    if (
      typeof on !== 'function' ||
      typeof off !== 'function' ||
      !fields.some((f) => target(f.original, f.applied) > f.original)
    )
      return null
    const quota = () => {
      if (this.#lease !== lease) return
      this.#blocked.add(core)
      this.reset()
    }
    const lease: BufferLease = {
      player,
      core,
      dash,
      fields,
      stop: () => Reflect.apply(off, dash, ['quotaExceeded', quota]),
    }
    if (!current() || !this.#sameCore(lease) || this.#revoked) return null
    this.#lease = lease
    Reflect.apply(on, dash, ['quotaExceeded', quota])
    return lease
  }

  adjust(target: BufferTarget, rate: number, current: () => boolean): void {
    if (this.#busy) return
    this.#busy = true
    this.#revoked = false
    try {
      const video = this.video()
      const active = () =>
        !!video &&
        this.video() === video &&
        video.isConnected &&
        !video.paused &&
        !video.seeking &&
        !video.ended &&
        !video.error &&
        video.playbackRate === rate &&
        this.visible() &&
        current()
      const lease = this.#lease ?? this.#acquire(target, active)
      if (!lease) return
      const valid = () => active() && this.#sameCore(lease) && !this.#revoked
      const verify = () => {
        if (lease.fields.some((field) => field.read() !== field.applied))
          throw Error('Site changed buffer time')
      }
      if (!valid()) return this.reset()
      verify()
      let changed = false
      for (const field of lease.fields) {
        const next = target(field.original, field.applied)
        if (next === field.applied) continue
        if (field.read() !== field.applied) throw Error('Site changed buffer time')
        if (!valid()) return this.reset()
        // Either the setter or the first readback may throw after a mutation.
        field.pending = next
        field.write(next)
        if (field.read() !== next) throw Error('Buffer write rejected')
        field.applied = next
        delete field.pending
        changed = true
        if (!valid()) return this.reset()
      }
      if (changed) verify()
      if (!valid() || lease.fields.every((f) => f.applied === f.original)) this.reset()
    } catch {
      if (this.#lease) this.#blocked.add(this.#lease.core)
      this.reset()
    } finally {
      if (this.#revoked) this.#release()
      this.#busy = false
    }
  }

  reset(): void {
    this.#revoked = true
    if (this.#busy || !this.#lease) return
    this.#busy = true
    this.#release()
    this.#busy = false
  }

  #release(): void {
    const lease = this.#lease
    if (!lease) return
    this.#lease = null
    try {
      lease.stop()
    } catch {
      this.#blocked.add(lease.core)
    }
    for (const field of lease.fields) {
      if (field.original === field.applied && field.pending === undefined) continue
      try {
        if (!this.#sameCore(lease)) return
        const observed = field.read()
        if (observed === field.original) continue
        if ((observed !== field.applied && observed !== field.pending) || !this.#sameCore(lease)) {
          this.#blocked.add(lease.core)
          continue
        }
        field.write(field.original)
        if (field.read() !== field.original) this.#blocked.add(lease.core)
      } catch {
        this.#blocked.add(lease.core)
      }
    }
  }
}
