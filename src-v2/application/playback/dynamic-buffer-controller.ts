import { bufferTarget, type BufferSupply } from '../../domain/dynamic-buffer.ts'
import { type RoutePlaybackFacts } from '../../domain/playback-demand.ts'
import { comparePlaybackControls, stableProgress } from '../../domain/playback-progress.ts'
import { type BufferPlayerPort, type DynamicBufferPort } from './dynamic-buffer-contracts.ts'
import { type MonitorSnapshot } from './monitor-contracts.ts'

export class DynamicBufferController implements DynamicBufferPort {
  #revision = 0

  constructor(
    private readonly player: BufferPlayerPort,
    private readonly supply: (facts: RoutePlaybackFacts) => BufferSupply | null,
  ) {}

  reset(): void {
    this.#revision++
    this.player.resetBuffer()
  }

  tick(snapshot: MonitorSnapshot): void {
    const { video, routingPlayback: facts } = snapshot
    if (
      !facts ||
      snapshot.stall ||
      snapshot.recoveryActive ||
      snapshot.watchdog !== 'healthy' ||
      snapshot.progressObservation !== 'progress' ||
      !stableProgress(snapshot.stableProgressTicks, snapshot.stableProgressMs, 10) ||
      !video.available ||
      video.paused ||
      video.seeking ||
      video.ended ||
      video.mediaError ||
      video.bufferedToEnd ||
      video.coreInitialized === false ||
      video.playbackRate !== facts.playbackRate ||
      video.bufferAheadSec !== facts.bufferAheadSec ||
      !Number.isFinite(video.currentTime) ||
      video.currentTime < 0 ||
      video.duration === null
    )
      return this.reset()

    const revision = ++this.#revision
    try {
      const supply = this.supply(facts)
      const target =
        supply &&
        bufferTarget(
          supply,
          video.playbackRate,
          video.bufferAheadSec,
          video.duration - video.currentTime,
        )
      if (!target) return this.reset()
      const owner = this.player.controls()
      const current = () => {
        const control = this.player.controls()
        return (
          control.coreId > 0 &&
          control.mediaId > 0 &&
          !control.dragging &&
          !control.pendingSeekGoal &&
          comparePlaybackControls(control, owner) === 'same' &&
          this.player.playbackRevision() === facts.playbackRevision &&
          supply.current() &&
          revision === this.#revision
        )
      }
      if (!current()) return this.reset()
      this.player.adjustBuffer(target, video.playbackRate, current)
    } catch {
      this.reset()
    }
  }
}
