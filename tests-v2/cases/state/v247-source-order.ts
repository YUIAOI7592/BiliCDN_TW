import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { testScope } from '../../support/scope.ts'
import { fixture, media } from '../routing/routing-fixture.ts'

function setup(t: TestContext) {
  const { session, vault } = fixture(testScope(t))
  const { generation, epoch } = session.get()
  function register(urls: string[], source: 'trusted-api' | 'player-mpd' = 'trusted-api') {
    const rep = vault.register({
      generation,
      epoch,
      kind: 'video',
      key: 'v247-order',
      codec: 'avc',
      height: 1080,
      bandwidth: 4_000_000,
      source,
      urls,
      refreshTrustedSources: true,
    })
    assert.ok(rep)
    const identity = vault.identity(rep)
    assert.ok(identity)
    return identity
  }
  return { vault, register }
}

test('V248 vault: root, active exploration, unlock and invalidation stay independent', (t) => {
  const { vault, register } = setup(t)
  const root = 'https://cdn.example.test/video.m4s'
  const backup = media('v248-backup', 'video.m4s')
  const identity = register([root, backup])
  const rep = identity.representation
  const locked = vault.candidates(rep, new Set())
  assert.equal(locked.root?.handle, vault.exactEntry(identity, root)?.handle)
  assert.deepEqual(
    locked.native.map((row) => row.host),
    [new URL(backup).host],
  )
  const unlocked = new Set([new URL(root).host])
  const both = vault.candidates(rep, unlocked)
  assert.deepEqual(
    both.native.map((row) => row.activelyExplorable),
    [false, true],
  )
  assert.ok(Object.isFrozen(both.root) && Object.isFrozen(both.native))
  assert.ok(both.native.every(Object.isFrozen))
  vault.invalidate(rep, new URL(root).host)
  const next = vault.candidates(rep, unlocked)
  assert.equal(next.root?.handle, vault.exactEntry(identity, backup)?.handle)
  assert.deepEqual(next.native, locked.native)
  vault.invalidate(rep, new URL(backup).host)
  assert.deepEqual(vault.candidates(rep, unlocked), { root: null, native: [] })
})

test('V248 vault: audio and video group limits admit refreshes at capacity', (t) => {
  const { vault, session } = fixture(testScope(t))
  const { generation, epoch } = session.get()
  for (const [kind, limit] of [
    ['audio', 64],
    ['video', 128],
  ] as const) {
    const register = (index: number, signature: string) =>
      vault.register({
        generation,
        epoch,
        kind,
        key: String(index),
        codec: kind === 'video' ? 'avc' : 'aac',
        height: kind === 'video' ? 1080 : 0,
        bandwidth: 100_000,
        urls: [media('v248-limit', `${kind}-${index}.m4s`, signature)],
        source: 'trusted-api',
        refreshTrustedSources: true,
      })
    const first = register(0, 'initial')
    assert.ok(first)
    for (let index = 1; index < limit; index++) assert.ok(register(index, 'initial'))
    assert.equal(register(limit, 'initial'), null)
    assert.equal(register(0, 'refreshed'), first)
    assert.equal(register(limit, 'again'), null)
  }
})

function permutations(urls: string[]): string[][] {
  if (!urls.length) return [[]]
  return urls.flatMap((value) =>
    permutations(urls.filter((url) => url !== value)).map((tail) => [value, ...tail]),
  )
}

test('V247 vault: every four-source order updates roles without changing handles until removal', (t) => {
  const { vault, register } = setup(t)
  const urls = TRUSTED_CATALOG.slice(0, 4).map((host) => {
    const url = new URL(media('v247-order', 'video.m4s'))
    url.hostname = host
    return url.href
  })
  const identity = register(urls)
  const handles = new Map(urls.map((url) => [url, vault.exactEntry(identity, url)!.handle]))
  const orders = permutations(urls)
  assert.equal(orders.length, 24)
  for (const order of orders) {
    assert.equal(register(order), identity)
    for (const [position, url] of order.entries()) {
      const entry = vault.exactEntry(identity, url)!
      assert.equal(entry.handle, handles.get(url))
      assert.equal(entry.role, position === 0 ? 'primary' : 'backup')
    }
  }
  const current = register(urls.slice(0, 3))
  assert.equal(vault.isCurrentIdentity(identity), false)
  for (const handle of handles.values()) assert.equal(vault.resolve(handle, current), null)
})

test('V247 vault: a missing raw MPD primary cannot be replaced by a playable backup', (t) => {
  const { vault, register } = setup(t)
  const identity = register(['', media('v247-mpd', 'video.m4s')], 'player-mpd')
  assert.equal(vault.mpdRevision(identity), null)
})

test('V247 vault: first selectable source after an opaque primary retains its backup role', (t) => {
  const { vault, register } = setup(t)
  const url = media('v247-opaque', 'backup.m4s')
  const identity = register(['https://upos-hz-mirrorakam.akamaized.net/opaque/video.blob', url])
  const backup = vault.exactEntry(identity, url)!
  assert.equal(backup.role, 'backup')
  assert.equal(vault.candidates(identity.representation, new Set()).root?.handle, backup.handle)
})
