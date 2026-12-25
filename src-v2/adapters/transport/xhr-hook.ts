import { createXhrPreparation } from './xhr-dispatch.ts'
import { closedByteRange } from '../../domain/route-completion.ts'
import {
  responseFailure,
  type TransportContext,
  blockedPlayurl,
  blockedPlayurlText,
  rejectedPlayurl,
} from './transport-context.ts'
import { classifyPlayurlApi } from '../../domain/catalog.ts'
import { playurlRequestContext } from '../../domain/playurl-content.ts'
import { type AppliedRouteDecision } from '../../application/routing/route-contracts.ts'
import { type HookInstallation } from './transport-ports.ts'
import { convertXhrOpen, convertXhrHeader, createXhrBodyConverter } from './xhr-values.ts'
import {
  createXhrRequestState,
  resetXhrTransform,
  createXhrCompletion,
  type NativeRangeReaders,
  type XhrMeta,
} from './xhr-request.ts'
import { transformXhrJson, transformXhrText } from './xhr-response.ts'
import { XhrEarlyRetry } from './xhr-early-retry.ts'
import {
  type EarlyRetryRoutingPort,
  type EarlyRetryPermit,
  type InFlightVideoSample,
  type EarlyRetryActionState,
} from '../../application/routing/early-retry-contracts.ts'
export class XhrHookAdapter {
  #xhrMeta = new WeakMap<XMLHttpRequest, XhrMeta>()
  #retry: XhrEarlyRetry | null = null
  constructor(
    private readonly context: TransportContext,
    private readonly retryRoutes?: EarlyRetryRoutingPort,
  ) {}
  samples(now: number): readonly InFlightVideoSample[] {
    return this.#retry?.samples(now) ?? []
  }
  arm(requestId: string, permit: EarlyRetryPermit): boolean {
    return this.#retry?.arm(requestId, permit) ?? false
  }
  state(permit: EarlyRetryPermit): EarlyRetryActionState | null {
    return this.#retry?.state(permit) ?? null
  }
  observations(permit: EarlyRetryPermit) {
    return this.#retry?.observations(permit) ?? []
  }
  cancel(permit?: EarlyRetryPermit): void {
    this.#retry?.cancel(permit)
  }
  install(): HookInstallation | null {
    const proto = unsafeWindow.XMLHttpRequest?.prototype
    if (!proto) return null
    const originalOpen = proto.open,
      originalSend = proto.send,
      originalAbort = proto.abort,
      originalSetHeader = proto.setRequestHeader
    const responseDescriptor = Object.getOwnPropertyDescriptor(proto, 'response')
    const responseTextDescriptor = Object.getOwnPropertyDescriptor(proto, 'responseText')
    const responseUrlGetter = Object.getOwnPropertyDescriptor(proto, 'responseURL')?.get
    const readyStateDescriptor = Object.getOwnPropertyDescriptor(proto, 'readyState')
    const originalAdd = proto.addEventListener
    const originalRemove = proto.removeEventListener
    const addDescriptor = Object.getOwnPropertyDescriptor(proto, 'addEventListener')
    if (
      ![
        originalOpen,
        originalSend,
        originalAbort,
        originalSetHeader,
        originalAdd,
        originalRemove,
      ].every((method) => typeof method === 'function') ||
      !readyStateDescriptor?.get ||
      !readyStateDescriptor.configurable ||
      !responseDescriptor?.get ||
      !responseDescriptor.configurable ||
      !responseTextDescriptor?.get ||
      !responseTextDescriptor.configurable
    )
      return null
    const nativeReadyState = readyStateDescriptor.get
    const nativeStatus = Object.getOwnPropertyDescriptor(proto, 'status')?.get,
      nativeHeader: unknown = Object.getOwnPropertyDescriptor(proto, 'getResponseHeader')?.value
    const rangeReaders: NativeRangeReaders | null =
      nativeStatus && responseUrlGetter && typeof nativeHeader === 'function'
        ? {
            readyState: nativeReadyState,
            status: nativeStatus,
            responseUrl: responseUrlGetter,
            responseHeader: nativeHeader as XMLHttpRequest['getResponseHeader'],
            loaded:
              typeof ProgressEvent === 'function'
                ? Object.getOwnPropertyDescriptor(ProgressEvent.prototype, 'loaded')?.get
                : undefined,
          }
        : null
    const withRelay = new WeakSet<XMLHttpRequest>()
    const relayLifetime = new AbortController()
    const bodyValue = createXhrBodyConverter()
    const self = this.context,
      xhrMeta = this.#xhrMeta
    const retry = (this.#retry = new XhrEarlyRetry(
      proto,
      self,
      (xhr) => xhrMeta.get(xhr),
      this.retryRoutes,
    ))
    const { waiting, finishLocal, rejectLocal } = createXhrRequestState((xhr) => xhrMeta.get(xhr))

