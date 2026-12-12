import { type testScope } from './scope.ts'

export function installProgressEvent(scope: ReturnType<typeof testScope>): void {
  class SyntheticProgressEvent extends Event {
    readonly lengthComputable = false
    readonly #loaded: number
    constructor(type: string, init: ProgressEventInit = {}) {
      super(type, init)
      this.#loaded = init.loaded ?? 0
    }
    get loaded(): number {
      return this.#loaded
    }
    readonly total = 0
  }
  scope.defineGlobal('ProgressEvent', { configurable: true, value: SyntheticProgressEvent })
}
