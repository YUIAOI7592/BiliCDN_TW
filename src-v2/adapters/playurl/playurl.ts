import {
  type PlayurlItem,
  type PlayurlControllerPort,
} from '../../application/playurl/playurl-contracts.ts'
import { type MediaKind } from '../../domain/model.ts'
import { declaredFrameRate } from '../../domain/frame-rate.ts'
import {
  type PlayurlFormat,
  type PlayurlRejection,
  type PlayurlTransformResult,
  type PlayurlRequestContext,
} from '../../domain/playurl-model.ts'
import { parseMediaUrl } from '../../domain/url-policy.ts'
import { PROVISIONAL_SOURCE_SCAN, TRUSTED_SOURCE_SCAN } from '../../domain/source-admission.ts'
interface PlayurlIngestionPort extends Pick<
  PlayurlControllerPort,
  | 'lifecycleKey'
  | 'catalogOnly'
  | 'ingest'
  | 'active'
  | 'acceptResponse'
  | 'claimNavigation'
  | 'retirePlayerManifest'
> {}

type UnknownRecord = Record<string, unknown>
const isRecord = (value: unknown): value is UnknownRecord =>
  !!value && typeof value === 'object' && !Array.isArray(value)
const finite = (value: unknown): number => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0
}
const text = (value: unknown): string => (typeof value === 'string' ? value : '')

const baseUrl = (item: UnknownRecord): string => text(item.baseUrl || item.base_url)
const backupUrls = (value: unknown, limit: number): string[] =>
  Array.isArray(value) ? value.slice(0, limit - 1).map(text) : []

// Validate both progressive aliases, keeping the camel-case preference used by DASH.
function segmentBackups(item: UnknownRecord): readonly unknown[] | null {
  let backups: readonly unknown[] = []
  for (const key of ['backup_url', 'backupUrl']) {
    if (!(key in item)) continue
    const value = item[key]
    if (!Array.isArray(value)) return null
    backups = value
  }
  return backups
}
const codecName = (item: UnknownRecord): string => {
  const codec = text(item.codecs || item.codec).toLowerCase()
  const id = finite(item.codecid || item.codec_id || item.codecId)
  if (codec.includes('av01') || id === 13) return 'av1'
  if (codec.includes('hev1') || codec.includes('hvc1') || id === 12) return 'hevc'
  if (codec.includes('avc1') || id === 7) return 'avc'
  return 'other'
}

const rewriteItem = (item: UnknownRecord, primary: string, backups: readonly string[]): void => {
  if ('url' in item) item.url = primary
  if ('baseUrl' in item) item.baseUrl = primary
  if ('base_url' in item || (!('baseUrl' in item) && !('url' in item))) item.base_url = primary
  if ('backupUrl' in item) item.backupUrl = [...backups]
  if ('backup_url' in item || !('backupUrl' in item)) item.backup_url = [...backups]
}

