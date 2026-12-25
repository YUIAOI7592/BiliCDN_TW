import type { EpochId, GenerationId } from '../../domain/model.ts'

// One bounded aggregate per live content, with no URL, request index or timer.
// A short request which already completed still revokes a prior idle observation.
interface Activity {
  readonly generation: GenerationId
  readonly epoch: EpochId
  waiting: number
  sent: number
  revision: number
}

export class MediaActivity {
  #current: Activity | null = null

  begin(generation: GenerationId, epoch: EpochId) {
    const value = this.#get(generation, epoch)
    value.waiting++
    value.revision++
    let phase: 'waiting' | 'sent' | 'finished' = 'waiting'
    return {
      dispatch() {
        if (phase !== 'waiting') return
        value.waiting--
        value.sent++
        phase = 'sent'
      },
      finish() {
        if (phase === 'finished') return
        value[phase]--
        phase = 'finished'
      },
    }
  }

  capture(generation: GenerationId, epoch: EpochId) {
    const value = this.#get(generation, epoch)
    if (value.waiting || value.sent) return null
    const revision = value.revision
    return () => this.#current === value && value.revision === revision
  }

  #get(generation: GenerationId, epoch: EpochId) {
    if (this.#current?.generation !== generation || this.#current.epoch !== epoch)
      this.#current = { generation, epoch, waiting: 0, sent: 0, revision: 0 }
    return this.#current
  }
}
