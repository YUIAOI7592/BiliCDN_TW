import { type VideoSnapshot } from '../../application/playback/player-contracts.ts'
import { declaredFrameRate } from '../../domain/frame-rate.ts'
import { PROVISIONAL_SOURCE_SCAN } from '../../domain/source-admission.ts'
import { isRecord, safeCall, safeNumber, type UnknownRecord } from './player-sdk.ts'
// Video selection retains the prior connected cache while no visible replacement exists.
export class PlayerMediaReader {
  #cachedVideo: HTMLVideoElement | null = null

  video(): HTMLVideoElement | null {
    if (this.#cachedVideo?.isConnected && this.#area(this.#cachedVideo) > 0)
      return this.#cachedVideo
    const videos = [...document.querySelectorAll('video')]
    const connected = videos.filter((video) => video.isConnected)
    const best = connected.sort((a, b) => this.#area(b) - this.#area(a))[0] ?? null
    if (best && this.#area(best) > 0) this.#cachedVideo = best
    else if (!this.#cachedVideo?.isConnected) this.#cachedVideo = best
    return this.#cachedVideo
  }

  #area(video: HTMLVideoElement): number {
    return Math.max(0, video.clientWidth) * Math.max(0, video.clientHeight)
  }

  reset(): void {
    this.#cachedVideo = null
  }
}

export function readVideoSnapshot(
  video: HTMLVideoElement | null,
  player: UnknownRecord | null,
): VideoSnapshot {
  const core = safeCall(player, '__core')
  let coreInitialized: boolean | null = null,
    manifestHasVideo = false
  try {
    const value = isRecord(core) && isRecord(core.state) ? core.state.initialized : null
    coreInitialized = typeof value === 'boolean' ? value : null
  } catch {
    /* unknown */
  }
  const mpd = safeCall(core, 'getMpd')
  if (isRecord(mpd)) manifestHasVideo = Array.isArray(mpd.video) && mpd.video.length > 0
  if (!video)
    return {
      available: false,
      paused: true,
      seeking: false,
      ended: false,
      readyState: 0,
      currentTime: 0,
      duration: null,
      width: 0,
      height: 0,
      playbackRate: 1,
      effectiveRate: 2,
      bufferAheadSec: 0,
      playableBufferSec: 0,
      bufferedToEnd: false,
      frames: null,
      mediaError: false,
      coreInitialized,
      manifestHasVideo,
    }
  const currentTime = safeNumber(video.currentTime) ?? 0,
    durationRaw = safeNumber(video.duration)
  const duration = durationRaw !== null && durationRaw > 0 ? durationRaw : null
  let end = currentTime
  try {
    for (let index = 0; index < video.buffered.length; index++) {
      const start = video.buffered.start(index),
        rangeEnd = video.buffered.end(index)
      if (start <= currentTime + 0.05 && rangeEnd >= currentTime - 0.05) {
        end = Math.max(end, rangeEnd)
        break
      }
    }
  } catch {
    /* empty range */
  }
  const rate = safeNumber(video.playbackRate) ?? 0,
    effectiveRate = rate > 0 ? rate : 2
  let frames: number | null = null
  try {
    frames = video.getVideoPlaybackQuality?.().totalVideoFrames ?? null
  } catch {
    /* unavailable */
  }
  return {
    available: true,
    paused: video.paused,
    seeking: video.seeking,
    ended: video.ended,
    readyState: video.readyState,
    currentTime,
    duration,
    width: video.videoWidth,
    height: video.videoHeight,
    playbackRate: rate,
    effectiveRate,
    bufferAheadSec: Math.max(0, end - currentTime),
    playableBufferSec: Math.max(0, end - currentTime) / effectiveRate,
    bufferedToEnd: duration !== null && end >= duration - 0.1,
    frames,
    mediaError: !!video.error,
    coreInitialized,
    manifestHasVideo,
  }
}

export function clonePlayerManifest(
  mpd: UnknownRecord,
): { video: UnknownRecord[]; audio: UnknownRecord[] } | null {
  const cloneList = (value: unknown, limit: number, preservePositions: boolean): UnknownRecord[] =>
    (Array.isArray(value) ? value : []).slice(0, limit).flatMap((item): UnknownRecord[] => {
      if (!isRecord(item)) return []
      const base =
        typeof item.baseUrl === 'string'
          ? item.baseUrl
          : typeof item.base_url === 'string'
            ? item.base_url
            : typeof item.url === 'string'
              ? item.url
              : ''
      const camelBackups = item.backupUrl
      const backups = Array.isArray(camelBackups) ? camelBackups : item.backup_url
      const positions: unknown[] = [base]
      if (Array.isArray(backups)) {
        const count = Math.min(backups.length, PROVISIONAL_SOURCE_SCAN - 1)
        for (let index = 0; index < count; index++) positions.push(backups[index])
      }
      const bounded = positions.map((url) =>
        typeof url === 'string' && url.length <= 16 * 1024 ? url : '',
      )
      if (!bounded.some(Boolean)) return []
      // Keep the raw video slot even if empty. A backup cannot prove a primary.
      const urls = preservePositions ? bounded : bounded.filter(Boolean)
      const frameRate = declaredFrameRate(item.frame_rate ?? item.frameRate)
      return [
        {
          base_url: urls[0],
          backup_url: urls.slice(1),
          id: item.id,
          codecid: item.codecid ?? item.codecId,
          codecs: item.codecs ?? item.codec,
          width: item.width,
          height: item.height,
          bandwidth: item.bandwidth ?? item.bitrate,
          ...(frameRate !== undefined ? { frame_rate: frameRate } : {}),
        },
      ]
    })
  const video = cloneList(mpd.video, 128, true),
    audio = cloneList(mpd.audio, 64, false)
  return video.length || audio.length ? { video, audio } : null
}