    // A capture listener registered by the website before open can synchronously reuse this XHR.
    // Keep one earlier relay across open calls; the current owner supplies its own completion.
    const relayTimeout = function (this: XMLHttpRequest, event: Event): void {
      if (event.isTrusted) xhrMeta.get(this)?.onTimeout?.(event)
    }
    const relayRangeHeaders = function (this: XMLHttpRequest, event: Event): void {
      if (event.isTrusted) xhrMeta.get(this)?.onRangeHeaders?.(event)
    }
    const ensureRelays = (xhr: XMLHttpRequest): void => {
      if (withRelay.has(xhr) || relayLifetime.signal.aborted) return
      originalAdd.call(xhr, 'timeout', relayTimeout, {
        capture: true,
        signal: relayLifetime.signal,
      })
      if (rangeReaders)
        for (const type of ['readystatechange', 'load'])
          originalAdd.call(xhr, type, relayRangeHeaders, {
            capture: true,
            signal: relayLifetime.signal,
          })
      withRelay.add(xhr)
    }
    const addEventListener = function (
      this: XMLHttpRequest,
      type: string,
      listener: unknown,
    ): void {
      if (
        listener != null &&
        (type === 'timeout' ||
          type === 'readystatechange' ||
          type === 'load' ||
          typeof type !== 'string')
      ) {
        try {
          nativeReadyState.call(this)
          ensureRelays(this)
        } catch {
          // The standard method can also be borrowed by other EventTargets.
        }
      }
      Reflect.apply(originalAdd, this, arguments)
    }

