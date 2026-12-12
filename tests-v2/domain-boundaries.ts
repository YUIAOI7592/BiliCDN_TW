import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { TestContext } from 'node:test'
import {
  isPlayurlApi,
  TRUSTED_CATALOG,
  DEFAULT_UNAVAILABLE_HOSTS,
} from '../src-v2/domain/catalog.ts'
import {
  catalogRestrictions,
  catalogCandidates,
  hardRestriction,
} from '../src-v2/domain/route-policy.ts'
import { backupOutputPlan, catalogOutputPlan } from '../src-v2/domain/player-output-plan.ts'
import { testScope } from './support/scope.ts'

async function checkExplicitUrlBases(t: TestContext): Promise<void> {
  testScope(t)
  assert.strictEqual(typeof location, 'undefined', 'domain suite has no browser location')
  assert.strictEqual(
    isPlayurlApi('https://api.bilibili.com/x/player/wbi/playurl'),
    true,
    'absolute playurl classification is independent of browser globals',
  )
  assert.strictEqual(
    isPlayurlApi('/x/player/wbi/playurl', 'https://api.bilibili.com/'),
    true,
    'relative playurl uses explicit base',
  )
  assert.strictEqual(
    isPlayurlApi('/x/player/wbi/playurl', 'https://www.bilibili.com/'),
    false,
    'base host does not grant API authority',
  )
  assert.strictEqual(
    isPlayurlApi('/x/player/wbi/playurl'),
    false,
    'relative URL without base is not admitted',
  )
  const primary = TRUSTED_CATALOG[0]!
  const other = TRUSTED_CATALOG[1]!
  const restrictions = catalogRestrictions({ [primary]: false, [other]: true })
  assert.strictEqual(
    restrictions.disabledCatalogHosts.has(primary),
    true,
    'explicit Catalog disable enters the restriction snapshot',
  )
  assert.strictEqual(
    restrictions.disabledCatalogHosts.has(other),
    false,
    'explicit Catalog enable does not override another host',
  )
  assert.deepEqual(
    catalogCandidates('audio', new Set([primary])),
    TRUSTED_CATALOG.slice(1).map((host) => ({
      type: 'catalog-generated',
      host,
      kind: 'audio',
    })),
    'candidate construction preserves the complete inventory, media kind, order and exclusions',
  )
}

async function checkRestrictionPrecedence(t: TestContext): Promise<void> {
  testScope(t)
  const primary = TRUSTED_CATALOG[0]!,
    next = TRUSTED_CATALOG[1]!
  const restrictionInput = {
    blackHosts: new Set([primary]),
    deadHosts: new Set([primary]),
    overrides: { [primary]: false },
    circuitUntil: 101,
  }
  assert.strictEqual(
    hardRestriction(primary, restrictionInput, 100),
    'black',
    'blacklist takes priority over other restrictions',
  )
  assert.strictEqual(
    hardRestriction(primary, { ...restrictionInput, blackHosts: new Set() }, 100),
    'dead',
    'dead restriction precedes Catalog settings',
  )
  assert.strictEqual(
    hardRestriction(
      primary,
      { ...restrictionInput, blackHosts: new Set(), deadHosts: new Set() },
      100,
    ),
    'catalog-disabled',
    'explicit Catalog restriction precedes circuit',
  )
  assert.strictEqual(
    hardRestriction(
      primary,
      { blackHosts: new Set(), deadHosts: new Set(), overrides: {}, circuitUntil: 100 },
      100,
    ),
    null,
    'expired circuit does not block a legal route',
  )
  const candidates = [
    { index: 0, host: primary, allowed: false },
    { index: 1, host: next, allowed: true },
    { index: 2, host: primary, allowed: true },
    { index: 3, host: next, allowed: true },
  ]
  assert.strictEqual(
    backupOutputPlan(primary, candidates, false).join(','),
    '1,2,3',
    'backup policy prioritizes distinct hosts before same-host entries',
  )
}

async function checkCatalogBackupOrder(t: TestContext): Promise<void> {
  testScope(t)
  const primary = TRUSTED_CATALOG[0]!,
    next = TRUSTED_CATALOG[1]!
  const catalog = catalogOutputPlan(
    primary,
    ['not-catalog.example', next, next],
    new Set([primary]),
  )
  assert.deepEqual(catalog, [next, ...TRUSTED_CATALOG.slice(2, 6)])
  const same = 'upos-sz-mirrorali.bilivideo.com',
    diverse = 'upos-sz-mirrorbos.bilivideo.com',
    unavailable = 'upos-sz-mirrorhw.bilivideo.com'
  const measured = catalogOutputPlan(
    'upos-sz-mirroraliov.bilivideo.com',
    [same, diverse, unavailable],
    new Set([unavailable]),
    new Set([same, diverse]),
  )
  assert.deepEqual(measured.slice(0, 2), [diverse, same])
  assert.equal(measured.length, 5)
  assert.equal(measured.includes(unavailable), false)
}

test('V234 all fourteen Catalog hosts are usable by default and explicit restrictions still win', (t) => {
  testScope(t)
  assert.equal(new Set(TRUSTED_CATALOG).size, 14)
  assert.equal(DEFAULT_UNAVAILABLE_HOSTS.size, 0)
  assert.equal(catalogRestrictions({}).defaultUnavailableHosts.size, 0)
  for (const host of TRUSTED_CATALOG) {
    const open = {
      blackHosts: new Set<string>(),
      deadHosts: new Set<string>(),
      overrides: {},
      circuitUntil: 0,
    }
    const enabled = { ...open, overrides: { [host]: true } }
    assert.equal(hardRestriction(host, open, 100), null, host)
    assert.equal(
      hardRestriction(host, { ...open, overrides: { [host]: false } }, 100),
      'catalog-disabled',
    )
    assert.equal(hardRestriction(host, { ...enabled, blackHosts: new Set([host]) }, 100), 'black')
    assert.equal(hardRestriction(host, { ...enabled, deadHosts: new Set([host]) }, 100), 'dead')
    assert.equal(hardRestriction(host, { ...enabled, circuitUntil: 101 }, 100), 'circuit-open')
    assert.equal(hardRestriction(host, { ...open, fixedHost: host }, 100), null)
  }
})

test('domain suite has no browser location [1]', { timeout: 5000 }, async (t) => {
  await checkExplicitUrlBases(t)
})
test('blacklist takes priority over other restrictions [2]', { timeout: 5000 }, async (t) => {
  await checkRestrictionPrecedence(t)
})
test(
  'Catalog backup preferences retain stable first occurrence [3]',
  { timeout: 5000 },
  async (t) => {
    await checkCatalogBackupOrder(t)
  },
)
