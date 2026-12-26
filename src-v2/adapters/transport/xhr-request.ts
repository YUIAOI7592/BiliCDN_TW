import { responseFailure, sameUrl, type TransportContext } from './transport-context.ts'
import { measuredPayload } from '../../domain/measurement-time.ts'
import { mediaRangeResponse } from './media-range-response.ts'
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
  rangeInvalid?: true
  async: boolean
  headers: [string, string][]
  username?: string | null
  password?: string | null
  phase: 'opened' | 'waiting' | 'sent' | 'terminal'
  virtualReadyState: number | null
  needsNativeOpen: boolean
}

interface XhrRequestState {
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
  cleanup(xhr: XMLHttpRequest, meta: XhrMeta): void
  progress(xhr: XMLHttpRequest, meta: XhrMeta, loaded: number): void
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
  readonly loaded: PropertyDescriptor['get']
}
interface XhrEvents {
  readonly add: XMLHttpRequest['addEventListener']
  readonly remove: XMLHttpRequest['removeEventListener']
  readonly readyState: NonNullable<PropertyDescriptor['get']>
  readonly responseUrl: PropertyDescriptor['get']
  readonly range: NativeRangeReaders | null
}
/** Completion state for one accepted owner; no metadata index or independent authorization. */
export function observeXhrCompletion(
  xhr: XMLHttpRequest,
  meta: XhrMeta,
  self: TransportContext,
  retry: XhrCompletionRetry,
  current: () => boolean,
  accepted: () => boolean,
  mediaRange: ClosedByteRange | null,
  events: XhrEvents,
) {
  let nativeBytes = 0
  const readers = events.range
  const segment = mediaRangeResponse(self.routes, meta.request, mediaRange)
  // Use the same browser facts for classification, speed and health attribution.
  const native = segment ? readers : null
  const readStatus = (): number => (native ? native.status.call(xhr) : xhr.status)
  const noteRangeHeaders = (event: Event): void => {
    if (
      !segment ||
      segment.reported ||
      !readers ||
      !event.isTrusted ||
      event.target !== xhr ||
      meta.phase !== 'sent' ||
      meta.settled ||
      !current() ||
      !accepted()
    )
      return
    try {
      const terminal = event.type === 'load'
      const state = readers.readyState.call(xhr)
      if (terminal ? state !== 4 : state !== 2 && state !== 3) return
      const status = readers.status.call(xhr)
      if (status !== 200 && status !== 206) return
      const url: unknown = readers.responseUrl.call(xhr)
      if (typeof url !== 'string' || !sameUrl(url, meta.targetUrl)) return
      const length = readers.responseHeader.call(xhr, 'Content-Length')
      const interval = status === 206 ? readers.responseHeader.call(xhr, 'Content-Range') : null
      if (!current() || meta.settled) return
      const delivered = terminal && nativeBytes === meta.bytes ? nativeBytes : 0
      segment.read(status, length, interval, delivered)
      if (segment.reported && segment.issue(status)) meta.rangeInvalid = true
    } catch {
      /* An unreadable header can still become available at load. */
    }
  }
  const timeoutTarget =
    meta.async && meta.method === 'GET' && meta.request?.attributionStatus === 'matched'
      ? meta.request.targetHost
      : null
  // A native timeout can clear responseURL after a redirect was visible at headers.
  let timeoutHeadersMatch: boolean | undefined
  const timeoutSourceMatches = (): boolean => {
    try {
      const url: unknown = events.responseUrl?.call(xhr)
      return url === '' || (typeof url === 'string' && new URL(url).hostname === timeoutTarget)
    } catch {
      return false
    }
  }
  const noteHeaders = (event: Event): void => {
    if (!current() || meta.responseTick !== null || (native && !event.isTrusted)) return
    const readyState = native ? native.readyState.call(xhr) : xhr.readyState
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
    if (!current() || (native && (!event.isTrusted || event.target !== xhr))) return
    noteHeaders(event)
    let loaded: number
    try {
      loaded = Number(readers?.loaded ? readers.loaded.call(event) : event.loaded)
    } catch {
      return
    }
    if (event.isTrusted && Number.isSafeInteger(loaded) && loaded >= 0)
      nativeBytes = Math.max(nativeBytes, loaded)
    meta.bytes = native ? nativeBytes : Math.max(meta.bytes, loaded || 0)
    if (event.isTrusted && event.target === xhr && current()) retry.progress(xhr, meta, loaded)
  }
  const finish = (status: number): void => {
    meta.settled = true
    meta.cleanup()
    if (meta.responseAt > 0 || status > 0) {
      self.count('responseObserved')
      self.noteResponse(meta.request, Number(status) || 0)
    }
  }
  const settle = (
    outcome: 'success' | 'abort' | 'failure',
    failure?: FailureKind,
    nativeTimeout = false,
    event?: Event,
  ): void => {
    if (meta.settled || !current()) return
    if (!meta.applied || !meta.request) {
      const status = readStatus()
      if (current() && !meta.settled) finish(status)
      return
    }
    if (segment && readers && event) {
      if (!event.isTrusted) return
      if (event.type === 'load' && readers.readyState.call(xhr) !== 4) return
      if (event.type === 'load' && outcome === 'success') noteRangeHeaders(event)
      if (!current() || meta.settled) return
    }
    meta.measurement = self.freezeMeasurement(meta.startedTick, meta.responseTick, 'xhr-terminal')
    let payloadValid = false
    try {
      payloadValid = measuredPayload(
        meta.bytes,
        native
          ? native.responseHeader.call(xhr, 'Content-Length')
          : xhr.getResponseHeader('Content-Length'),
        native
          ? native.responseHeader.call(xhr, 'Content-Range')
          : xhr.getResponseHeader('Content-Range'),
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
    const verifiedBytes =
      outcome === 'success' && !meta.rangeInvalid ? retry.verifiedBytes(xhr, meta) : null
    const controlledTimeout = retry.terminal(xhr, meta, nativeTimeout ? 'timeout' : outcome)
    if (controlledTimeout) {
      outcome = 'abort'
      failure = undefined
    }
    const status = readStatus()
    const finalUrl = (() => {
      try {
        return (native ? native.responseUrl.call(xhr) : xhr.responseURL) || ''
      } catch {
        return ''
      }
    })()
    if (!current() || meta.settled) return
    finish(status)
    const mediaRangeIssue = segment?.issue(status)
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
        ...(mediaRangeIssue ? { mediaRangeIssue } : {}),
        ...(nativeXhrTimeout ? { nativeXhrTimeout: true } : {}),
        ...(verifiedBytes !== null ? { retryVerifiedBytes: verifiedBytes } : {}),
      }),
    )
  }

  const load = (event: Event): void => {
    const status = readStatus()
    settle(
      status >= 200 && status < 400 ? 'success' : 'failure',
      responseFailure(meta.applied?.decision.routeType, status),
      false,
      event,
    )
  }
  const terminal = (failure?: 'network' | 'timeout') => (event: Event) => {
    // A DONE handler may already have sent a replacement on this object.
    if (!event.isTrusted || events.readyState.call(xhr) === 4)
      settle(failure ? 'failure' : 'abort', failure, failure === 'timeout', event)
  }
  const error = terminal('network'),
    timeout = terminal('timeout'),
    abort = terminal()
  const listeners = (register: boolean): void => {
    const change = register ? events.add : events.remove
    change.call(xhr, 'readystatechange', noteHeaders)
    if (meta.request) change.call(xhr, 'progress', progress as EventListener)
    change.call(xhr, 'load', load)
    change.call(xhr, 'error', error)
    if (register) {
      meta.onTimeout = timeout
      if (mediaRange && (meta.request?.mediaRangeEligible || meta.request?.mpdRange?.temporary))
        meta.onRangeHeaders = noteRangeHeaders
    }
    change.call(xhr, 'timeout', timeout, true)
    change.call(xhr, 'abort', abort)
  }
  listeners(true)
  meta.cleanup = () => {
    delete meta.onTimeout
    delete meta.onRangeHeaders
    retry.cleanup(xhr, meta)
    listeners(false)
  }
  return settle
}
