import {
  type TransportSessionPort,
  type TransportRoutes,
  type TransportSettings,
  type StartupGate,
  type HookInstallation,
} from './transport-ports.ts'
import { type RuntimeIdPort } from '../../platform/runtime-id-port.ts'
import { type PlayurlPort } from '../../application/playurl/playurl-contracts.ts'
import { TransportContext } from './transport-context.ts'
import { type TransportSnapshot } from '../../domain/transport-model.ts'
import { FetchHookAdapter } from './fetch-hook.ts'
import { XhrHookAdapter } from './xhr-hook.ts'
import {
  type EarlyRetryRoutingPort,
  type EarlyRetryPermit,
  type InFlightVideoSample,
  type EarlyRetryActionState,
} from '../../application/routing/early-retry-contracts.ts'
export class TransportAdapter {
  #fetch: HookInstallation | null = null
  #xhr: HookInstallation | null = null
  #xhrAdapter: XhrHookAdapter | null = null
  #hookState: 'not-installed' | 'installed' | 'failed' = 'not-installed'
  #hookReason = 'not-attempted'
  readonly #context: TransportContext
  constructor(
    session: TransportSessionPort,
    settings: TransportSettings,
    routes: TransportRoutes,
    playurl: PlayurlPort,
    measurement: StartupGate,
    now: () => number,
    ids: RuntimeIdPort,
    private readonly retryRoutes?: EarlyRetryRoutingPort,
    monotonicNow: () => number | null = () => null,
  ) {
    this.#context = new TransportContext(
      session,
      settings,
      routes,
      playurl,
      measurement,
      now,
      ids,
      monotonicNow,
    )
  }
  install(): void {
    if (this.#fetch && this.#xhr) return
    try {
      this.#fetch = new FetchHookAdapter(this.#context).install()
    } catch {
      /* host-owned API */
    }
    if (!this.#fetch) {
      this.#hookState = 'failed'
      this.#hookReason = 'fetch-install-unavailable'
      return
    }
    try {
      this.#xhrAdapter = new XhrHookAdapter(this.#context, this.retryRoutes)
      this.#xhr = this.#xhrAdapter.install()
    } catch {
      /* host-owned API */
    }
    if (!this.#xhr) {
      try {
        this.#fetch.restore()
      } catch {
        /* host-owned API */
      }
      this.#fetch = null
      this.#hookState = 'failed'
      this.#hookReason = 'xhr-install-unavailable'
      return
    }
    this.#hookState = 'installed'
    this.#hookReason = 'fetch-and-xhr-verified'
  }
  captureSeekQuiet(): (() => boolean) | null {
    return this.#captureSeek(true)
  }
  captureSeekOwnership(): (() => boolean) | null {
    return this.#captureSeek(false)
  }
  #captureSeek(requireQuiet: boolean): (() => boolean) | null {
    const fetch = this.#fetch,
      xhr = this.#xhr
    if (!fetch || !xhr) return null
    const { generation, epoch } = this.#context.session.get()
    const quiet = requireQuiet ? this.#context.mediaActivity.capture(generation, epoch) : () => true
    if (!quiet) return null
    const current = () => {
      try {
        if (!fetch.isInstalled() || !xhr.isInstalled() || this.#context.settings.get().disabled)
          return false
        const state = this.#context.session.get()
        return (
          !state.disabled &&
          state.generation === generation &&
          state.epoch === epoch &&
          fetch === this.#fetch &&
          xhr === this.#xhr &&
          quiet()
        )
      } catch {
        return false
      }
    }
    return current() ? current : null
  }
  snapshot(): TransportSnapshot {
    let fetchInstalled = false,
      xhrInstalled = false
    try {
      fetchInstalled = this.#fetch?.isInstalled() ?? false
    } catch {
      /* host-owned API */
    }
    try {
      xhrInstalled = this.#xhr?.isInstalled() ?? false
    } catch {
      /* host-owned API */
    }
    return Object.freeze({
      hookState:
        this.#hookState === 'installed' && (!fetchInstalled || !xhrInstalled)
          ? 'degraded'
          : this.#hookState,
      hookReason: this.#hookReason,
      fetchInstalled,
      xhrInstalled,
      ...this.#context.snapshot(),
      note: 'Native call is a script observation, not Chrome Network confirmation.',
    })
  }
  samples(now: number): readonly InFlightVideoSample[] {
    return this.#xhrAdapter?.samples(now) ?? []
  }
  arm(requestId: string, permit: EarlyRetryPermit): boolean {
    return this.#xhrAdapter?.arm(requestId, permit) ?? false
  }
  state(permit: EarlyRetryPermit): EarlyRetryActionState | null {
    return this.#xhrAdapter?.state(permit) ?? null
  }
  observations(permit: EarlyRetryPermit) {
    return this.#xhrAdapter?.observations(permit) ?? []
  }
  cancel(permit?: EarlyRetryPermit): void {
    this.#xhrAdapter?.cancel(permit)
  }
  dispose(): void {
    for (const hook of [this.#xhr, this.#fetch]) {
      try {
        hook?.restore()
      } catch {
        /* best effort */
      }
    }
    this.#xhr = null
    this.#xhrAdapter = null
    this.#fetch = null
    this.#hookState = 'not-installed'
    this.#hookReason = 'disposed'
  }
}