export class PlayurlAdapter {
  constructor(private readonly controller: PlayurlIngestionPort) {}
  retirePlayerManifest(): void {
    this.controller.retirePlayerManifest?.()
  }
  lifecycleKey(): string {
    return this.controller.lifecycleKey()
  }
  claimNavigation(previous: string, next: string, now: number): boolean {
    return this.controller.claimNavigation?.(previous, next, now) ?? false
  }
  transform(
    payload: unknown,
    source: 'trusted-api' | 'player-mpd' | 'page-hint' = 'trusted-api',
    responseKey?: string,
    context?: PlayurlRequestContext,
  ): PlayurlTransformResult {
    const lifecycle = this.controller.lifecycleKey()
    const formats: PlayurlFormat[] = [],
      video: PlayurlItem[] = [],
      audio: PlayurlItem[] = []
    let upstreamCode: number | null = null,
      segmentCount = 0,
      failure: PlayurlRejection | null = null
    const result = (reason: PlayurlRejection | null): PlayurlTransformResult =>
      Object.freeze({
        accepted: reason === null,
        formats: Object.freeze([...formats]),
        videoCount: video.length,
        audioCount: audio.length,
        segmentCount,
        upstreamCode,
        reason,
      })
    let root: UnknownRecord | null
    try {
      root = isRecord(payload) ? payload : null
      const code = root?.code
      if (
        typeof code === 'number' &&
        Number.isInteger(code) &&
        code >= -2147483648 &&
        code <= 2147483647
      )
        upstreamCode = code
    } catch {
      return result('malformed-payload')
    }
    if (!this.controller.active()) return result('inactive')
    const visited = new Set<object>()
    const rootBranches: UnknownRecord = {}
    let primaryBranch = 'root'
    const addFormat = (format: PlayurlFormat): void => {
      if (!formats.includes(format)) formats.push(format)
    }
    const normalize = (
      item: UnknownRecord,
      index: number,
      branch: string,
      segment?: { primary: string; format: 'mp4' | 'flv'; backups: readonly unknown[] },
    ): PlayurlItem => {
      const primary = segment ? segment.primary : baseUrl(item)
      const frameRate = declaredFrameRate(item.frame_rate ?? item.frameRate)
      const id = segment ? finite(item.quality) : String(item.id ?? index)
      const codec = segment ? segment.format : codecName(item)
      const height = finite(item.height)
      return {
        token: item,
        key: segment
          ? `${branch}:${codec}:${id}:${index}`
          : `${branch ? branch + ':' : ''}${id}:${codec}:${height}`,
        height,
        codec,
        bandwidth: finite(item.bandwidth),
        ...(frameRate !== undefined ? { frameRate } : {}),
        primary,
        urls: [
          primary,
          ...backupUrls(
            segment ? segment.backups : item.backupUrl || item.backup_url,
            source === 'trusted-api' ? TRUSTED_SOURCE_SCAN : PROVISIONAL_SOURCE_SCAN,
          ),
        ],
        ...(segment ? { progressive: true } : {}),
      }
    }
    const inventory: {
      readonly items: readonly unknown[]
      readonly count: number
      readonly kind: MediaKind
      readonly branch: string
      readonly progressive: boolean
      readonly container: UnknownRecord
    }[] = []
    let videoLength = 0,
      audioLength = 0
    const queue = (
      value: unknown,
      kind: MediaKind,
      branch: string,
      container: UnknownRecord,
      progressive = false,
    ): void => {
      if ((value === undefined || value === null) && !progressive) return
      if (!Array.isArray(value)) {
        failure = 'malformed-payload'
        return
      }
      const count = value.length
      if (!Number.isSafeInteger(count) || count < 0 || (progressive && !count)) {
        failure = 'malformed-payload'
        return
      }
      if (kind === 'video') videoLength += count
      else audioLength += count
      if (videoLength > 128 || audioLength > 64) {
        failure = 'malformed-payload'
        return
      }
      inventory.push({ items: value, count, kind, branch, progressive, container })
    }
    const collect = (data: UnknownRecord, branch: string, depth: number): void => {
      if (visited.has(data)) return
      visited.add(data)
      if ('dash' in data) {
        const dash = data.dash
        if (!isRecord(dash)) failure = 'malformed-payload'
        else {
          const dashBranch =
            branch === primaryBranch || branch === `${primaryBranch}.video_info`
              ? ''
              : `${branch}.dash`
          addFormat('dash')

          queue(dash.video, 'video', dashBranch, data)
          queue(dash.audio, 'audio', dashBranch, data)
          // Every recognized audio alias is planned before any payload field is changed.
          for (const key of ['dolby', 'flac'] as const) {
            const variant = dash[key],
              nested = isRecord(variant) ? variant.audio : null
            queue(isRecord(nested) ? [nested] : nested, 'audio', `${dashBranch}.${key}`, data)
          }
        }
      }
      if ('durl' in data) {
        queue(data.durl, 'video', `${branch}.durl`, data, true)
      }
      if (depth < 2)
        for (const key of ['data', 'result', 'video_info']) {
          const child =
            depth === 0 && Object.hasOwn(rootBranches, key) ? rootBranches[key] : data[key]
          if (isRecord(child)) collect(child, `${branch}.${key}`, depth + 1)
        }
    }
    try {
      if (!root || ('code' in root && upstreamCode === null)) return result('malformed-payload')
      if (upstreamCode !== null && upstreamCode !== 0) return result('upstream-error')
      // Keep the original branch detection order without re-reading either root accessor.
      for (const key of ['data', 'result']) {
        rootBranches[key] = root[key]
        if (isRecord(rootBranches[key])) {
          primaryBranch = `root.${key}`
          break
        }
      }
      collect(root, 'root', 0)
    } catch {
      return result('malformed-payload')
    }
    if (failure) return result(failure)
    // Check every bounded container's length before touching any representation fields.
    for (const group of inventory) {
      const output = group.kind === 'video' ? video : audio
      let declared: string | undefined, quality: number | undefined
      for (let index = 0; index < group.count; index++) {
        let entry: PlayurlItem
        try {
          const item = group.items[index]
          if (!isRecord(item)) {
            failure = 'malformed-payload'
            continue
          }
          if (!group.progressive) {
            output.push(normalize(item, index, group.branch))
            continue
          }
          const primary = text(item.url)
          const backups = primary ? segmentBackups(item) : null
          if (!backups) {
            failure = 'malformed-payload'
            continue
          }
          declared ??= text(group.container.format).toLowerCase()
          const extension = parseMediaUrl(primary)
            ?.url.pathname.match(/\.(mp4|flv)$/i)?.[1]
            ?.toLowerCase()
          const format =
            extension === 'mp4' || extension === 'flv'
              ? extension
              : declared.startsWith('mp4')
                ? 'mp4'
                : declared.startsWith('flv')
                  ? 'flv'
                  : null
          if (!format || (declared && !declared.startsWith('mp4') && !declared.startsWith('flv'))) {
            failure = 'unsupported-format'
            continue
          }
          addFormat(format)
          segmentCount++
          quality ??= finite(group.container.quality)
          entry = normalize(item, index, `${group.branch}:${quality}`, { primary, format, backups })
        } catch {
          return result('malformed-payload')
        }
        output.push(entry)
        if (
          this.controller.catalogOnly() &&
          !entry.urls.some((url) => parseMediaUrl(url)?.replaceable)
        )
          failure = 'unreplaceable-source'
      }
    }
    if (failure) return result(failure)
    if (!video.length && !audio.length) return result('unsupported-format')
    if (this.controller.lifecycleKey() !== lifecycle) return result('inactive')
    const outputs = this.controller.ingest(
      { token: root, video, audio },
      source,
      responseKey,
      context,
    )
    if (!outputs) return result(this.controller.active() ? 'no-legal-route' : 'inactive')
    if (this.controller.catalogOnly() && outputs.some((output) => !output.primary)) {
      // DASH page hints retain their existing cleared-field safety contract.
      // Progressive and mixed responses require an intact, atomic rejection.
      if (!segmentCount)
        for (const output of outputs)
          if (isRecord(output.token)) rewriteItem(output.token, output.primary, output.backups)
      return result('no-legal-route')
    }
    if (
      segmentCount &&
      outputs.some(
        (output) =>
          !output.primary && video.some((item) => item.progressive && item.token === output.token),
      )
    )
      return result('no-legal-route')
    // Atomic writeback keeps all required segments and aliases intact on rejection.
    for (const output of outputs)
      if (isRecord(output.token)) rewriteItem(output.token, output.primary, output.backups)
    if (source === 'trusted-api') this.controller.acceptResponse(context)
    return result(null)
  }
}
