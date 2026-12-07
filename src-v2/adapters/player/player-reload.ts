import { type TimeoutSchedulerPort } from '../../application/scheduler-contracts.ts'
import { safeCall, type UnknownRecord } from './player-sdk.ts'

export interface PlayerControlSources {
  video(): HTMLVideoElement | null
  player(): UnknownRecord | null
  lifecycleKey(): string
}

interface ReloadEnvironment {
  readonly scheduler: TimeoutSchedulerPort
  readonly isActuallyVisible: () => boolean
}

interface ReloadOperations {
  userRevision(): number
  seekRevision(): number
  controlRevision(): number
  clearKeyboardPlayback(): void
  nativePositionBaseline(): object | null
  observeNativePosition(video: HTMLVideoElement, player: UnknownRecord, before: object | null): void
  positionUncertain(): void
}

interface OwnedReload {
  readonly revision: number
  readonly video: HTMLVideoElement
  readonly player: UnknownRecord
  readonly lifecycle: string
  readonly userRevision: number
  readonly sourceCore: unknown
  replacement: unknown
  sawNull: boolean
  stable: boolean
  cancel: () => void
}

type ReloadOwner = Readonly<
  Pick<OwnedReload, 'revision' | 'video' | 'player' | 'lifecycle' | 'replacement' | 'stable'>
>

export class PlayerReloadOwnership {
  #revision = 0
  #coreRevision = 0
  #internalDepth = 0
  #core: unknown = null
  #awaitCore = false
  #owner: OwnedReload | null = null

  constructor(
    private readonly sources: PlayerControlSources,
    private readonly environment: ReloadEnvironment,
    private readonly operations: ReloadOperations,
  ) {}

  get revision(): number {
    return this.#revision
  }

  get coreRevision(): number {
    return this.#coreRevision
  }

  get inCall(): boolean {
    return this.#internalDepth > 0
  }

  owner(): ReloadOwner | null {
    return this.#owner
  }

  observeCore(
    video: HTMLVideoElement | null,
    player: UnknownRecord | null,
    core: unknown,
    owner: ReloadOwner | null,
  ): void {
    if (owner) this.validate(video, player, core, owner)
    else if (!this.#owner && !this.#awaitCore && core !== this.#core) this.#coreRevision = 0
    this.#core = core
  }

  observeReplacementPlayback(readPaused: () => boolean): void {
    const owner = this.#owner
    if (owner?.replacement && !readPaused()) owner.stable = true
  }

  resetCoreObservation(): void {
    this.#awaitCore = false
    this.#coreRevision = 0
  }

  clear(): void {
    const owner = this.#owner
    this.#owner = null
    this.resetCoreObservation()
    owner?.cancel()
  }

  validate(
    video: HTMLVideoElement | null,
    player: UnknownRecord | null,
    core: unknown,
    previous: ReloadOwner,
  ): void {
    const owner = this.#owner
    if (!owner || owner !== previous) return
    const valid =
      video === owner.video &&
      player === owner.player &&
      owner.revision === this.#revision &&
      owner.lifecycle === this.sources.lifecycleKey() &&
      owner.userRevision === this.operations.userRevision() &&
      this.environment.isActuallyVisible()
    if (this.#owner !== owner) return
    if (!valid) {
      this.clear()
      return
    }
    if (owner.replacement) {
      if (core !== owner.replacement) this.clear()
      return
    }
    if (!core) {
      owner.sawNull = true
      return
    }
    if (core === owner.sourceCore) {
      if (owner.sawNull) this.clear()
      return
    }
    owner.replacement = core
    this.#coreRevision = owner.revision
    this.#awaitCore = false
  }

  ownedReload(revision: number): boolean {
    const owner = this.#owner
    if (!owner || owner.revision !== revision) return false
    this.validate(
      this.sources.video(),
      this.sources.player(),
      safeCall(owner.player, '__core'),
      owner,
    )
    return this.#owner === owner
  }

  prepareReload(): { valid(): boolean; dispatch(commit: () => boolean): unknown } | null {
    const userRevision = this.operations.userRevision(),
      beforeRevision = this.#revision,
      seekRevision = this.operations.seekRevision(),
      controlRevision = this.operations.controlRevision()
    const player = this.sources.player(),
      video = this.sources.video(),
      lifecycle = this.sources.lifecycleKey()
    const sourceCore = safeCall(player, '__core'),
      reload = player?.reload
    if (!player || typeof reload !== 'function') return null
    let dispatched = false
    const revisionsMatch = () =>
      userRevision === this.operations.userRevision() &&
      beforeRevision === this.#revision &&
      seekRevision === this.operations.seekRevision() &&
      controlRevision === this.operations.controlRevision()
    const valid = (): boolean => {
      if (dispatched || !revisionsMatch()) return false
      const currentPlayer = this.sources.player(),
        currentVideo = this.sources.video(),
        currentCore = safeCall(player, '__core')
      const visible = this.environment.isActuallyVisible(),
        currentLifecycle = this.sources.lifecycleKey()
      if (
        userRevision !== this.operations.userRevision() ||
        beforeRevision !== this.#revision ||
        currentPlayer !== player ||
        currentVideo !== video ||
        currentCore !== sourceCore ||
        currentLifecycle !== lifecycle ||
        !visible
      )
        return false
      return revisionsMatch()
    }
    if (!valid()) throw new Error('player.reload ownership ended')
    return Object.freeze({
      valid,
      dispatch: (commit: () => boolean) => {
        if (!valid() || !commit() || !revisionsMatch())
          throw new Error('player.reload ownership ended')
        dispatched = true
        this.operations.clearKeyboardPlayback()
        this.clear()
        this.#core = sourceCore
        const revision = ++this.#revision
        const owner: OwnedReload | null = video
          ? {
              revision,
              video,
              player,
              lifecycle,
              userRevision,
              sourceCore: this.#core,
              replacement: null,
              sawNull: false,
              stable: false,
              cancel: () => undefined,
            }
          : null
        this.#owner = owner
        this.#awaitCore = owner !== null
        if (owner)
          owner.cancel = this.environment.scheduler.timeout(() => {
            if (this.#owner === owner) this.clear()
          }, 15_000)
        if (
          this.#owner !== owner ||
          this.#revision !== revision ||
          this.operations.seekRevision() !== seekRevision ||
          this.operations.controlRevision() !== controlRevision ||
          this.operations.userRevision() !== userRevision
        ) {
          if (this.#owner === owner) this.clear()
          throw new Error('player.reload ownership ended')
        }
        this.#internalDepth++
        const beforePosition = this.operations.nativePositionBaseline()
        try {
          const result: unknown = Reflect.apply(reload, player, [])
          if (result && (typeof result === 'object' || typeof result === 'function'))
            void Promise.resolve(result).catch(() => {
              if (this.#owner === owner) this.clear()
            })
          return result
        } catch (error) {
          if (this.#owner === owner) this.clear()
          throw error
        } finally {
          try {
            if (video && this.#owner === owner)
              this.operations.observeNativePosition(video, player, beforePosition)
          } catch {
            // An observation failure must not replace the SDK's result/exception
            // or retain our method-source marker. The saved position is uncertain.
            if (this.#owner === owner) this.operations.positionUncertain()
          } finally {
            this.#internalDepth--
          }
        }
      },
    })
  }
}
