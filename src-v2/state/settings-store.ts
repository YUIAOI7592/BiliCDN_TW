import { isCatalogHost } from '../domain/catalog.ts'
import { type StoragePort } from '../platform/storage-port.ts'
import { type SettingsChange, type SettingsState, type SettingsPort } from './settings-contracts.ts'
export const SETTINGS_KEY = 'bilicdn.v2.settings'

const BOOLEAN_DEFAULTS = Object.freeze({ disabled: false, considerNativeSources: true })
type SettingsStorage = Pick<StoragePort, 'get' | 'set' | 'listen' | 'withLock'> &
  Required<Pick<StoragePort, 'readResult'>>

export const defaultSettings = (now: number): SettingsState =>
  Object.freeze({
    schema: 2,
    ...BOOLEAN_DEFAULTS,
    fixedHost: null,
    catalogOverrides: Object.freeze({}),
    updatedAt: now,
  })

const parseSettings = (value: unknown, now: number): SettingsState => {
  if (!value || typeof value !== 'object') return defaultSettings(now)
  const raw = value as Record<string, unknown>
  if (raw.schema !== 2) return defaultSettings(now)
  const overrides: Record<string, boolean> = {}
  if (raw.catalogOverrides && typeof raw.catalogOverrides === 'object') {
    for (const [host, enabled] of Object.entries(raw.catalogOverrides as Record<string, unknown>)) {
      if (isCatalogHost(host) && typeof enabled === 'boolean') overrides[host] = enabled
    }
  }
  const fixedHost =
    typeof raw.fixedHost === 'string' && isCatalogHost(raw.fixedHost) ? raw.fixedHost : null
  const { disabled, considerNativeSources } = raw
  return Object.freeze({
    schema: 2,
    disabled: typeof disabled === 'boolean' ? disabled : BOOLEAN_DEFAULTS.disabled,
    considerNativeSources:
      typeof considerNativeSources === 'boolean'
        ? considerNativeSources
        : BOOLEAN_DEFAULTS.considerNativeSources,
    fixedHost,
    catalogOverrides: Object.freeze(overrides),
    updatedAt: Number.isFinite(raw.updatedAt)
      ? Math.min(now + 5 * 60_000, Math.max(0, Number(raw.updatedAt)))
      : now,
  })
}

export class SettingsStore implements SettingsPort {
  #pendingNativeOff = 0
  #state: SettingsState
  #revision = 0
  #listeners = new Set<(state: SettingsState) => void>()
  #stopRemote: () => void

  constructor(
    private readonly storage: SettingsStorage,
    private readonly now: () => number,
  ) {
    this.#state = parseSettings(storage.get<unknown>(SETTINGS_KEY, null), now())
    this.#stopRemote = storage.listen<unknown>(SETTINGS_KEY, (_value, remote) => {
      if (remote) this.#reconcile()
    })
  }

  get(): SettingsState {
    if (!this.#pendingNativeOff) return this.#state
    return Object.freeze({ ...this.#state, considerNativeSources: false })
  }

  networkQueryAllowed(): boolean {
    if (this.#state.disabled) return false
    const current = this.storage.readResult<unknown>(SETTINGS_KEY, null)
    if (!current.ok) return false
    if (current.value === null) return true
    const value = current.value as Record<string, unknown>
    return value?.schema === 2 && value.disabled === false && !this.#state.disabled
  }

  #holdNativeOff(): () => void {
    this.#pendingNativeOff++
    this.#emit()
    return () => {
      this.#pendingNativeOff--
      this.#emit()
    }
  }

  #readForWrite(now?: number): SettingsState {
    const result = this.storage.readResult<unknown>(SETTINGS_KEY, null)
    if (!result.ok) throw new Error('Unable to read persisted settings')
    return parseSettings(result.value, now ?? this.now())
  }

  #save(value: SettingsState, current: SettingsState, now: number) {
    const next = parseSettings(
      { ...value, schema: 2, updatedAt: Math.max(now, current.updatedAt + 1) },
      now,
    )
    const revision = ++this.#revision
    this.storage.set(SETTINGS_KEY, next)
    return { next, revision }
  }

  #reconcile(): SettingsState {
    const revision = this.#revision
    let current: SettingsState
    try {
      current = this.#readForWrite()
    } catch {
      return this.#state
    }
    return revision === this.#revision ? this.#publish(current) : this.#state
  }

  #publishSaved(saved: { next: SettingsState; revision: number }): SettingsState {
    return saved.revision === this.#revision ? this.#publish(saved.next) : this.#reconcile()
  }

  #publish(next: SettingsState): SettingsState {
    this.#revision++
    this.#state = next
    this.#emit()
    return next
  }

  subscribe(listener: (state: SettingsState) => void): () => void {
    this.#listeners.add(listener)
    return () => this.#listeners.delete(listener)
  }

  async update(change: SettingsChange): Promise<SettingsState> {
    const releaseNative = change.considerNativeSources === false ? this.#holdNativeOff() : null
    try {
      return await this.storage.withLock('settings', () => {
        const current = this.#readForWrite()
        const now = this.now()
        return this.#publishSaved(this.#save({ ...current, ...change }, current, now))
      })
    } finally {
      releaseNative?.()
    }
  }

  async setCatalogEnabled(host: string, enabled: boolean): Promise<SettingsState> {
    if (!isCatalogHost(host)) throw new TypeError('Unknown Catalog host')
    return await this.storage.withLock('settings', () => {
      const now = this.now(),
        current = this.#readForWrite(now)
      return this.#publishSaved(
        this.#save(
          { ...current, catalogOverrides: { ...current.catalogOverrides, [host]: enabled } },
          current,
          now,
        ),
      )
    })
  }

  async reset(): Promise<SettingsState> {
    const release = this.#holdNativeOff()
    try {
      const saved = await this.storage.withLock('settings', () => {
        const now = this.now(),
          current = this.#readForWrite(now)
        return this.#save(defaultSettings(now), current, now)
      })
      // Reset publishes after lock completion, unlike the update commands.
      return this.#publishSaved(saved)
    } finally {
      release()
    }
  }

  dispose(): void {
    this.#stopRemote()
    this.#listeners.clear()
  }
  #emit(): void {
    const state = this.get()
    for (const listener of this.#listeners) {
      try {
        listener(state)
      } catch {
        // A failed observer cannot interrupt other notifications or settings cleanup.
      }
    }
  }
}