    const open: typeof XMLHttpRequest.prototype.open = function (
      this: XMLHttpRequest,
      method: string,
      url: string | URL,
      async?: boolean,
      username?: string | null,
      password?: string | null,
    ): void {
      // Check the receiver before user-controlled argument conversions. Native open still
      // owns method/URL/options validation and its original exception.
      nativeReadyState.call(this)
      try {
        ensureRelays(this)
      } catch {
        // A nonstandard event surface can refuse an optional early observer.
        // The request still installs its own per-send terminal observation.
      }
      retry.beforeOpen(this)
      if (arguments.length < 2) {
        Reflect.apply(originalOpen, this, Array.from(arguments))
        return
      }
      // Web IDL converts arguments before entering open's algorithm. Convert once, in
      // order, before saving an owner: a conversion can itself reopen this XHR.
      const { methodString, originalUrl, asynchronous, user, pass, normalizedMethod } =
        convertXhrOpen(method, url, arguments.length, async, username, password)
      self.count('enteredXhr')
      const apiEndpoint = classifyPlayurlApi(originalUrl, location.href)
      const playurl = apiEndpoint !== null && apiEndpoint !== 'ogv-precheck'
      const previous = xhrMeta.get(this)
      let applied: AppliedRouteDecision | null = null,
        targetUrl = originalUrl
      if (!self.settings.get().disabled && !playurl && self.routes.recognizesMedia(originalUrl)) {
        self.count('mediaRecognized')
        applied =
          normalizedMethod === 'GET'
            ? self.routes.apply(originalUrl)
            : self.routes.inspectOriginal(originalUrl)
        if (applied.url) targetUrl = applied.url
      }
      const next: XhrMeta = {
        method: normalizedMethod,
        originalUrl,
        managedBilibili: self.routes.isBilibiliMedia(originalUrl),
        targetUrl,
        applied,
        startedAt: 0,
        startedTick: null,
        responseTick: null,
        measurement: null,
        responseAt: 0,
        bytes: 0,
        settled: false,
        playurl,
        apiEndpoint,
        requestContext: playurlRequestContext(originalUrl, location.href),
        transformedText: null,
        transformedJson: undefined,
        policyAtTransform: null,
        request: null,
        generation: self.session.get().generation,
        epoch: self.session.get().epoch,
        responseKey: self.nextResponseKey('api-xhr'),
        cleanup: () => undefined,
        async: asynchronous,
        headers: [],
        phase: 'opened',
        virtualReadyState: null,
        needsNativeOpen: false,
        username: user,
        password: pass,
      }
      // Publish for synchronous readystatechange callbacks, but retain the previous
      // request intact until native validation succeeds. Nested successful open wins.
      xhrMeta.set(this, next)
      try {
        Reflect.apply(originalOpen, this, [methodString, targetUrl, asynchronous, user, pass])
      } catch (error) {
        if (xhrMeta.get(this) === next) {
          if (previous) {
            xhrMeta.set(this, previous)
            // Chrome can reset to UNSENT when rejecting Window synchronous options.
            // Only our still-unsent waiter may be prepared again; never replay sent work.
            if (previous.phase === 'waiting' && readyStateDescriptor?.get?.call(this) === 0)
              previous.needsNativeOpen = true
          } else xhrMeta.delete(this)
        }
        throw error
      }
      if (xhrMeta.get(this) === next && apiEndpoint && !self.settings.get().disabled)
        self.noteApiEndpoint('xhr', apiEndpoint)
      if (previous) {
        previous.phase = 'terminal'
        previous.cleanup()
      }
    }

