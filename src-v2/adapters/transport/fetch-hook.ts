import { closedByteRange } from '../../domain/route-completion.ts'
import { mediaRangeResponse } from './media-range-response.ts'
import {
  responseFailure,
  type TransportContext,
  copyResponseSurface,
  blockedPlayurlText,
  rejectedPlayurl,
  sameUrl,
} from './transport-context.ts'
import { classifyPlayurlApi } from '../../domain/catalog.ts'
import { type FailureKind } from '../../domain/evidence-model.ts'
import { type GenerationId } from '../../domain/model.ts'
import { type PlayurlEndpointKind, type PlayurlRequestContext } from '../../domain/playurl-model.ts'
import { type RequestContext } from '../../domain/transport-model.ts'
import { type HookInstallation } from './transport-ports.ts'

function rebuildResponse(response: Response, body: BodyInit): Response {
  return copyResponseSurface(
    new Response(body, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    }),
    response,
  )
}

function rewritePlayurlBody(
  context: TransportContext,
  response: Response,
  text: string,
  request: {
    readonly endpoint: PlayurlEndpointKind
    readonly generation: GenerationId
    readonly responseKey: string
    readonly requestContext: PlayurlRequestContext
  },
  catalogOnly: () => boolean,
  blocked: () => Response,
): Response {
  if (context.settings.get().disabled) {
    context.notePlayurl('fetch', response.status, rejectedPlayurl('inactive'), request.endpoint)
    return rebuildResponse(response, text)
  }
  try {
    const payload: unknown = JSON.parse(text)
    const result =
      context.session.isGeneration(request.generation) && !context.settings.get().disabled
        ? context.playurl.transform(
            payload,
            'trusted-api',
            request.responseKey,
            request.requestContext,
          )
        : rejectedPlayurl('inactive')
    context.notePlayurl('fetch', response.status, result, request.endpoint)
    if (catalogOnly() && !result.accepted) return blocked()
    text = JSON.stringify(payload)
  } catch {
    context.notePlayurl(
      'fetch',
      response.status,
      rejectedPlayurl('malformed-payload'),
      request.endpoint,
    )
    if (catalogOnly()) return blocked()
  }
  return rebuildResponse(response, text)
}

