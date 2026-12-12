import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { TampermonkeyStorage } from '../../../src-v2/platform/storage.ts'
import { WebRtcAdapter } from '../../../src-v2/adapters/webrtc.ts'
import {
  defaultSettings,
  SettingsStore,
  SETTINGS_KEY,
} from '../../../src-v2/state/settings-store.ts'
import { type SettingsState } from '../../../src-v2/state/settings-contracts.ts'
import { FakeStorage, DelayedSettingsStorage } from '../../support/storage.ts'
import { deferred } from '../../support/deferred.ts'
import { testScope } from '../../support/scope.ts'

test('V234 retired switches stay out of local, remote and saved settings without migration writes', async (t) => {
  const storage = new FakeStorage()
  const [fixedHost, blocked] = TRUSTED_CATALOG
  const active = {
    schema: 2,
    disabled: false,
    fixedHost,
    considerNativeSources: false,
    catalogOverrides: { [fixedHost]: true, [blocked]: false },
    updatedAt: 900,
  }
  const old = { ...active, earlyRetryEnabled: false, blockWebRtc: false, blockHttpDns: true }
  storage.set(SETTINGS_KEY, old)
  const settings = testScope(t).own(new SettingsStore(storage, () => 1000))
  assert.deepEqual(settings.get(), active)
  assert.deepEqual(storage.get(SETTINGS_KEY, null), old)
  const remote = {
    ...old,
    earlyRetryEnabled: true,
    blockWebRtc: true,
    blockHttpDns: false,
    updatedAt: 950,
  }
  storage.remote(SETTINGS_KEY, remote)
  assert.deepEqual(settings.get(), { ...active, updatedAt: 950 })
  assert.deepEqual(storage.get(SETTINGS_KEY, null), remote)
  await settings.update({ disabled: true })
  assert.deepEqual(storage.get(SETTINGS_KEY, null), { ...active, disabled: true, updatedAt: 1000 })
})

test('V234 WebRTC preserves changed descriptor flags on release', (t) => {
  const scope = testScope(t)
  const settings = scope.own(new SettingsStore(new FakeStorage(), () => 1000))
  const page = { RTCPeerConnection: class {} }
  scope.defineGlobal('unsafeWindow', { configurable: true, value: page })
  const adapter = scope.own(new WebRtcAdapter(settings))
  adapter.install()
  Object.defineProperty(page, 'RTCPeerConnection', { enumerable: false })
  const replacement = Object.getOwnPropertyDescriptor(page, 'RTCPeerConnection')
  adapter.dispose()
  assert.deepEqual(Object.getOwnPropertyDescriptor(page, 'RTCPeerConnection'), replacement)
})

test('V234 WebRTC ignores old switches and restores only owned APIs across power changes', async (t) => {
  const scope = testScope(t)
  const storage = new FakeStorage()
  const old = { schema: 2, blockWebRtc: false }
  storage.set(SETTINGS_KEY, old)
  const settings = scope.own(new SettingsStore(storage, () => 1000))
  const page = { RTCPeerConnection: class {}, mozRTCPeerConnection: class {} }
  Object.defineProperty(page, 'webkitRTCPeerConnection', {
    configurable: true,
    get: () => class {},
  })
  const original = Object.getOwnPropertyDescriptors(page)
  scope.defineGlobal('unsafeWindow', { configurable: true, value: page })
  const adapter = scope.own(new WebRtcAdapter(settings))
  adapter.install()
  for (const name of [...Object.keys(original), 'RTCDataChannel']) {
    assert.equal(typeof Object.getOwnPropertyDescriptor(page, name)?.get, 'function')
    assert.equal(Reflect.get(page, name), undefined)
  }
  await settings.update({ disabled: true })
  assert.deepEqual(Object.getOwnPropertyDescriptors(page), original)
  storage.remote(SETTINGS_KEY, { ...old, disabled: false })
  assert.equal(page.RTCPeerConnection, undefined)
  const replacement = class {}
  Object.defineProperty(page, 'RTCPeerConnection', { configurable: true, value: replacement })
  adapter.dispose()
  assert.equal(page.RTCPeerConnection, replacement)
  assert.equal(page.mozRTCPeerConnection, original.mozRTCPeerConnection.value)
  assert.equal(Object.hasOwn(page, 'RTCDataChannel'), false)
})

