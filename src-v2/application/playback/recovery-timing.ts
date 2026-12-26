import type { VideoSnapshot } from './player-contracts.ts'

export function isDeadVideoCore(video: VideoSnapshot): boolean {
  return (
    video.readyState === 0 &&
    video.width === 0 &&
    video.height === 0 &&
    video.coreInitialized === false &&
    video.manifestHasVideo
  )
}

export function stallFallbackDelay(longSeek: boolean | undefined): number {
  return longSeek === false ? 6000 : 15_000
}

export function stallReloadDelay(longSeek: boolean): number {
  return longSeek ? 30_000 : 12_000
}
