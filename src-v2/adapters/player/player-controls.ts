import {
  PlayerInputBindings,
  isControlKeyboard,
  isEditableTarget,
  progressPointerId,
} from './input-bindings.ts'
import { type PlayerControlSnapshot } from '../../application/playback/player-contracts.ts'
import { type TimeoutSchedulerPort } from '../../application/scheduler-contracts.ts'
import { safeCall, type UnknownRecord, observeMethod, isRecord } from './player-sdk.ts'
import { PlayerReloadOwnership, type PlayerControlSources } from './player-reload.ts'
import { PlayerRestoreCommands, type RestoreCommandResult } from './player-restore.ts'
import {
  type ResumePositionCapture,
  type RestoreCommand,
  type RestoreGuard,
  type RestoreAttempt,
  type RestoreReadback,
  type RestoreReadMode,
  type SeekWake,
  type SeekRouteOffer,
  type SeekRouteWindow,
} from '../../application/playback/recovery-contracts.ts'
import { playbackTimeAdvanced, playbackFramesAdvanced } from '../../domain/playback-progress.ts'
export interface PlayerControlEnvironment {
  readonly scheduler: TimeoutSchedulerPort
  readonly isActuallyVisible: () => boolean
  readonly subscribeControlLoss: (listener: () => void) => () => void
  readonly now?: () => number
  readonly onSeeking?: (wake: SeekWake) => void
  readonly onSeekEnd?: () => void
  readonly onSeekRelease?: (intent: SeekRouteOffer | null) => void
  readonly captureSeekStart?: () => SeekRouteWindow | null
}
interface ProgressDrag {
  // undefined until the first seeking event, null when it did not qualify.
  start?: {
    window: SeekRouteWindow
    position: number
    rate: number
    frames: number
    playback: number
    revision: number
  } | null
  readonly seekRevision: number
  readonly routeCore: unknown
  readonly pointerId: number
  readonly video: HTMLVideoElement
  readonly player: UnknownRecord | null
  readonly lifecycle: string
  readonly position: number
}
interface PendingGoal {
  readonly proof: object
  readonly video: HTMLVideoElement
  readonly player: UnknownRecord | null
  readonly lifecycle: string
  readonly core: unknown
  readonly position: number
  userRevision: number
  completed: boolean
  baseline: { position: number; frames: number | null; at: number } | null
  progress: number
  initialization: { revision: number; seekRevision: number; position: number } | null
}
interface KeyboardSeek {
  readonly event: KeyboardEvent
  readonly video: HTMLVideoElement
  readonly player: UnknownRecord | null
  readonly lifecycle: string
  readonly position: number
  readonly core: unknown
  readonly revision: number
  stop: () => void
}
interface KeyboardPlayback {
  readonly event: KeyboardEvent
  readonly video: HTMLVideoElement
  readonly player: UnknownRecord | null
  readonly core: unknown
  readonly lifecycle: string
  readonly paused: boolean
  readonly rate: number
  readonly kind: 'pause' | 'rate'
  readonly revision: number
  stop: () => void
}
interface NativePosition {
  readonly video: HTMLVideoElement
  readonly player: UnknownRecord | null
  readonly lifecycle: string
  readonly position: number
  readonly readyState: number
}