for (const [label, value, expected] of [
  ['new installation', undefined, true],
  ['missing field', { schema: 2 }, true],
  ['invalid field', { schema: 2, considerNativeSources: 'false' }, true],
  ['saved false', { schema: 2, considerNativeSources: false }, false],
  ['saved true', { schema: 2, considerNativeSources: true }, true],
] as const) {
  test(`V220 settings ${label} preserves preference without migration writes`, (t) => {
    const storage = new FakeStorage()
    if (value !== undefined) storage.set(SETTINGS_KEY, value)
    const before = structuredClone([...storage.values])
    const settings = testScope(t).own(new SettingsStore(storage, () => 1000))
    assert.equal(settings.get().considerNativeSources, expected)
    assert.deepEqual([...storage.values], before)
  })
}

test('reset after a wall-clock correction converges in storage, both stores and WebRTC', async (t) => {
  const scope = testScope(t)
  let now = 2_000_000
  const storage = new FakeStorage()
  storage.set(SETTINGS_KEY, { ...defaultSettings(now), disabled: true })
  let writes = 0
  const save = storage.set.bind(storage)
  storage.set = (key, value) => {
    writes++
    save(key, value)
  }

  const local = scope.own(new SettingsStore(storage, () => now))
  const remote = scope.own(new SettingsStore(storage, () => now))
  class NativePeerConnection {}
  const page = { RTCPeerConnection: NativePeerConnection }
  scope.defineGlobal('unsafeWindow', { configurable: true, value: page })
  scope.own(new WebRtcAdapter(local)).install()
  assert.equal(page.RTCPeerConnection, NativePeerConnection)

  now -= 1_800_000
  const returned = await local.reset()
  const persisted = storage.get(SETTINGS_KEY, defaultSettings(now))
  storage.remote(SETTINGS_KEY, persisted)
  assert.equal(writes, 1)
  assert.equal(persisted.disabled, false)
  assert.deepEqual(
    {
      returned,
      local: local.get(),
      remote: remote.get(),
      blocked: page.RTCPeerConnection === undefined,
    },
    { returned: persisted, local: persisted, remote: persisted, blocked: true },
  )
})

test('late settings notifications reread authority and preserve the cache on read failure', (t) => {
  const storage = new FakeStorage()
  const old = { ...defaultSettings(2_000_000), disabled: true }
  const current = defaultSettings(200_000)
  storage.set(SETTINGS_KEY, old)
  let now = old.updatedAt
  const settings = testScope(t).own(new SettingsStore(storage, () => now))
  const notifications: SettingsState[] = []
  settings.subscribe((value) => notifications.push(value))
  now = current.updatedAt
  storage.set(SETTINGS_KEY, current)
  const notify = () => {
    for (const listener of storage.listeners.get(SETTINGS_KEY) ?? []) listener(old, true)
  }
  const read = storage.readResult.bind(storage)
  storage.readResult = () => ({ ok: false })
  notify()
  assert.deepEqual(settings.get(), old)
  assert.deepEqual(notifications, [])
  storage.readResult = read
  notify()
  assert.deepEqual(settings.get(), current)
  assert.deepEqual(notifications, [current])
})

test('V220 reset enables Native only after its storage lock commits', async (t) => {
  const storage = new DelayedSettingsStorage()
  storage.set(SETTINGS_KEY, { schema: 2, considerNativeSources: false })
  const settings = testScope(t).own(new SettingsStore(storage, () => 1000))
  storage.holdNextSettingsLock = true
  const pending = settings.reset()
  assert.equal(settings.get().considerNativeSources, false)
  storage.releaseSettingsLock()
  await pending
  assert.equal(settings.get().considerNativeSources, true)
})