    const send: typeof XMLHttpRequest.prototype.send = function (
      this: XMLHttpRequest,
      body?: Document | XMLHttpRequestBodyInit | null,
    ): void {
      readyStateDescriptor?.get?.call(this)
      // Conversion may throw, open another request or abort this one. Do it before
      // selecting the metadata owner and before reserving the virtual send flag.
      body = bodyValue(body)
      const meta = xhrMeta.get(this)
      if (!meta) {
        Reflect.apply(originalSend, this, [body ?? null])
        return
      }
      if (meta.phase !== 'opened' || this.readyState !== 1)
        throw new DOMException('send invalid state', 'InvalidStateError')
      meta.phase = 'waiting'
      // An opaque source can be admitted after open but before send.
      const mediaGet =
        meta.async &&
        !meta.playurl &&
        meta.method === 'GET' &&
        self.routes.recognizesMedia(meta.originalUrl)
      const current =
        !meta.playurl && (mediaGet || meta.applied || meta.managedBilibili)
          ? self.session.get()
          : null
      const activity =
        current &&
        current.generation === meta.generation &&
        current.epoch === meta.epoch &&
        waiting(this, meta)
          ? self.mediaActivity.begin(current.generation, current.epoch)
          : null
      if (activity) meta.cleanup = activity.finish
      const range = closedByteRange(
        meta.headers
          .filter(([key]) => key.toLowerCase() === 'range')
          .map(([, value]) => value)
          .join(','),
      )
      const mediaRange =
        rangeReaders &&
        meta.async &&
        meta.method === 'GET' &&
        !meta.headers.some(([key]) => key.toLowerCase() === 'if-range')
          ? range
          : null
      let nativeAccepted = false
      const dispatch = (): void => {
        if (!waiting(this, meta)) return
        const { nativeReady, reopen } = createXhrPreparation(this, meta, waiting, {
          open: originalOpen,
          setHeader: originalSetHeader,
          readyState: readyStateDescriptor,
        })
        // Every native preparation can synchronously change ownership, native state or
        // policy. Recompute the decision before attribution, with at most two opens.
        let disabled = false,
          stale = false
        for (;;) {
          if (!waiting(this, meta)) return
          disabled = self.settings.get().disabled
          let targetUrl = meta.originalUrl,
            applied: AppliedRouteDecision | null = null
          if (!disabled) {
            if (
              meta.playurl &&
              self.routes.isCatalogOnly() &&
              !['', 'text', 'json'].includes(this.responseType)
            ) {
              self.blocked(meta.method, meta.originalUrl, 'playurl-response-type')
              self.notePlayurl('xhr', 0, rejectedPlayurl('unsupported-format'))
              rejectLocal(this, meta)
              return
            }
            const strictManaged =
              self.routes.isCatalogOnly() &&
              (meta.managedBilibili || self.routes.recognizesMedia(meta.originalUrl))
            const sameContent =
              self.session.isGeneration(meta.generation) && self.session.get().epoch === meta.epoch
            if (!sameContent && strictManaged) {
              self.blocked(meta.method, meta.originalUrl, 'catalog-unavailable')
              rejectLocal(this, meta)
              return
            }
            stale = !sameContent
            if (
              !meta.playurl &&
              (meta.applied ||
                meta.managedBilibili ||
                self.routes.recognizesMedia(meta.originalUrl) ||
                strictManaged)
            ) {
              if (!meta.applied) self.count('mediaRecognized')
              applied =
                !stale && meta.method === 'GET'
                  ? self.routes.apply(
                      meta.originalUrl,
                      null,
                      undefined,
                      false,
                      range?.length ?? null,
                      'xhr-terminal',
                      mediaRange,
                    )
                  : self.routes.inspectOriginal(meta.originalUrl)
              applied = retry.select(this, meta, mediaRange) ?? applied
              if (applied.url) targetUrl = applied.url
            }
            const reason = self.dispatchFailure({
              generation: meta.generation,
              applied,
              targetUrl,
              managedMedia: strictManaged,
            })
            if (reason) {
              self.blocked(meta.method, meta.originalUrl, reason)
              rejectLocal(this, meta)
              return
            }
          }
          if (!waiting(this, meta)) return
          if (meta.needsNativeOpen || !nativeReady() || targetUrl !== meta.targetUrl) {
            reopen(targetUrl)
            continue
          }
          meta.applied = stale ? null : applied
          break
        }
        if (!waiting(this, meta)) return
        if (disabled) {
          meta.phase = 'sent'
          self.count('nativeCalled')
          Reflect.apply(originalSend, this, [body ?? null])
          nativeAccepted = true
          return
        }
        meta.startedAt = self.now()
        if (meta.applied) {
          meta.request = self.request(
            meta.applied,
            meta.originalUrl,
            meta.targetUrl,
            meta.startedAt,
            meta.method,
            range?.length ?? null,
            'xhr-terminal',
          )
          self.routes.requestStarted(meta.request)
        }
        const { noteHeaders, noteRangeHeaders, progress, settle, readStatus } = createXhrCompletion(
          this,
          meta,
          self,
          retry,
          () => xhrMeta.get(this) === meta,
          () => nativeAccepted,
          responseUrlGetter,
          mediaRange,
          rangeReaders,
        )
        const load = (event: Event): void => {
          const status = readStatus()
          settle(
            status >= 200 && status < 400 ? 'success' : 'failure',
            responseFailure(meta.applied?.decision.routeType, status),
            false,
            event,
          )
        }
        // A DONE readystatechange handler may already have sent the replacement on this object.
        const terminalCurrent = (event: Event): boolean =>
          !event.isTrusted || nativeReadyState.call(this) === 4
        const error = (event: Event): void => {
            if (terminalCurrent(event)) settle('failure', 'network', false, event)
          },
          timeout = (event: Event): void => {
            if (terminalCurrent(event)) settle('failure', 'timeout', true, event)
          },
          abort = (event: Event): void => {
            if (terminalCurrent(event)) settle('abort', undefined, false, event)
          }
        originalAdd.call(this, 'readystatechange', noteHeaders)
        originalAdd.call(this, 'progress', progress as EventListener)
        originalAdd.call(this, 'load', load)
        originalAdd.call(this, 'error', error)
        meta.onTimeout = timeout
        if (mediaRange && (meta.request?.mediaRangeEligible || meta.request?.mpdRange?.temporary))
          meta.onRangeHeaders = noteRangeHeaders
        originalAdd.call(this, 'timeout', timeout, true)
        originalAdd.call(this, 'abort', abort)
        meta.cleanup = (terminal) => {
          // An injected terminal at LOADING must not create a false idle proof.
          // Keep the veto until successful reuse or content retirement if state is uncertain.
          if (activity) {
            try {
              if (!terminal || terminal.isTrusted || nativeReadyState.call(this) === 4)
                activity.finish()
            } catch {
              /* Preserve normal XHR cleanup even if native state is unreadable. */
            }
          }
          delete meta.onTimeout
          delete meta.onRangeHeaders
          retry.cleanup(this, meta)
          originalRemove.call(this, 'readystatechange', noteHeaders)
          originalRemove.call(this, 'progress', progress as EventListener)
          originalRemove.call(this, 'load', load)
          originalRemove.call(this, 'error', error)
          originalRemove.call(this, 'timeout', timeout, true)
          originalRemove.call(this, 'abort', abort)
        }
        meta.startedTick = self.tick()
        const currentTarget =
          !meta.request || !meta.applied || self.fixedDispatchCurrent(meta.request, meta.applied)
        // A synchronous open during the last policy read owns the replacement send.
        if (!waiting(this, meta)) {
          meta.cleanup()
          return
        }
        if (!currentTarget) {
          self.blocked(meta.method, meta.originalUrl, 'host-lock')
          settle('abort')
          rejectLocal(this, meta)
          return
        }
        self.count('nativeCalled')
        self.noteNativeCall(meta.request)
        meta.phase = 'sent'
        activity?.dispatch()
        if (meta.playurl)
          meta.requestContext = self.apiDispatch(meta.originalUrl, meta.requestContext)
        try {
          Reflect.apply(originalSend, this, [body ?? null])
        } catch (error) {
          // Native did not accept dispatch. Release attribution without blaming the
          // CDN; the deferred caller owns local error events, direct send still throws.
          if (!meta.settled && xhrMeta.get(this) === meta) {
            meta.cleanup()
            if (meta.applied && meta.request)
              self.observeInBackground(
                self.routes.observe(
                  self.observation(
                    meta.request,
                    meta.applied,
                    '',
                    0,
                    0,
                    meta.startedAt,
                    0,
                    'abort',
                    undefined,
                    false,
                  ),
                ),
              )
          }
          throw error
        }
        nativeAccepted = true
        if (meta.request) self.noteDispatch(meta.request, true)
        try {
          retry.accepted(this, meta)
          retry.register(this, meta)
        } catch {
          // A successful native send is final even when optional bookkeeping fails.
          retry.cancel()
        }
      }
      const perform = (): void => {
        try {
          dispatch()
        } finally {
          // Preparation, reentrant open/abort and a thrown send all retire this owner only.
          if (!nativeAccepted) activity?.finish()
          if (meta.request && !nativeAccepted) self.noteDispatch(meta.request, false)
        }
      }
      if (
        mediaGet &&
        !self.settings.get().disabled &&
        self.measurement.willGateStartup(meta.originalUrl)
      ) {
        const release = (): void => {
          try {
            perform()
          } catch {
            // send() already returned to the caller. A preparation/dispatch exception
            // must terminate this waiter, unless native events or a newer owner won.
            if (
              !nativeAccepted &&
              xhrMeta.get(this) === meta &&
              !meta.settled &&
              (meta.phase === 'waiting' || meta.phase === 'sent')
            ) {
              meta.phase = 'waiting'
              finishLocal(this, meta, 'error')
            }
          }
        }
        void self.measurement
          .prepareStartup(meta.originalUrl, null, range?.length ?? null)
          .then(release, release)
        return
      }
      if (!meta.playurl && self.routes.recognizesMedia(meta.originalUrl)) {
        if (!meta.async) self.measurement.noteUnpreflighted('preflight-skipped:synchronous-xhr')
        else self.measurement.noteUnpreflighted('no-safe-startup-candidate')
      }
      perform()
    }