interface SeekState {
  revision: number
  drag: ProgressDrag | null
  pointerRevision: number
  targetSec: number | null
  internalDepth: number
  pending: number | null
  keyboard: KeyboardSeek | null
  goal: PendingGoal | null
  nativePosition: NativePosition | null
}
// One owner coordinates input revisions, observation and bounded reload proof.
export class PlayerControlObserver {
  #wakeEvent: Event | null = null
  #released: {
    drag: ProgressDrag
    goal: PendingGoal | null
    pointer: number
    window: SeekRouteWindow
    rate: number
    user: number
  } | null = null
  readonly #seek: SeekState = {
    revision: 0,
    drag: null,
    pointerRevision: 0,
    targetSec: null,
    internalDepth: 0,
    pending: null,
    keyboard: null,
    goal: null,
    nativePosition: null,
  }
  readonly #reload: PlayerReloadOwnership
  readonly #restores: PlayerRestoreCommands
  #objects = new WeakMap<object, number>()
  #objectSerial = 0
  #userRevision = 0
  #inputs = new PlayerInputBindings()
  #controlVideo: HTMLVideoElement | null = null
  #seekOwner: UnknownRecord | null = null
  #keyboardPlayback: KeyboardPlayback | null = null
  #keyboardRevision = 0
  #controlRevision = 0
  #playbackRevision = 0
  readonly #playbackListeners = new Set<(revision: number) => void>()
  playbackRevision(): number {
    return this.#playbackRevision
  }
  observePlaybackInvalidation(listener: (revision: number) => void): () => void {
    this.#playbackListeners.add(listener)
    this.controls()
    return () => this.#playbackListeners.delete(listener)
  }
  #invalidatePlayback(): void {
    this.#released = null
    const revision = ++this.#playbackRevision
    this.environment.onSeekRelease?.(null)
    for (const listener of this.#playbackListeners) {
      try {
        listener(revision)
      } catch {
        /* a readonly consumer cannot break player observation */
      }
    }
  }
  constructor(
    private readonly sources: PlayerControlSources,
    private readonly environment: PlayerControlEnvironment,
  ) {
    this.#reload = new PlayerReloadOwnership(sources, environment, {
      userRevision: () => this.#userRevision,
      seekRevision: () => this.#seek.revision,
      controlRevision: () => this.#controlRevision,
      clearKeyboardPlayback: () => this.#clearKeyboardPlayback(),
      nativePositionBaseline: () => this.#seek.nativePosition,
      observeNativePosition: (video, player, before) =>
        this.#observeNativePosition(video, player, this.#seek.nativePosition === before),
      positionUncertain: () => {
        this.#seek.revision++
      },
    })
    this.#restores = new PlayerRestoreCommands({
      video: () => this.sources.video(),
      currentWriteGuard: () => this.#nativeWriteGuard(() => true),
      ownedReload: (revision) => this.ownedReload(revision),
      seek: (value, current) => this.#seekCommand(value, current),
      setRate: (value, current) => this.#rateCommand(value, current, false),
      correctPosition: (video, value, current) => {
        this.#seek.pending = value
        this.#seek.internalDepth++
        try {
          if (current()) video.currentTime = value
        } catch {
          /* consumed correction remains unverified until the original deadline */
        } finally {
          this.#seek.internalDepth--
        }
      },
    })
  }

  readStartupSeeking(): boolean | null {
    try {
      const lifecycle = this.sources.lifecycleKey()
      const video = this.sources.video()
      let seeking: boolean | null = null
      try {
        const native = video?.isConnected ? video.seeking : null
        if (typeof native === 'boolean') seeking = native
      } catch {
        // A held progress drag can still establish seeking independently.
      }
      this.#validateDrag()
      if (
        video !== this.sources.video() ||
        !video?.isConnected ||
        lifecycle !== this.sources.lifecycleKey()
      )
        return null
      return this.#seek.drag?.video === video || seeking
    } catch {
      return null
    }
  }

  controls(): PlayerControlSnapshot {
    const reloadOwner = this.#reload.owner()
    const video = this.sources.video(),
      player = this.sources.player(),
      core = safeCall(player, '__core')
    if (video !== this.#controlVideo || player !== this.#seekOwner)
      this.#observeControls(video, player)
    this.#validateDrag()
    this.#confirmKeyboardSeek()
    this.#confirmKeyboardPlayback()
    if (video) this.#observeNativePosition(video, player)
    if (
      video?.seeking &&
      Number.isFinite(video.currentTime) &&
      video.currentTime !== this.#seek.targetSec
    ) {
      this.#seek.targetSec = video.currentTime
      if (
        !this.#seek.internalDepth &&
        this.#seek.pending !== video.currentTime &&
        !this.#restores.pendingSeek(video.currentTime)
      )
        this.#seek.revision++
    }
    const identity = (object: unknown): number => {
      if (!object || (typeof object !== 'object' && typeof object !== 'function')) return 0
      let id = this.#objects.get(object)
      if (id === undefined) {
        id = ++this.#objectSerial
        this.#objects.set(object, id)
      }
      return id
    }
    this.#reload.observeCore(video, player, core, reloadOwner)
    return Object.freeze({
      mediaId: identity(video),
      coreId: identity(core),
      seekRevision: this.#seek.revision,
      userRevision: this.#userRevision,
      dragging: this.#seek.drag !== null,
      targetSec: this.#seek.targetSec,
      pendingSeekGoal: !!this.#seek.goal && !this.#seek.goal.completed,
      reloadRevision: this.#reload.revision,
      coreReloadRevision: this.#reload.coreRevision,
    })
  }

  captureResumePosition(readCurrent: () => number): ResumePositionCapture {
    this.controls()
    const before = this.#seek.goal
    const current = readCurrent()
    this.controls()
    const goal = this.#seek.goal
    return Object.freeze(
      goal && goal === before && !goal.completed && this.#goalCurrent(goal)
        ? { positionSec: goal.position, proof: goal.proof }
        : { positionSec: current, proof: null },
    )
  }

  validateResumePosition(capture: ResumePositionCapture, initializationRevision?: number): boolean {
    this.controls()
    if (capture.proof === null) return initializationRevision === undefined
    const goal = this.#seek.goal
    return (
      !!goal &&
      goal.proof === capture.proof &&
      goal.position === capture.positionSec &&
      this.#goalCurrent(goal) &&
      (initializationRevision === undefined ||
        goal.initialization?.revision === initializationRevision)
    )
  }

  #goalCurrent(goal: PendingGoal): boolean {
    const video = this.sources.video(),
      player = this.sources.player(),
      lifecycle = this.sources.lifecycleKey(),
      core = safeCall(player, '__core')
    const reload = this.#reload.owner()
    if (reload) this.#reload.validate(video, player, core, reload)
    return (
      this.#seek.goal === goal &&
      goal.video === video &&
      goal.player === player &&
      goal.lifecycle === lifecycle &&
      goal.userRevision === this.#userRevision &&
      this.environment.isActuallyVisible() &&
      (core === goal.core ||
        (!!reload &&
          this.#reload.owner() === reload &&
          (core === null || core === undefined || core === reload.replacement))) &&
      video === this.sources.video() &&
      player === this.sources.player() &&
      lifecycle === this.sources.lifecycleKey() &&
      this.#seek.goal === goal &&
      goal.userRevision === this.#userRevision
    )
  }

  #setGoal(video: HTMLVideoElement, position: number): void {
    if (!Number.isFinite(position)) return
    const revision = this.#userRevision,
      controlRevision = this.#controlRevision
    const old = this.#seek.goal
    if (
      old &&
      old.position === position &&
      old.video === video &&
      old.userRevision === this.#userRevision &&
      this.#goalCurrent(old)
    )
      return
    const player = this.sources.player(),
      lifecycle = this.sources.lifecycleKey(),
      core = safeCall(player, '__core')
    if (
      video !== this.sources.video() ||
      player !== this.sources.player() ||
      lifecycle !== this.sources.lifecycleKey() ||
      revision !== this.#userRevision ||
      controlRevision !== this.#controlRevision
    )
      return
    this.#seek.goal = {
      proof: Object.freeze({}),
      video,
      player,
      lifecycle,
      core,
      position,
      userRevision: revision,
      completed: false,
      baseline: null,
      progress: 0,
      initialization: null,
    }
  }

  #pointerGoal(video: HTMLVideoElement): void {
    const drag = this.#seek.drag,
      revision = this.#seek.pointerRevision,
      position = video.currentTime
    if (
      drag &&
      drag.video === video &&
      drag.player === this.sources.player() &&
      drag.lifecycle === this.sources.lifecycleKey() &&
      this.environment.isActuallyVisible() &&
      Number.isFinite(position) &&
      position !== drag.position &&
      this.#seek.drag === drag &&
      revision === this.#seek.pointerRevision
    )
      this.#setGoal(video, position)
  }

  #initializationSeek(position: number): boolean {
    const goal = this.#seek.goal,
      reload = this.#reload.owner()
    if (
      !goal ||
      goal.completed ||
      !Number.isFinite(position) ||
      !reload ||
      reload.stable ||
      goal.initialization ||
      !this.#goalCurrent(goal) ||
      (!this.#reload.inCall && !reload.replacement)
    )
      return false
    goal.initialization = { revision: reload.revision, seekRevision: this.#seek.revision, position }
    goal.baseline = null
    goal.progress = 0
    return true
  }

  #sampleGoal(video: HTMLVideoElement, position: number): void {
    const goal = this.#seek.goal
    if (!goal) return
    if (!this.#goalCurrent(goal)) {
      if (this.#seek.goal === goal) this.#seek.goal = null
      return
    }
    if (goal.completed || video.readyState < 2 || video.seeking || video.ended || video.error)
      return
    this.#reload.observeReplacementPlayback(() => video.paused)
    let frames: number | null = null
    try {
      const value = video.getVideoPlaybackQuality?.().totalVideoFrames
      if (typeof value === 'number' && Number.isFinite(value)) frames = value
    } catch {
      /* Missing frame information keeps the existing time-only policy. */
    }
    const at = this.environment.now?.() ?? Date.now(),
      before = goal.baseline
    if (this.#seek.goal !== goal || !this.#goalCurrent(goal)) return
    if (!before) {
      if (Math.abs(position - goal.position) <= 1) goal.baseline = { position, frames, at }
      else if (position !== goal.initialization?.position && this.#seek.goal === goal)
        this.#seek.goal = null
      return
    }
    if (at <= before.at) return
    const delta = position - before.position,
      maxAdvance = Math.max(1, (Math.max(0, video.playbackRate) * (at - before.at)) / 1000 + 1)
    const progress =
      !video.paused &&
      playbackTimeAdvanced(position, before.position) &&
      (frames === null || (before.frames !== null && playbackFramesAdvanced(frames, before.frames)))
    if (this.#seek.goal !== goal || !this.#goalCurrent(goal)) return
    if (
      delta < 0 ||
      delta > maxAdvance ||
      (video.paused && delta !== 0 && !this.#seek.internalDepth)
    ) {
      this.#seek.goal = null
      return
    }
    goal.progress = progress ? goal.progress + 1 : 0
    goal.baseline = { position, frames, at }
    if (goal.progress >= 2) goal.completed = true
  }

  #observeNativePosition(
    video: HTMLVideoElement,
    player: UnknownRecord | null,
    knownReloadZero = false,
  ): void {
    const before = this.#seek.nativePosition,
      revision = this.#controlRevision
    const seekRevision = this.#seek.revision,
      userRevision = this.#userRevision,
      pendingSeek = this.#seek.pending
    const lifecycle = this.sources.lifecycleKey(),
      position = video.currentTime,
      readyState = video.readyState
    const currentVideo = this.sources.video(),
      currentPlayer = this.sources.player(),
      currentLifecycle = this.sources.lifecycleKey()
    if (
      revision !== this.#controlRevision ||
      this.#seek.nativePosition !== before ||
      video !== this.#controlVideo ||
      player !== this.#seekOwner ||
      currentVideo !== video ||
      currentPlayer !== player ||
      lifecycle !== currentLifecycle ||
      seekRevision !== this.#seek.revision ||
      userRevision !== this.#userRevision ||
      pendingSeek !== this.#seek.pending ||
      !Number.isFinite(position)
    )
      return
    this.#seek.nativePosition = { video, player, lifecycle, position, readyState }
    this.#pointerGoal(video)
    this.#sampleGoal(video, position)
    if (
      !before ||
      before.video !== video ||
      before.player !== player ||
      before.lifecycle !== lifecycle ||
      readyState !== 0 ||
      before.position === position
    )
      return
    const owner = this.#reload.owner()
    // Native load() resets to zero without seeking. Only this call's initial
    // reset is exempt; an observed later target (including zero) revokes restore.
    const initialReloadZero =
      position === 0 &&
      owner?.video === video &&
      owner.player === player &&
      owner.lifecycle === lifecycle &&
      (knownReloadZero || (this.#reload.inCall && before.readyState !== 0))
    if (initialReloadZero) return
    const goal = this.#seek.goal
    if (
      goal &&
      position !== goal.position &&
      !(position === 0 && before.readyState !== 0 && !this.#reload.owner()) &&
      position !== goal.initialization?.position
    )
      this.#seek.goal = null
    const alreadyObserved = this.#seek.targetSec === position
    this.#seek.targetSec = position
    if (!this.#seek.internalDepth && position !== this.#seek.pending) {
      this.#seek.pending = null
      if (!alreadyObserved) this.#seek.revision++
    }
  }

  #observeControls(video: HTMLVideoElement | null, player: UnknownRecord | null): void {
    this.#invalidatePlayback()
    this.#clearControls()
    this.#controlVideo = video
    this.#seekOwner = player
    if (!video) return
    this.#inputs.playback(video, () => this.#invalidatePlayback())
    const region = video.closest('.bpx-player-container, .bilibili-player') ?? video.parentElement
    const inRegion = (event: Event): boolean =>
      event.target instanceof Node && !!region?.contains(event.target)
    this.#bindPointerControls(video, player, region, inRegion)
    this.#bindControlLoss()
    this.#bindKeyboardControls(video, player, inRegion)
    this.#bindMediaControls(video)
    this.#bindSdkControls(player)
  }

  #bindPointerControls(
    video: HTMLVideoElement,
    player: UnknownRecord | null,
    region: Element | null,
    inRegion: (event: Event) => boolean,
  ): void {
    this.#inputs.trusted(document, 'pointerdown', (event) => {
      const revision = ++this.#seek.pointerRevision
      if (
        !this.environment.isActuallyVisible() ||
        !inRegion(event) ||
        revision !== this.#seek.pointerRevision
      )
        return
      this.#clearKeyboardSeek()
      this.#clearKeyboardPlayback()
      const playTarget =
        event.target instanceof Element && event.target.closest('.bpx-player-ctrl-play')
      if (!this.#advanceUser(!!playTarget && video.paused)) return
      const lifecycle = this.sources.lifecycleKey()
      const pointerId = progressPointerId(event, region)
      if (pointerId === null) return
      const routeCore =
        this.environment.captureSeekStart && progressPointerId(event, region, true) === pointerId
          ? safeCall(player, '__core')
          : null
      const position = video.currentTime
      const current =
        video === this.sources.video() &&
        player === this.sources.player() &&
        lifecycle === this.sources.lifecycleKey() &&
        this.environment.isActuallyVisible()
      if (
        !current ||
        video !== this.#controlVideo ||
        player !== this.#seekOwner ||
        revision !== this.#seek.pointerRevision
      )
        return
      this.#seek.drag = {
        pointerId,
        video,
        player,
        lifecycle,
        position,
        seekRevision: this.#seek.revision,
        routeCore,
      }
    })
    const release: EventListener = (event) => {
      const drag = this.#seek.drag
      if (
        !drag ||
        !event.isTrusted ||
        typeof PointerEvent !== 'function' ||
        !(event instanceof PointerEvent) ||
        event.pointerId !== drag.pointerId
      )
        return
      if (this.#seek.drag === drag) {
        this.#pointerGoal(video)
        if (this.#seek.drag !== drag) return
        this.#seek.drag = null
        this.#seek.pointerRevision++
        if (event.type !== 'pointerup' || !drag.routeCore) return
        if (drag.start) return this.#offerSeekRoute(drag)
        if (drag.start === null) return
        // Document capture can precede the site's pointerup handler and native seeking.
        const pointer = this.#seek.pointerRevision,
          user = this.#userRevision,
          playback = this.#playbackRevision
        const window = this.environment.captureSeekStart?.()
        if (!window) return
        // An SDK seek or controls() may already have observed this exact drag target.
        const rate = video.playbackRate,
          goal = video.seeking ? this.#seek.goal : null
        if (
          (drag.seekRevision !== this.#seek.revision &&
            (!goal ||
              drag.seekRevision + 1 !== this.#seek.revision ||
              this.#seek.targetSec !== goal.position)) ||
          pointer !== this.#seek.pointerRevision ||
          user !== this.#userRevision ||
          playback !== this.#playbackRevision
        )
          return
        this.#released = { drag, goal, window, pointer, rate, user }
      }
    }
    this.#inputs.pointerRelease(release)
  }

  #startSeekRoute(
    drag: ProgressDrag,
    position: number,
    window: SeekRouteWindow,
    revision: number,
  ): void {
    if (revision === drag.seekRevision) return
    const video = drag.video
    try {
      const playback = this.#playbackRevision
      const rate = video.playbackRate,
        frames = video.getVideoPlaybackQuality().totalVideoFrames
      if (
        (rate !== 1 && rate !== 2) ||
        !Number.isSafeInteger(frames) ||
        frames < 0 ||
        !video.seeking ||
        video.paused ||
        video.ended ||
        video.error ||
        position === drag.position ||
        !Number.isFinite(position) ||
        playback !== this.#playbackRevision
      )
        return
      drag.start = { window, position, rate, frames, playback, revision }
    } catch {
      // A missing media reading leaves the site's seek untouched.
    }
  }

  #offerSeekRoute(drag: ProgressDrag): void {
    const goal = this.#seek.goal,
      start = drag.start,
      notify = this.environment.onSeekRelease
    if (
      !goal ||
      !start ||
      start.position !== goal.position ||
      start.playback !== this.#playbackRevision ||
      !notify ||
      !drag.routeCore ||
      goal.core !== drag.routeCore ||
      goal.video !== drag.video ||
      !Number.isFinite(drag.position) ||
      goal.position === drag.position ||
      start.revision !== this.#seek.revision ||
      this.#seek.targetSec !== goal.position
    )
      return
    const pointer = this.#seek.pointerRevision,
      video = drag.video
    const owned = () =>
      this.#seek.goal === goal &&
      !this.#seek.drag &&
      this.#seek.pending === null &&
      !this.#seek.internalDepth &&
      pointer === this.#seek.pointerRevision &&
      start.revision === this.#seek.revision &&
      start.playback === this.#playbackRevision &&
      goal.userRevision === this.#userRevision
    try {
      const { rate, frames } = start
      const atTarget = () =>
        video.seeking === true && video.playbackRate === rate && video.currentTime === goal.position
      const samePlayback = () =>
        owned() &&
        this.#goalCurrent(goal) &&
        !this.#reload.owner() &&
        isRecord(goal.core) &&
        isRecord(goal.core.state) &&
        goal.core.state.initialized === true &&
        video.isConnected === true &&
        video.paused === false &&
        video.ended === false &&
        video.error === null &&
        video.playbackRate === rate &&
        Number.isInteger(video.readyState) &&
        video.readyState >= 1 &&
        owned()
      const current = () => {
        if (
          goal.completed ||
          !samePlayback() ||
          video.readyState >= 3 ||
          !Number.isFinite(video.duration) ||
          goal.position < 0 ||
          goal.position >= video.duration ||
          !atTarget() ||
          video.getVideoPlaybackQuality().totalVideoFrames !== frames
        )
          return false
        const ranges = video.buffered,
          count = ranges.length
        if (!Number.isSafeInteger(count) || count < 0 || count > 128) return false
        for (let i = 0; i < count; ++i) {
          const start = ranges.start(i),
            end = ranges.end(i)
          if (
            !Number.isFinite(start) ||
            !Number.isFinite(end) ||
            start < 0 ||
            end <= start ||
            (start <= goal.position + 0.05 && end >= goal.position - 0.05)
          )
            return false
        }
        return (
          ranges.length === count &&
          owned() &&
          this.#goalCurrent(goal) &&
          atTarget() &&
          !goal.completed &&
          owned()
        )
      }
      notify({
        window: start.window,
        rate,
        current,
        owned: () => samePlayback() && (video.seeking ? atTarget() : !!goal.baseline) && owned(),
      })
    } catch {
      // Keep the ordinary route when the target or frame count is unavailable.
    }
  }

  #bindControlLoss(): void {
    const controlLoss = (): void => {
      this.#released = null
      this.environment.onSeekRelease?.(null)
      this.#seek.drag = null
      this.#seek.pointerRevision++
      this.#clearKeyboardSeek()
      this.#clearKeyboardPlayback()
      this.#reload.clear()
      this.#seek.goal = null
    }
    this.#inputs.trusted(window, 'blur', (event) => {
      if (event.target === window) controlLoss()
    })
    this.#inputs.own(this.environment.subscribeControlLoss(controlLoss))
  }

  #bindKeyboardControls(
    video: HTMLVideoElement,
    player: UnknownRecord | null,
    inRegion: (event: Event) => boolean,
  ): void {
    const observeKeyboard: EventListener = (event) => {
      const revision = ++this.#keyboardRevision
      this.#clearKeyboardSeek()
      this.#clearKeyboardPlayback()
      if (!isControlKeyboard(event) || !this.environment.isActuallyVisible()) return
      if (
        event.composedPath().some(isEditableTarget) ||
        (event.target && isEditableTarget(event.target))
      )
        return
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End', 'j', 'J', 'l', 'L'].includes(event.key)) {
        this.#beginKeyboardSeek(event, video, player, revision)
      } else if (
        event.type === 'keydown' &&
        ['ArrowUp', 'ArrowDown', ' ', 'k', 'K'].includes(event.key)
      ) {
        const inside = inRegion(event)
        if (revision !== this.#keyboardRevision) return
        if (inside) this.#advanceUser(video.paused && [' ', 'k', 'K'].includes(event.key))
        else this.#beginKeyboardPlayback(event, video, player, revision)
      }
    }
    this.#inputs.keyboard(observeKeyboard)
  }

  #scheduleSeekKick(video: HTMLVideoElement): void {
    const lifecycle = this.sources.lifecycleKey()
    this.environment.onSeeking?.((permit) => {
      const event = new Event('seeking'),
        dispatch = video.dispatchEvent
      if (
        !video.isConnected ||
        !video.seeking ||
        video !== this.sources.video() ||
        lifecycle !== this.sources.lifecycleKey() ||
        video !== this.#controlVideo ||
        !permit()
      )
        return
      this.#wakeEvent = event
      try {
        Reflect.apply(dispatch, video, [event])
      } finally {
        this.#wakeEvent = null
      }
    })
  }

  #bindMediaControls(video: HTMLVideoElement): void {
    if (this.environment.onSeekEnd) this.#inputs.own(this.environment.onSeekEnd)
    this.#inputs.listen(video, 'seeking', (event) => {
      if (event === this.#wakeEvent) return
      if (event.isTrusted) this.#scheduleSeekKick(video)
      const released = this.#released
      this.#invalidatePlayback()
      const drag = this.#seek.drag
      if (drag) drag.start = null
      const start =
        event.isTrusted && (drag?.routeCore || released)
          ? this.environment.captureSeekStart?.()
          : null
      const position = Number.isFinite(video.currentTime) ? video.currentTime : null
      if (
        !this.#seek.internalDepth &&
        position !== this.#seek.pending &&
        !this.#restores.pendingSeek(position)
      )
        this.#seek.revision++
      this.#seek.targetSec = position
      const revision = this.#seek.revision
      this.#confirmKeyboardSeek()
      this.#pointerGoal(video)
      const goal = this.#seek.goal
      if (
        !this.#seek.internalDepth &&
        !this.#restores.pendingSeek(position) &&
        goal &&
        position !== goal.position &&
        position !== goal.initialization?.position
      )
        this.#seek.goal = null
      if (
        !start ||
        position === null ||
        this.#seek.internalDepth ||
        this.#seek.pending !== null ||
        this.#reload.owner() ||
        this.#restores.pendingSeek(position)
      )
        return
      if (drag?.routeCore && this.#seek.drag === drag) {
        this.#startSeekRoute(drag, position, start, revision)
      } else if (
        released &&
        !this.#seek.drag &&
        released.rate === video.playbackRate &&
        start.at >= released.window.at &&
        start.at - released.window.at < 100 &&
        released.drag.video === video &&
        released.drag.player === this.sources.player() &&
        released.drag.lifecycle === this.sources.lifecycleKey() &&
        released.drag.routeCore === safeCall(released.drag.player, '__core') &&
        released.drag.position !== position
      ) {
        if (!released.window.route()) return
        this.#startSeekRoute(released.drag, position, start, revision)
        if (
          !released.drag.start ||
          revision !== this.#seek.revision ||
          released.pointer !== this.#seek.pointerRevision ||
          released.user !== this.#userRevision ||
          (released.goal &&
            (released.goal !== this.#seek.goal || released.goal.position !== position))
        )
          return
        if (!released.goal) this.#setGoal(video, position)
        this.#offerSeekRoute(released.drag)
      }
    })
    this.#inputs.listen(video, 'seeked', (event) => {
      this.#released = null
      // A verified route may still be saving a completed delivery after landing.
      if (event.isTrusted && !video.seeking) this.environment.onSeekEnd?.()
      else this.environment.onSeekRelease?.(null)
      this.#seek.pending = null
      this.#sampleGoal(video, video.currentTime)
      this.#restores.noteLanding()
    })
  }

  #bindSdkControls(player: UnknownRecord | null): void {
    const original = player?.seek,
      observer = this
    const reload = player?.reload
    if (player && typeof reload === 'function') {
      const wrapped = function (this: unknown, ...args: unknown[]): unknown {
        if (!observer.#reload.inCall) {
          observer.#seek.revision++
          observer.#reload.clear()
          observer.#seek.goal = null
        }
        return Reflect.apply(reload, this, args)
      }
      try {
        this.#inputs.own(observeMethod(player, 'reload', reload, wrapped))
      } catch {
        /* core identity still revokes unmarked replacements */
      }
    }
    if (player && typeof original === 'function') {
      const wrapped = function (this: unknown, ...args: unknown[]): unknown {
        if (!observer.#seek.internalDepth) {
          observer.#seek.revision++
          observer.#seek.pending = null
          observer.#seek.targetSec =
            typeof args[0] === 'number' && Number.isFinite(args[0]) ? Math.max(0, args[0]) : null
          if (!observer.#initializationSeek(observer.#seek.targetSec ?? NaN))
            observer.#seek.goal = null
        }
        try {
          return Reflect.apply(original, this, args)
        } finally {
          observer.#confirmKeyboardSeek()
          const video = observer.sources.video()
          if (video) observer.#pointerGoal(video)
        }
      }
      try {
        this.#inputs.own(observeMethod(player, 'seek', original, wrapped))
      } catch {
        /* observation through media events remains available */
      }
    }
  }

  #beginKeyboardSeek(
    event: KeyboardEvent,
    video: HTMLVideoElement,
    player: UnknownRecord | null,
    revision: number,
  ): void {
    const position = video.currentTime,
      core = safeCall(player, '__core'),
      lifecycle = this.sources.lifecycleKey()
    if (
      !Number.isFinite(position) ||
      revision !== this.#keyboardRevision ||
      video !== this.#controlVideo ||
      player !== this.#seekOwner
    )
      return
    const candidate: KeyboardSeek = {
      event,
      video,
      player,
      lifecycle: this.sources.lifecycleKey(),
      position,
      core,
      revision,
      stop: () => undefined,
    }
    if (lifecycle !== candidate.lifecycle || revision !== this.#keyboardRevision) return
    this.#seek.keyboard = candidate
    // A late bubble observer covers direct currentTime writes without wrapping media accessors.
    const type = event.type
    const finish = (observed: Event): void => {
      if (observed === event && this.#seek.keyboard === candidate) this.#confirmKeyboardSeek()
    }
    window.addEventListener(type, finish)
    const cancel = this.environment.scheduler.timeout(() => {
      if (this.#seek.keyboard === candidate) this.#clearKeyboardSeek()
    }, 0)
    candidate.stop = () => {
      cancel()
      window.removeEventListener(type, finish)
    }
  }

  #confirmKeyboardSeek(): void {
    const candidate = this.#seek.keyboard
    if (!candidate) return
    try {
      // A timer only releases references. Dispatch ownership, not elapsed time, grants attribution.
      if (
        candidate.event.eventPhase === Event.NONE ||
        candidate.revision !== this.#keyboardRevision ||
        candidate.video !== this.#controlVideo ||
        candidate.player !== this.#seekOwner ||
        candidate.video !== this.sources.video() ||
        candidate.player !== this.sources.player() ||
        candidate.lifecycle !== this.sources.lifecycleKey() ||
        !this.environment.isActuallyVisible()
      ) {
        if (this.#seek.keyboard === candidate) this.#clearKeyboardSeek()
        return
      }
      const position = candidate.video.currentTime,
        seeking = candidate.video.seeking,
        readyState = candidate.video.readyState
      const core = safeCall(candidate.player, '__core')
      // HAVE_NOTHING stores a finite seek target without emitting seeking.
      // Only the same trusted dispatch and unchanged core can attribute that
      // target; playback increments and SDK reload resets are not user seeks.
      const actualSeek =
        seeking || (readyState === 0 && core === candidate.core && !this.#reload.inCall)
      if (this.#seek.keyboard !== candidate || candidate.revision !== this.#keyboardRevision) return
      if (
        candidate.event.eventPhase === Event.NONE ||
        candidate.video !== this.#controlVideo ||
        candidate.player !== this.#seekOwner ||
        candidate.video !== this.sources.video() ||
        candidate.player !== this.sources.player() ||
        candidate.lifecycle !== this.sources.lifecycleKey() ||
        !this.environment.isActuallyVisible()
      ) {
        if (this.#seek.keyboard === candidate) this.#clearKeyboardSeek()
        return
      }
      if (
        this.#seek.keyboard !== candidate ||
        candidate.revision !== this.#keyboardRevision ||
        this.#seek.internalDepth ||
        !actualSeek ||
        !Number.isFinite(position) ||
        position === candidate.position ||
        position === this.#seek.pending
      )
        return
      if (this.#seek.targetSec !== position) this.#seek.revision++
      this.#seek.targetSec = position
      if (!this.#advanceUser()) return
      this.#setGoal(candidate.video, position)
      this.#clearKeyboardSeek()
    } catch {
      if (this.#seek.keyboard === candidate) this.#clearKeyboardSeek()
    }
  }

  #clearKeyboardSeek(): void {
    const candidate = this.#seek.keyboard
    this.#seek.keyboard = null
    candidate?.stop()
  }

  #beginKeyboardPlayback(
    event: KeyboardEvent,
    video: HTMLVideoElement,
    player: UnknownRecord | null,
    revision: number,
  ): void {
    const candidate: KeyboardPlayback = {
      event,
      video,
      player,
      core: safeCall(player, '__core'),
      lifecycle: this.sources.lifecycleKey(),
      paused: video.paused,
      rate: video.playbackRate,
      kind: [' ', 'k', 'K'].includes(event.key) ? 'pause' : 'rate',
      revision,
      stop: () => undefined,
    }
    if (
      revision !== this.#keyboardRevision ||
      video !== this.#controlVideo ||
      player !== this.#seekOwner
    )
      return
    this.#keyboardPlayback = candidate
    const finish = (observed: Event): void => {
      if (observed === event && this.#keyboardPlayback === candidate)
        this.#confirmKeyboardPlayback()
    }
    window.addEventListener(event.type, finish)
    const cancel = this.environment.scheduler.timeout(() => {
      if (this.#keyboardPlayback === candidate) this.#clearKeyboardPlayback()
    }, 0)
    candidate.stop = () => {
      cancel()
      window.removeEventListener(event.type, finish)
    }
  }

  #confirmKeyboardPlayback(): void {
    const candidate = this.#keyboardPlayback
    if (!candidate) return
    try {
      const eligible =
        candidate.event.eventPhase !== Event.NONE &&
        candidate.revision === this.#keyboardRevision &&
        candidate.video === this.#controlVideo &&
        candidate.player === this.#seekOwner &&
        candidate.video === this.sources.video() &&
        candidate.player === this.sources.player() &&
        candidate.core === safeCall(candidate.player, '__core') &&
        candidate.lifecycle === this.sources.lifecycleKey() &&
        this.environment.isActuallyVisible()
      const changed =
        candidate.kind === 'pause'
          ? candidate.video.paused !== candidate.paused
          : Number.isFinite(candidate.video.playbackRate) &&
            candidate.video.playbackRate !== candidate.rate
      if (this.#keyboardPlayback !== candidate || candidate.revision !== this.#keyboardRevision)
        return
      if (!eligible) {
        this.#clearKeyboardPlayback()
        return
      }
      if (changed) {
        this.#advanceUser(candidate.kind === 'pause' && candidate.paused)
        this.#clearKeyboardPlayback()
      }
    } catch {
      if (this.#keyboardPlayback === candidate) this.#clearKeyboardPlayback()
    }
  }

  #clearKeyboardPlayback(): void {
    const candidate = this.#keyboardPlayback
    this.#keyboardPlayback = null
    candidate?.stop()
  }

  #advanceUser(keepGoal = false): boolean {
    const goal = this.#seek.goal,
      revision = this.#userRevision
    const valid = keepGoal && !!goal && !goal.completed && this.#goalCurrent(goal)
    if (revision !== this.#userRevision) return false
    this.#userRevision++
    this.#invalidatePlayback()
    this.#reload.clear()
    if (valid && this.#seek.goal === goal) goal.userRevision = this.#userRevision
    else this.#seek.goal = null
    return true
  }

  ownedReload(revision: number): boolean {
    this.#confirmKeyboardPlayback()
    return this.#reload.ownedReload(revision)
  }

  #validateDrag(): void {
    const drag = this.#seek.drag
    if (!drag) return
    if (
      drag.video !== this.#controlVideo ||
      drag.player !== this.#seekOwner ||
      !this.environment.isActuallyVisible() ||
      drag.video.isConnected === false ||
      drag.video !== this.sources.video() ||
      drag.player !== this.sources.player() ||
      drag.lifecycle !== this.sources.lifecycleKey()
    ) {
      if (this.#seek.drag === drag) {
        this.#seek.drag = null
        this.#seek.pointerRevision++
      }
    }
  }

  #clearControls(): void {
    this.#restores.reset()
    this.#seek.goal = null
    this.#controlRevision++
    this.#seek.nativePosition = null
    this.#clearKeyboardSeek()
    this.#clearKeyboardPlayback()
    this.#keyboardRevision++
    this.#reload.clear()
    this.#inputs.clear()
    this.#controlVideo = null
    this.#seekOwner = null
    this.#seek.drag = null
    this.#seek.pointerRevision++
    this.#seek.pending = null
  }

  observePlayIntent(listener: () => void): () => void {
    const target = this.sources.player(),
      original = target?.play
    let stopped = false
    const stops: (() => void)[] = []
    if (target && typeof original === 'function') {
      const wrapped = function (this: unknown, ...args: unknown[]): unknown {
        let active = false
        try {
          active = unsafeWindow.navigator.userActivation?.isActive === true
        } catch {
          /* unsupported */
        }
        if (!stopped && active) listener()
        return Reflect.apply(original, this, args)
      }
      try {
        stops.push(observeMethod(target, 'play', original, wrapped))
      } catch {
        /* UI observation remains available */
      }
    }
    // An uninitialized website core can ignore its own play button without
    // calling the public SDK method. The trusted control still expresses play
    // intent; the controller retains all pause, route, quota and deadline checks.
    try {
      const video = this.sources.video(),
        lifecycle = this.sources.lifecycleKey()
      const region =
        video?.closest('.bpx-player-container, .bilibili-player') ?? video?.parentElement
      const controlRevision = this.#controlRevision
      if (video && target && region) {
        const ownerDocument = document
        const click = (event: Event): void => {
          if (stopped || !event.isTrusted || !(event.target instanceof Element)) return
          const userRevision = this.#userRevision
          const button = event.target.closest('.bpx-player-ctrl-play')
          if (
            !button ||
            !region.contains(button) ||
            !this.environment.isActuallyVisible() ||
            video !== this.sources.video() ||
            target !== this.sources.player() ||
            lifecycle !== this.sources.lifecycleKey() ||
            !video.paused ||
            video.ended ||
            video.error
          )
            return
          // DOM/SDK reads may reenter cleanup or replace the observed owner.
          if (
            stopped ||
            controlRevision !== this.#controlRevision ||
            userRevision !== this.#userRevision ||
            video !== this.sources.video() ||
            target !== this.sources.player() ||
            lifecycle !== this.sources.lifecycleKey() ||
            !this.environment.isActuallyVisible() ||
            lifecycle !== this.sources.lifecycleKey() ||
            stopped ||
            controlRevision !== this.#controlRevision ||
            userRevision !== this.#userRevision
          )
            return
          listener()
        }
        ownerDocument.addEventListener('click', click, { capture: true })
        stops.push(() => ownerDocument.removeEventListener('click', click, { capture: true }))
      }
    } catch {
      /* A missing DOM does not remove the existing SDK observer. */
    }
    return () => {
      if (!stopped) {
        stopped = true
        for (const stop of stops.reverse()) stop()
      }
    }
  }

  reload(): unknown {
    const prepared = this.prepareReload()
    if (!prepared) throw new Error('player.reload unavailable')
    return prepared.dispatch(() => true)
  }

  prepareReload(): { valid(): boolean; dispatch(commit: () => boolean): unknown } | null {
    return this.#reload.prepareReload()
  }

  #nativeWriteGuard(canCommit: () => boolean): () => boolean {
    const revision = this.#controlRevision,
      user = this.#userRevision,
      seek = this.#seek.revision,
      reload = this.#reload.revision,
      video = this.sources.video(),
      player = this.sources.player(),
      lifecycle = this.sources.lifecycleKey(),
      core = safeCall(player, '__core')
    const revisionsMatch = () =>
      revision === this.#controlRevision &&
      user === this.#userRevision &&
      seek === this.#seek.revision &&
      reload === this.#reload.revision
    return () => {
      try {
        if (!canCommit() || !revisionsMatch()) return false
        const same =
          video === this.sources.video() &&
          player === this.sources.player() &&
          lifecycle === this.sources.lifecycleKey() &&
          core === safeCall(player, '__core') &&
          this.environment.isActuallyVisible()
        return same && canCommit() && revisionsMatch()
      } catch {
        return false
      }
    }
  }

  seek(value: number, canCommit: () => boolean = () => true): void {
    this.#seekCommand(value, canCommit)
  }

  #seekCommand(value: number, canCommit: () => boolean): RestoreCommandResult {
    this.#invalidatePlayback()
    this.#clearKeyboardSeek()
    this.#clearKeyboardPlayback()
    const nativeCurrent = this.#nativeWriteGuard(canCommit)
    if (this.#seek.goal?.position === value) {
      this.#seek.goal.baseline = null
      this.#seek.goal.progress = 0
    }
    this.#seek.internalDepth++
    this.#seek.pending = value
    try {
      const player = this.sources.player(),
        method = player?.seek
      const dispatched = this.#sdkCommand(player, method, value, nativeCurrent)
      if (dispatched) return dispatched
      const video = this.sources.video()
      if (video && nativeCurrent()) {
        video.currentTime = value
        return { channel: 'native', result: undefined }
      }
      return { channel: 'none', result: undefined }
    } finally {
      this.#seek.internalDepth--
    }
  }

  setRate(value: number, canCommit: () => boolean = () => true): void {
    this.#rateCommand(value, canCommit)
  }

  #rateCommand(
    value: number,
    canCommit: () => boolean,
    fallbackOnThrow = true,
  ): RestoreCommandResult {
    this.#invalidatePlayback()
    this.#clearKeyboardPlayback()
    const nativeCurrent = this.#nativeWriteGuard(canCommit)
    const player = this.sources.player(),
      method = player?.setPlaybackRate
    try {
      const dispatched = this.#sdkCommand(player, method, value, nativeCurrent)
      if (dispatched) return dispatched
    } catch (error) {
      if (!fallbackOnThrow) throw error
    }
    const video = this.sources.video()
    if (video && nativeCurrent()) {
      video.playbackRate = value
      return { channel: 'native', result: undefined }
    }
    return { channel: 'none', result: undefined }
  }

  #sdkCommand(
    player: UnknownRecord | null,
    method: unknown,
    value: number,
    current: () => boolean,
  ): RestoreCommandResult | null {
    if (!player || typeof method !== 'function') return null
    if (!current()) return { channel: 'none', result: undefined }
    return { channel: 'sdk', result: Reflect.apply(method, player, [value]) }
  }

  performRestore(command: RestoreCommand, guard: RestoreGuard): RestoreAttempt {
    return this.#restores.performRestore(command, guard)
  }

  readRestore(attempt: RestoreAttempt, mode?: RestoreReadMode): RestoreReadback {
    return this.#restores.readRestore(attempt, mode)
  }

  correctRestore(attempt: RestoreAttempt): void {
    this.#restores.correctRestore(attempt)
  }

  play(canCommit: () => boolean = () => true): unknown {
    this.#invalidatePlayback()
    this.#clearKeyboardPlayback()
    const current = this.#nativeWriteGuard(canCommit)
    const player = this.sources.player(),
      method = player?.play
    if (!player || typeof method !== 'function') throw new Error('player.play unavailable')
    if (!current()) return undefined
    return Reflect.apply(method, player, [])
  }

  reset(): void {
    this.#invalidatePlayback()
    this.#clearControls()
    this.#reload.resetCoreObservation()
    this.#seek.revision++
    this.#userRevision++
    this.#seek.targetSec = null
  }
}