test('V220 failed reset retains the existing Native preference and releases suppression', async (t) => {
  const storage = new FakeStorage()
  storage.set(SETTINGS_KEY, { schema: 2, considerNativeSources: true })
  const settings = testScope(t).own(new SettingsStore(storage, () => 1000))
  storage.set = () => {
    throw new Error('controlled write failure')
  }
  await assert.rejects(settings.reset(), /controlled write failure/)
  assert.equal(settings.get().considerNativeSources, true)
})

test('V220 remote Native false and overlapping restrictive writes retain their owner', async (t) => {
  const storage = new DelayedSettingsStorage()
  const settings = testScope(t).own(new SettingsStore(storage, () => 1000))
  storage.holdNextSettingsLock = true
  const pending = settings.update({ considerNativeSources: false })
  assert.equal(settings.get().considerNativeSources, false)
  await settings.update({ considerNativeSources: true })
  assert.equal(settings.get().considerNativeSources, false)
  storage.releaseSettingsLock()
  await pending
  assert.equal(settings.get().considerNativeSources, false)
  storage.remote(SETTINGS_KEY, { schema: 2, considerNativeSources: true, updatedAt: 2000 })
  assert.equal(settings.get().considerNativeSources, true)
  storage.remote(SETTINGS_KEY, { schema: 2, considerNativeSources: false, updatedAt: 2001 })
  assert.equal(settings.get().considerNativeSources, false)
})

for (const command of ['update', 'catalog', 'reset'] as const) {
  test(`V2221 settings ${command} preserves stored settings when the locked read fails`, async (t) => {
    const scope = testScope(t)
    const [fixedHost, changedHost] = TRUSTED_CATALOG
    const saved: SettingsState = {
      ...defaultSettings(900),
      disabled: true,
      fixedHost,
      catalogOverrides: { [fixedHost]: true, [changedHost]: false },
    }
    let persisted = saved,
      failRead = false,
      writes = 0
    scope.defineGlobal('navigator', { configurable: true, value: {} })
    scope.defineGlobal('GM_addValueChangeListener', { configurable: true, value: undefined })
    scope.defineGlobal('GM_getValue', {
      configurable: true,
      value: () => {
        if (failRead) throw new Error('controlled read failure')
        return persisted
      },
    })
    scope.defineGlobal('GM_setValue', {
      configurable: true,
      value: (key: string, value: SettingsState) => {
        assert.equal(key, SETTINGS_KEY)
        persisted = value
        writes++
      },
    })
    const settings = scope.own(new SettingsStore(new TampermonkeyStorage(), () => 1000))
    const run =
      command === 'update'
        ? () => settings.update({ disabled: false, considerNativeSources: false })
        : command === 'catalog'
          ? () => settings.setCatalogEnabled(changedHost, true)
          : () => settings.reset()
    failRead = true
    await assert.rejects(run(), /settings/i)
    assert.equal(writes, 0)
    assert.deepEqual(settings.get(), saved)
    assert.equal(persisted, saved)

    failRead = false
    const expected =
      command === 'update'
        ? { ...saved, disabled: false, considerNativeSources: false, updatedAt: 1000 }
        : command === 'catalog'
          ? {
              ...saved,
              catalogOverrides: { [fixedHost]: true, [changedHost]: true },
              updatedAt: 1000,
            }
          : defaultSettings(1000)
    assert.deepEqual(await run(), expected)
    assert.deepEqual(settings.get(), expected)
    assert.deepEqual(persisted, expected)
    assert.equal(writes, 1)
  })
}