    const abort: typeof XMLHttpRequest.prototype.abort = function (this: XMLHttpRequest): void {
      const meta = xhrMeta.get(this)
      if (meta?.phase === 'waiting') {
        finishLocal(this, meta, 'abort')
        if (xhrMeta.get(this) === meta) meta.virtualReadyState = 0
        return
      }
      if (meta?.virtualReadyState !== null && meta?.virtualReadyState !== undefined) {
        meta.virtualReadyState = 0
        return
      }
      Reflect.apply(originalAbort, this, [])
    }
    const setHeader: typeof XMLHttpRequest.prototype.setRequestHeader = function (
      this: XMLHttpRequest,
      name: string,
      value: string,
    ): void {
      readyStateDescriptor?.get?.call(this)
      if (arguments.length < 2) {
        Reflect.apply(originalSetHeader, this, Array.from(arguments))
        return
      }
      const [key, text] = convertXhrHeader(name, value)
      const meta = xhrMeta.get(this)
      if (meta && (meta.phase === 'waiting' || meta.virtualReadyState !== null))
        throw new DOMException('header invalid state', 'InvalidStateError')
      Reflect.apply(originalSetHeader, this, [key, text])
      if (meta && xhrMeta.get(this) === meta) meta.headers.push([key, text])
    }
    let responseGetter: PropertyDescriptor['get'],
      responseTextGetter: PropertyDescriptor['get'],
      readyStateGetter: PropertyDescriptor['get']
    const rollback = (): void => {
      relayLifetime.abort()
      retry.restore()
      try {
        if (proto.addEventListener === addEventListener) {
          if (addDescriptor) Object.defineProperty(proto, 'addEventListener', addDescriptor)
          else Reflect.deleteProperty(proto, 'addEventListener')
        }
      } catch {
        /* host-owned */
      }
      try {
        if (proto.open === open) proto.open = originalOpen
      } catch {
        /* host-owned */
      }
      try {
        if (proto.send === send) proto.send = originalSend
      } catch {
        /* host-owned */
      }
      try {
        if (proto.abort === abort) proto.abort = originalAbort
      } catch {
        /* host-owned */
      }
      try {
        if (proto.setRequestHeader === setHeader) proto.setRequestHeader = originalSetHeader
      } catch {
        /* host-owned */
      }
      try {
        if (
          responseDescriptor &&
          Object.getOwnPropertyDescriptor(proto, 'response')?.get === responseGetter
        )
          Object.defineProperty(proto, 'response', responseDescriptor)
      } catch {
        /* host-owned */
      }
      try {
        if (
          responseTextDescriptor &&
          Object.getOwnPropertyDescriptor(proto, 'responseText')?.get === responseTextGetter
        )
          Object.defineProperty(proto, 'responseText', responseTextDescriptor)
      } catch {
        /* host-owned */
      }
      try {
        if (
          readyStateDescriptor &&
          Object.getOwnPropertyDescriptor(proto, 'readyState')?.get === readyStateGetter
        )
          Object.defineProperty(proto, 'readyState', readyStateDescriptor)
      } catch {
        /* host-owned */
      }
    }
    try {
      Object.defineProperty(proto, 'addEventListener', {
        ...(addDescriptor ?? { configurable: true, enumerable: true, writable: true }),
        value: addEventListener,
      })
      proto.open = open
      proto.send = send
      proto.abort = abort
      proto.setRequestHeader = setHeader
      if (
        proto.open !== open ||
        proto.send !== send ||
        proto.abort !== abort ||
        proto.setRequestHeader !== setHeader
      )
        throw new Error('XHR hook assignment did not stick')
      readyStateGetter = function (this: XMLHttpRequest): number {
        return xhrMeta.get(this)?.virtualReadyState ?? readyStateDescriptor.get!.call(this)
      }
      Object.defineProperty(proto, 'readyState', {
        ...readyStateDescriptor,
        get: readyStateGetter,
      })
      responseGetter = function (this: XMLHttpRequest): unknown {
        const raw: unknown = responseDescriptor.get?.call(this),
          meta = xhrMeta.get(this)
        if (meta && meta.virtualReadyState !== null)
          return this.responseType === '' || this.responseType === 'text' ? '' : null
        if (!meta?.playurl || self.settings.get().disabled) return raw
        if (this.readyState !== 4)
          return self.routes.isCatalogOnly()
            ? this.responseType === '' || this.responseType === 'text'
              ? ''
              : null
            : raw
        if (!self.session.isGeneration(meta.generation)) {
          self.notePlayurl(
            'xhr',
            this.status,
            rejectedPlayurl('inactive'),
            meta.apiEndpoint ?? 'playurl',
          )
          return self.routes.isCatalogOnly()
            ? this.responseType === '' || this.responseType === 'text'
              ? blockedPlayurlText()
              : blockedPlayurl()
            : raw
        }
        const strict = self.routes.isCatalogOnly()
        resetXhrTransform(meta, self, strict)
        if (this.responseType === 'json') {
          return transformXhrJson(self, meta, raw, strict, () => this.status)
        }
        if ((this.responseType === '' || this.responseType === 'text') && typeof raw === 'string') {
          return transformXhrText(self, meta, raw, strict, () => this.status)
        }
        self.notePlayurl(
          'xhr',
          this.status,
          rejectedPlayurl('unsupported-format'),
          meta.apiEndpoint ?? 'playurl',
        )
        return strict ? blockedPlayurl() : raw
      }
      Object.defineProperty(proto, 'response', { ...responseDescriptor, get: responseGetter })
      responseTextGetter = function (this: XMLHttpRequest): string {
        const raw = String(responseTextDescriptor.get?.call(this) ?? ''),
          meta = xhrMeta.get(this)
        if (meta && meta.virtualReadyState !== null) return ''
        if (!meta?.playurl || self.settings.get().disabled) return raw
        if (this.readyState !== 4) return self.routes.isCatalogOnly() ? '' : raw
        if (!self.session.isGeneration(meta.generation)) {
          self.notePlayurl(
            'xhr',
            this.status,
            rejectedPlayurl('inactive'),
            meta.apiEndpoint ?? 'playurl',
          )
          return self.routes.isCatalogOnly() ? blockedPlayurlText() : raw
        }
        const strict = self.routes.isCatalogOnly()
        resetXhrTransform(meta, self, strict)
        return transformXhrText(self, meta, raw, strict, () => this.status)
      }
      Object.defineProperty(proto, 'responseText', {
        ...responseTextDescriptor,
        get: responseTextGetter,
      })
      const isInstalled = () =>
        proto.addEventListener === addEventListener &&
        proto.open === open &&
        proto.send === send &&
        proto.abort === abort &&
        proto.setRequestHeader === setHeader &&
        Object.getOwnPropertyDescriptor(proto, 'response')?.get === responseGetter &&
        Object.getOwnPropertyDescriptor(proto, 'responseText')?.get === responseTextGetter &&
        Object.getOwnPropertyDescriptor(proto, 'readyState')?.get === readyStateGetter
      if (!isInstalled()) throw new Error('XHR hook installation did not stick')
      return { restore: rollback, isInstalled }
    } catch {
      rollback()
      return null
    }
  }
}
