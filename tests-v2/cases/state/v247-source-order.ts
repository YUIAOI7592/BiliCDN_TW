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