test('V2221 a settings subscriber failure cannot strand restrictive updates or hide notifications', async (t) => {
  const scope = testScope(t)
  const storage = new FakeStorage()
  const settings = scope.own(new SettingsStore(storage, () => 1000))
  scope.defer(
    settings.subscribe(() => {
      throw new Error('controlled subscriber failure')
    }),
  )
  const observed: boolean[][] = []
  scope.defer(
    settings.subscribe(({ disabled, considerNativeSources }) => {
      observed.push([disabled, considerNativeSources])
    }),
  )

  const off = await settings.update({ disabled: true, considerNativeSources: false })
  assert.equal(off.disabled, true)
  assert.equal(off.considerNativeSources, false)
  assert.deepEqual(observed[0], [false, false])
  assert.deepEqual(observed.at(-1), [true, false])
  assert.deepEqual(storage.get(SETTINGS_KEY, null), off)

  const enabled = await settings.update({ disabled: false, considerNativeSources: true })
  assert.deepEqual(settings.get(), enabled)
  assert.deepEqual(storage.get(SETTINGS_KEY, null), enabled)
  assert.deepEqual(observed.at(-1), [false, true])
})

test('V2221 settings can save a genuinely missing record', async (t) => {
  const storage = new FakeStorage()
  const settings = testScope(t).own(new SettingsStore(storage, () => 1000))
  const saved = await settings.update({ disabled: true })
  assert.deepEqual(saved, { ...defaultSettings(1000), disabled: true, updatedAt: 1001 })
  assert.deepEqual(storage.get(SETTINGS_KEY, null), saved)
})

for (const change of ['local update', 'remote notification', 'wall-clock correction'] as const) {
  test(`V2222 reset preserves a newer ${change} after saving`, async (t) => {
    const scope = testScope(t)
    const committed = deferred<void>(),
      resumeReset = deferred<void>()
    const storage = new FakeStorage()
    let now = change === 'wall-clock correction' ? 2_000_000 : 1_000
    storage.set(SETTINGS_KEY, { ...defaultSettings(now === 1_000 ? 900 : now), disabled: true })
    const withLock = storage.withLock.bind(storage)
    let hold = true,
      writes = 0
    const set = storage.set.bind(storage)
    storage.set = (key, value) => {
      writes++
      set(key, value)
    }
    storage.withLock = async (name, task) => {
      const wait = hold && name === 'settings'
      if (wait) hold = false
      const result = await withLock(name, task)
      if (wait) {
        committed.resolve()
        await resumeReset.promise
      }
      return result
    }
    const settings = scope.own(new SettingsStore(storage, () => now))
    class NativePeerConnection {}
    const page = { RTCPeerConnection: NativePeerConnection }
    scope.defineGlobal('unsafeWindow', { configurable: true, value: page })
    scope.own(new WebRtcAdapter(settings)).install()
    const observed: SettingsState[] = []
    scope.defer(settings.subscribe((value) => observed.push(value)))
    now = 1_000
    const pending = settings.reset()
    scope.defer(async () => {
      resumeReset.resolve()
      await pending
    })

    await committed.promise
    const savedAt = change === 'wall-clock correction' ? 301_000 : 1000
    assert.deepEqual(storage.get(SETTINGS_KEY, null), defaultSettings(savedAt))
    assert.equal(settings.get().considerNativeSources, false)
    assert.equal(settings.get().disabled, true)
    const newer = { ...defaultSettings(1001), disabled: true }
    if (change === 'local update') await settings.update({ disabled: true })
    else storage.remote(SETTINGS_KEY, newer)
    assert.equal(settings.get().updatedAt, 1001)
    assert.equal(page.RTCPeerConnection, NativePeerConnection)

    resumeReset.resolve()
    assert.deepEqual(await pending, newer)
    assert.deepEqual(settings.get(), newer)
    assert.deepEqual(storage.get(SETTINGS_KEY, null), newer)
    assert.deepEqual(observed.at(-1), newer)
    assert.equal(
      observed.some((value) => value.updatedAt === savedAt),
      false,
    )
    assert.equal(page.RTCPeerConnection, NativePeerConnection)
    assert.equal(writes, change === 'local update' ? 2 : 1)
  })
}