export class FetchHookAdapter {
  constructor(private readonly context: TransportContext) {}
  install(): HookInstallation | null {
    const original = unsafeWindow.fetch
    if (typeof original !== 'function') return null
    const self = this.context
    const wrapped: typeof fetch = async function (this: Window & typeof globalThis, input, init) {
      self.count('enteredFetch')
      let activeRequest: RequestContext | null = null
      const observeResponse = async (pending: Promise<Response>): Promise<Response> => {
        const response = await pending
        self.count('responseObserved')
        self.noteResponse(activeRequest, response.status)
        return response
      }
      const native = (source: RequestInfo | URL, originalInit = true): Promise<Response> => {
        self.count('nativeCalled')
        self.noteNativeCall(activeRequest)
        const pending = Reflect.apply(original, this, originalInit ? [source, init] : [source])
        if (activeRequest) self.noteDispatch(activeRequest, true)
        return observeResponse(pending)
      }
      if (self.settings.get().disabled) return await native(input)
      // The same platform-normalized Request supplies policy inputs and native dispatch.
      // Page-owned href/url expandos and mutable init getters cannot split those destinations.
      const sourceRequest = new Request(input, init)
      const originalUrl = sourceRequest.url
      const endpoint = classifyPlayurlApi(originalUrl, location.href)
      if (endpoint) self.noteApiEndpoint('fetch', endpoint)
      if (endpoint === 'ogv-precheck') return await native(sourceRequest, false)
      if (endpoint) {
        const generation = self.session.get().generation,
          responseKey = self.nextResponseKey('api-fetch')
        const requestContext = self.apiDispatch(originalUrl)
        const response = await native(sourceRequest, false)
        if (self.settings.get().disabled) return response
        if (requestContext.auxiliary && !self.routes.isCatalogOnly()) return response
        const catalogOnly = (): boolean =>
          !self.settings.get().disabled && self.routes.isCatalogOnly()
        const blocked = (): Response =>
          copyResponseSurface(
            new Response(blockedPlayurlText(), {
              status: 503,
              headers: { 'content-type': 'application/json; charset=utf-8' },
            }),
            response,
          )
        const unreadable = (): Response => {
          self.notePlayurl(
            'fetch',
            response.status,
            rejectedPlayurl(
              self.session.isGeneration(generation) && !self.settings.get().disabled
                ? 'malformed-payload'
                : 'inactive',
            ),
            endpoint,
          )
          return catalogOnly() ? blocked() : response
        }
        if (response.body === null) return unreadable()
        let text: string
        try {
          text = await response.text()
        } catch {
          return unreadable()
        }
        return rewritePlayurlBody(
          self,
          response,
          text,
          { endpoint, generation, responseKey, requestContext },
          catalogOnly,
          blocked,
        )
      }
      const method = sourceRequest.method.toUpperCase()
      if (!self.routes.recognizesMedia(originalUrl)) return await native(sourceRequest, false)
      self.count('mediaRecognized')
      const range = method === 'GET' ? closedByteRange(sourceRequest.headers.get('Range')) : null
      const requestBytes = range?.length ?? null
      const mediaRange = range && !sourceRequest.headers.has('If-Range') ? range : null
      const { generation, epoch } = self.session.get()
      const activity = self.mediaActivity.begin(generation, epoch)
      let bodyOwnsActivity = false
      try {
        if (method === 'GET') {
          if (self.measurement.willGateStartup(originalUrl)) {
            await self.measurement.prepareStartup(originalUrl, sourceRequest.signal, requestBytes)
          } else self.measurement.noteUnpreflighted('no-safe-startup-candidate')
        }
        if (self.settings.get().disabled) return await native(sourceRequest, false)
        if (!self.session.isGeneration(generation)) {
          if (self.routes.isCatalogOnly()) {
            self.blocked(method, originalUrl, 'catalog-unavailable')
            throw new TypeError('BiliCDN blocked stale media request: catalog-unavailable')
          }
          // Never apply an old route plan after SPA, but still enforce current host restrictions.
          const original = self.routes.inspectOriginal(originalUrl)
          if (original.decision.action === 'block' || !original.url) {
            self.blocked(method, originalUrl, original.decision.reason)
            throw new TypeError(`BiliCDN blocked media request: ${original.decision.reason}`)
          }
          return await native(sourceRequest, false)
        }
        const applied =
          method === 'GET'
            ? self.routes.apply(
                originalUrl,
                null,
                undefined,
                false,
                requestBytes,
                'fetch-consumer',
                mediaRange,
              )
            : self.routes.inspectOriginal(originalUrl)
        const reason = self.dispatchFailure({
          generation,
          applied,
          targetUrl: applied.url ?? '',
          managedMedia: true,
        })
        if (reason || !applied.url) {
          self.blocked(method, originalUrl, reason ?? 'catalog-unavailable')
          throw new TypeError(`BiliCDN blocked media request: ${reason}`)
        }
        const targetInput =
          applied.url === originalUrl ? sourceRequest : new Request(applied.url, sourceRequest)
        const outbound = self.routes.isCatalogOnly()
          ? new Request(targetInput, { redirect: 'error' })
          : targetInput
        const startedAt = self.now()
        const request = self.request(
          applied,
          originalUrl,
          applied.url,
          startedAt,
          method,
          requestBytes,
          'fetch-consumer',
        )
        activeRequest = request
        let startedTick: number | null, pending: Promise<Response>
        try {
          self.routes.requestStarted(request)
          startedTick = self.tick()
          if (!self.fixedDispatchCurrent(request, applied)) {
            self.blocked(method, originalUrl, 'host-lock')
            throw new TypeError('BiliCDN blocked media request: host-lock')
          }
          activity.dispatch()
          pending = native(outbound, false)
        } catch (error) {
          // No native Promise was returned. A later rejection belongs to the transfer.
          self.noteDispatch(request, false)
          self.observeInBackground(
            self.observeFetch(request, applied, applied.url, null, startedAt, 0, 0, 'abort'),
          )
          throw error
        }
        let response: Response
        try {
          response = await pending
        } catch (error) {
          const signal = sourceRequest.signal
          const aborted =
            signal?.aborted === true ||
            (error instanceof DOMException && error.name === 'AbortError')
          self.observeInBackground(
            self.observeFetch(
              request,
              applied,
              applied.url,
              null,
              startedAt,
              0,
              0,
              aborted ? 'abort' : 'failure',
              aborted ? undefined : 'network',
              self.freezeMeasurement(startedTick, null, 'fetch-consumer'),
            ),
          )
          throw error
        }
        const responseAt = self.now()
        const responseTick = self.tick()
        const segment = mediaRangeResponse(self.routes, request, mediaRange)
        const checkRange = (delivered = 0): void => {
          if (!segment || segment.reported) return
          try {
            const status = response.status
            if (status !== 200 && status !== 206) return
            if (response.redirected || !applied.url || !sameUrl(response.url, applied.url)) return
            const length = response.headers.get('Content-Length')
            const interval = status === 206 ? response.headers.get('Content-Range') : null
            segment.read(status, length, interval, delivered)
          } catch {
            /* Optional header inspection must not change native stream delivery. */
          }
        }
        const nativeBody = response.body
        checkRange()
        if (!nativeBody) {
          self.observeInBackground(
            self.observeFetch(
              request,
              applied,
              applied.url,
              response,
              startedAt,
              responseAt,
              0,
              response.ok ? 'success' : 'failure',
              responseFailure(applied.decision.routeType, response.status),
              self.freezeMeasurement(startedTick, responseTick, 'fetch-consumer'),
              segment?.issue(response.status),
            ),
          )
          return response
        }
        const reader = nativeBody.getReader()
        let bytes = 0,
          settled = false
        const settle = (outcome: 'success' | 'abort' | 'failure', failure?: FailureKind): void => {
          if (settled) return
          const measurement = self.freezeMeasurement(startedTick, responseTick, 'fetch-consumer')
          settled = true
          if (outcome !== 'abort') activity.finish()
          if (outcome === 'success') checkRange(bytes)
          self.observeInBackground(
            self.observeFetch(
              request,
              applied,
              applied.url ?? originalUrl,
              response,
              startedAt,
              responseAt,
              bytes,
              outcome,
              failure,
              measurement,
              segment?.issue(response.status),
            ),
          )
        }
        const failBody = (
          controller: ReadableStreamDefaultController<Uint8Array>,
          error: unknown,
        ) => {
          if (settled) return
          if (sourceRequest.signal.aborted) {
            settle('abort')
            activity.finish()
          } else settle('failure', 'body')
          controller.error(error)
        }
        const body = new ReadableStream<Uint8Array>({
          start(controller) {
            // A queued chunk can prevent another pull even after the native reader terminates.
            self.observeInBackground(
              reader.closed.then(
                () => {
                  // Only consumer EOF proves delivery. An explicit cancel owns its own cleanup.
                  if (!settled) activity.finish()
                },
                (error) => failBody(controller, error),
              ),
            )
          },
          async pull(controller) {
            try {
              const result = await reader.read()
              if (settled) return
              if (result.done) {
                settle(
                  response.ok ? 'success' : 'failure',
                  responseFailure(applied.decision.routeType, response.status),
                )
                controller.close()
                return
              }
              bytes += result.value.byteLength
              controller.enqueue(result.value)
            } catch (error) {
              failBody(controller, error)
            }
          },
          async cancel(reason) {
            try {
              settle('abort')
              await reader.cancel(reason)
            } finally {
              activity.finish()
            }
          },
        })
        const result = rebuildResponse(response, body)
        bodyOwnsActivity = true
        return result
      } finally {
        if (!bodyOwnsActivity) activity.finish()
      }
    }
    try {
      unsafeWindow.fetch = wrapped
      if (unsafeWindow.fetch !== wrapped) {
        try {
          unsafeWindow.fetch = original
        } catch {
          /* host-owned */
        }
        return null
      }
      return {
        isInstalled: () => unsafeWindow.fetch === wrapped,
        restore: () => {
          if (unsafeWindow.fetch === wrapped) unsafeWindow.fetch = original
        },
      }
    } catch {
      try {
        if (unsafeWindow.fetch === wrapped) unsafeWindow.fetch = original
      } catch {
        /* host-owned */
      }
      return null
    }
  }
}
