import type { NetworkDetectionPorts } from './measurement-contracts.ts'
import type { TimeoutSchedulerPort } from '../scheduler-contracts.ts'
import { readMonotonic } from '../../domain/measurement-time.ts'

const CHECK_INTERVAL = 5 * 60_000
const DEADLINE = 3000

/** Playback and connectivity notifications only. No polling, no startup gate. */
export class NetworkDetection {
  #online = true
  #playing = false
  #disposed = false
  #holds = 0
  #last: number | null = null
  #task: { controller: AbortController; stop: () => void } | null = null

  constructor(
    private readonly ports: NetworkDetectionPorts,
    private readonly scheduler: TimeoutSchedulerPort,
    private readonly clock: () => number | null,
  ) {}

  #enabled(): boolean {
    const { groups, allowed } = this.ports
    return (
      !this.#disposed &&
      !this.#holds &&
      this.#online &&
      this.#playing &&
      groups.available() &&
      groups.readEnabled() === true &&
      allowed()
    )
  }

  playback(): void {
    if (this.#disposed) return
    this.#playing = true
    if (this.#task || !this.#online) return
    const at = readMonotonic(this.clock)
    if (
      at === null ||
      (this.#last !== null && at >= this.#last && at - this.#last < CHECK_INTERVAL)
    )
      return
    const controller = new AbortController()
    const task = { controller, stop: (): void => {} }
    this.#task = task
    const owns = () => this.#task === task && !controller.signal.aborted
    const { groups, reader } = this.ports
    const finish = (key: string | null) => {
      if (!owns()) return
      this.#task = null
      task.stop()
      groups.select(key)
    }
    try {
      if (!this.#enabled() || !owns()) return finish(null)
      const revision = groups.revision()
      this.#last = at
      task.stop = this.scheduler.timeout(() => {
        if (!owns()) return
        finish(null)
        controller.abort()
      }, DEADLINE)
      if (!owns()) return task.stop()
      void reader
        .lookup(controller.signal)
        .then((key) => {
          if (!owns()) return
          const end = readMonotonic(this.clock)
          if (!this.#enabled() || end === null || end < at || end - at >= DEADLINE)
            return finish(null)
          if (revision !== groups.revision()) {
            this.#cancel()
            return
          }
          finish(key)
        })
        .catch(() => finish(null))
    } catch {
      finish(null)
    }
  }

  #cancel(): void {
    const task = this.#task
    this.#task = null
    task?.stop()
    task?.controller.abort()
  }

  hold(): () => void {
    this.#holds++
    this.reset()
    return () => {
      this.#holds--
    }
  }

  endPlayback(): void {
    this.#playing = false
    this.#cancel()
  }

  connectivity(online: boolean): void {
    if (this.#disposed || online === this.#online) return
    this.#online = online
    if (!online) this.reset(false)
    else if (this.#playing) this.playback()
  }

  reset(forgetPlayback = true): void {
    if (forgetPlayback) this.#playing = false
    this.#last = null
    this.#cancel()
    this.ports.groups.select(null)
  }

  dispose(): void {
    this.#disposed = true
    this.reset()
  }
}
