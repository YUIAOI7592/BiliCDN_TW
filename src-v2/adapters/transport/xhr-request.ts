import type { TransportContext } from './transport-context.ts'
import { sameUrl } from './transport-context.ts'
import { measuredPayload } from '../../domain/measurement-time.ts'
import { classifyAudioRange } from '../../domain/audio-range.ts'
import { type ClosedByteRange } from '../../domain/route-completion.ts'
import type { FailureKind } from '../../domain/evidence-model.ts'
import { type PlayurlEndpointKind, type PlayurlRequestContext } from '../../domain/playurl-model.ts'
import { type RequestContext } from '../../domain/transport-model.ts'
import { type GenerationId, type EpochId } from '../../domain/model.ts'
import { type AppliedRouteDecision } from '../../application/routing/route-contracts.ts'
export interface XhrMeta {
  startedTick: number | null
  responseTick: number | null
  measurement: import('../../domain/measurement-time.ts').FrozenMeasurement | null
  method: string
  originalUrl: string
  managedBilibili: boolean
  targetUrl: string
  applied: AppliedRouteDecision | null
  startedAt: number
  responseAt: number
  bytes: number
  settled: boolean
  playurl: boolean
  apiEndpoint: PlayurlEndpointKind | null
  requestContext: PlayurlRequestContext
  transformedText: string | null
  transformedJson: unknown
  policyAtTransform: string | null
  request: RequestContext | null
  generation: GenerationId
  epoch: EpochId
  responseKey: string
  cleanup: () => void
  onTimeout?: (event: Event) => void
  onRangeHeaders?: (event: Event) => void
  async: boolean
  headers: [string, string][]
  username?: string | null
  password?: string | null
  phase: 'opened' | 'waiting' | 'sent' | 'terminal'
  virtualReadyState: number | null
  needsNativeOpen: boolean
}

export interface XhrRequestState {
  waiting(xhr: XMLHttpRequest, meta: XhrMeta): boolean
  finishLocal(xhr: XMLHttpRequest, meta: XhrMeta, type: 'error' | 'abort'): void
  rejectLocal(xhr: XMLHttpRequest, meta: XhrMeta): void
}

// The hook keeps the only metadata index. Each terminal event rechecks its lookup.
export function createXhrRequestState(
  getMetadata: (xhr: XMLHttpRequest) => XhrMeta | undefined,
): XhrRequestState {
  const waiting = (xhr: XMLHttpRequest, meta: XhrMeta): boolean =>
    getMetadata(xhr) === meta && meta.phase === 'waiting'
  const finishLocal = (xhr: XMLHttpRequest, meta: XhrMeta, type: 'error' | 'abort'): void => {
    if (!waiting(xhr, meta)) return
    meta.phase = 'terminal'
    meta.virtualReadyState = 4
    meta.cleanup()
    if (!meta.async) throw new DOMException('BiliCDN blocked request', 'NetworkError')
    // Each callback can reopen or abort this object. The old request then loses event ownership.
    const owns = (): boolean => getMetadata(xhr) === meta && meta.virtualReadyState === 4
    xhr.dispatchEvent(new Event('readystatechange'))
    if (owns()) xhr.dispatchEvent(new ProgressEvent(type))
    if (owns()) xhr.dispatchEvent(new ProgressEvent('loadend'))
  }
  const rejectLocal = (xhr: XMLHttpRequest, meta: XhrMeta): void => {
    if (meta.async) queueMicrotask(() => finishLocal(xhr, meta, 'error'))
    else finishLocal(xhr, meta, 'error')
  }
  return { waiting, finishLocal, rejectLocal }
}

export function resetXhrTransform(meta: XhrMeta, self: TransportContext, strict: boolean): void {
  const policy = `${self.routes.policyRevision()}:${self.settings.get().fixedHost ?? strict}`
  if (meta.policyAtTransform !== policy) {
    meta.transformedText = null
    meta.transformedJson = undefined
    meta.policyAtTransform = policy
  }
}

interface XhrCompletionRetry {
  progress(xhr: XMLHttpRequest, meta: XhrMeta, event: ProgressEvent): void
  tracks(meta: XhrMeta): boolean
  verifiedBytes(xhr: XMLHttpRequest, meta: XhrMeta): number | null
  terminal(
    xhr: XMLHttpRequest,
    meta: XhrMeta,
    type: 'success' | 'failure' | 'abort' | 'timeout',
  ): boolean
}
export interface NativeRangeReaders {
  readonly readyState: NonNullable<PropertyDescriptor['get']>
  readonly status: NonNullable<PropertyDescriptor['get']>
  readonly responseUrl: NonNullable<PropertyDescriptor['get']>
  readonly responseHeader: XMLHttpRequest['getResponseHeader']
}
/** Completion state for one accepted owner; no metadata index or independent authorization. */
export function createXhrCompletion(
  xhr: XMLHttpRequest,
  meta: XhrMeta,
  self: TransportContext,
  retry: XhrCompletionRetry,
  current: () => boolean,
  accepted: () => boolean,
  responseUrlGetter: PropertyDescriptor['get'],
  audioRange: ClosedByteRange | null,
  readers: NativeRangeReaders | null,
) {
  let nativeBytes = 0
  const rangeRequest = meta.request?.audioRangeEligible ? meta.request : null
  type RangeVerdict = ReturnType<typeof classifyAudioRange>
  let rangeAtHeaders: RangeVerdict | null = null
  const readRange = (event: Event, terminal: boolean): RangeVerdict | null => {
    if (
      !audioRange ||
      !rangeRequest ||
      !readers ||
      !event.isTrusted ||
      event.target !== xhr ||
      meta.phase !== 'sent' ||
      meta.settled ||
      !current() ||
      !accepted()
    )
      return null
    try {
      const state = readers.readyState.call(xhr)
      if (terminal ? state !== 4 : state !== 2 && state !== 3) return null
      const status = readers.status.call(xhr)
      if (status !== 200 && status !== 206) return null
      const url: unknown = readers.responseUrl.call(xhr)
      if (typeof url !== 'string' || !sameUrl(url, meta.targetUrl)) return null
      const verdict = classifyAudioRange(
        audioRange,
        status,
        readers.responseHeader.call(xhr, 'Content-Length'),
        status === 206 ? readers.responseHeader.call(xhr, 'Content-Range') : null,
      )
      return current() && !meta.settled ? verdict : null
    } catch {
      return null
    }
  }
  const noteRangeHeaders = (event: Event): void => {
    if (rangeAtHeaders !== null || !audioRange || !rangeRequest) return
    rangeAtHeaders = readRange(event, false)
    if (rangeAtHeaders !== 'oversized') return
    self.routes.noteXhrAudioRange(rangeRequest, audioRange, 'oversized')
    self.noteOversizedAudio(rangeRequest)
  }
  const timeoutTarget =
    meta.async && meta.method === 'GET' && meta.request?.attributionStatus === 'matched'
      ? meta.request.targetHost
      : null
  // A native timeout can clear responseURL after a redirect was visible at headers.
  let timeoutHeadersMatch: boolean | undefined
  const timeoutSourceMatches = (): boolean => {
    try {
      const url: unknown = responseUrlGetter?.call(xhr)
      return url === '' || (typeof url === 'string' && new URL(url).hostname === timeoutTarget)
    } catch {
      return false
    }
  }
  const noteHeaders = (): void => {
    if (!current() || meta.responseTick !== null) return
    const readyState = xhr.readyState
    if (readyState >= 2) {
      meta.responseAt = self.now()
      meta.responseTick = self.tick()
      if (timeoutTarget && readyState < 4 && timeoutHeadersMatch === undefined) {
        // A terminal event reentering the getter cannot use its unfinished read.
        timeoutHeadersMatch = false
        timeoutHeadersMatch = timeoutSourceMatches()
      }
    }
  }
  const progress = (event: ProgressEvent): void => {
    if (!current()) return
    noteHeaders()
    meta.bytes = Math.max(meta.bytes, Number(event.loaded) || 0)
    if (event.isTrusted && Number.isSafeInteger(event.loaded) && event.loaded >= 0)
      nativeBytes = Math.max(nativeBytes, event.loaded)
    retry.progress(xhr, meta, event)
  }
  const settle = (
    outcome: 'success' | 'abort' | 'failure',
    failure?: FailureKind,
    nativeTimeout = false,
    event?: Event,
  ): void => {
    if (meta.settled || !current()) return
    if (audioRange && rangeRequest && readers && event) {
      if (!event.isTrusted) return
      if (event.type === 'load' && readers.readyState.call(xhr) !== 4) return
    }
    const rangeVerdict =
      event && outcome === 'success' ? (rangeAtHeaders ?? readRange(event, true)) : rangeAtHeaders
    if (
      rangeVerdict === 'complete' &&
      audioRange &&
      rangeRequest &&
      outcome === 'success' &&
      event?.type === 'load' &&
      event.isTrusted &&
      event.target === xhr &&
      accepted() &&
      current()
    )
      self.routes.noteXhrAudioRange(rangeRequest, audioRange, 'complete')
    meta.measurement = self.freezeMeasurement(meta.startedTick, meta.responseTick, 'xhr-terminal')
    let payloadValid = false
    try {
      payloadValid = measuredPayload(
        meta.bytes,
        xhr.getResponseHeader('Content-Length'),
        xhr.getResponseHeader('Content-Range'),
      )
    } catch {
      /* unavailable native metadata */
    }
    if (!current() || meta.settled) return
    meta.measurement = {
      ...meta.measurement,
      speedEligible: meta.measurement.speedEligible && payloadValid,
    }
    if (event && !event.isTrusted && retry.tracks(meta)) return
    const verifiedBytes = outcome === 'success' ? retry.verifiedBytes(xhr, meta) : null
    const controlledTimeout = retry.terminal(xhr, meta, nativeTimeout ? 'timeout' : outcome)
    if (controlledTimeout) {
      outcome = 'abort'
      failure = undefined
    }
    meta.settled = true
    meta.cleanup()
    if (meta.responseAt > 0 || xhr.status > 0) {
      self.count('responseObserved')
      self.noteResponse(meta.request, Number(xhr.status) || 0)
    }
    if (!meta.applied || !meta.request) return
    const finalUrl = (() => {
      try {
        return xhr.responseURL || ''
      } catch {
        return ''
      }
    })()
    const status = xhr.status
    const observation = self.observation(
      meta.request,
      meta.applied,
      finalUrl,
      Number(status) || 0,
      meta.bytes,
      meta.startedAt,
      meta.responseAt,
      outcome,
      failure,
      sameUrl(finalUrl, meta.targetUrl),
      meta.measurement,
    )
    const trustedTerminal = event?.isTrusted === true
    const ownedTerminal =
      trustedTerminal &&
      event.target === xhr &&
      (outcome !== 'success' || (nativeBytes > 0 && nativeBytes === meta.bytes)) &&
      (outcome !== 'failure' ||
        (timeoutTarget !== null && timeoutHeadersMatch !== false && timeoutSourceMatches())) &&
      meta.phase === 'sent' &&
      accepted() &&
      current()
    const nativeXhrTimeout =
      nativeTimeout &&
      outcome === 'failure' &&
      status === 0 &&
      meta.request.kind === 'video' &&
      ownedTerminal
    self.observeInBackground(
      self.routes.observe({
        trustedTerminal: ownedTerminal,
        circuitVerified: ownedTerminal && nativeBytes >= 65536,
        ...observation,
        ...(rangeVerdict && rangeVerdict !== 'complete' && rangeVerdict !== 'ordinary'
          ? { audioRangeIssue: rangeVerdict }
          : {}),
        ...(nativeXhrTimeout ? { nativeXhrTimeout: true } : {}),
        ...(verifiedBytes !== null ? { retryVerifiedBytes: verifiedBytes } : {}),
      }),
    )
  }

  return { noteHeaders, noteRangeHeaders, progress, settle }
}
