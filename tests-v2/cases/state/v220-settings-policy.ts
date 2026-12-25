import { test } from 'node:test'
import assert from 'node:assert/strict'
import { defaultSettings } from '../../../src-v2/state/settings-store.ts'
import { settingsChange } from '../../../src-v2/state/settings-policy.ts'
import { type SettingsChange } from '../../../src-v2/state/settings-contracts.ts'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'

const cases: readonly [string, SettingsChange & Record<string, unknown>, boolean, boolean][] = [
  ['Native permission', { considerNativeSources: false }, false, false],
  ['fixed host', { fixedHost: 'upos-sz-mirrorali.bilivideo.com' }, false, false],
  [
    'Catalog policy',
    { catalogOverrides: { 'upos-sz-mirrorali.bilivideo.com': false } },
    false,
    false,
  ],
  ['disable', { disabled: true }, true, false],
  ['retired early release', { startupEarlyReleaseEnabled: false }, true, true],
  ['retired middle probe', { healthMiddleRangeEnabled: false }, true, true],
  ['retired backup diversity', { backupFamilyDiversityEnabled: false }, true, true],
  ['early retry', { earlyRetryEnabled: false }, true, true],
  ['WebRTC', { blockWebRtc: false }, true, true],
  ['HTTPDNS', { blockHttpDns: false }, true, true],
]

for (const [name, change, routeSame, measurementSame] of cases) {
  test(`V220 field comparisons preserve ${name} invalidation scope`, () => {
    const before = defaultSettings(1000),
      after = { ...before, ...change }
    assert.equal(
      settingsChange(before, after),
      !routeSame ? 'route' : measurementSame ? 'none' : 'power',
    )
  })
}

test('V246 field comparisons ignore timestamps, redundant defaults and override order', () => {
  const [a, b] = TRUSTED_CATALOG
  const before = { ...defaultSettings(1000), catalogOverrides: { [a]: true, [b]: false } }
  const copied = { ...before, updatedAt: 2000, catalogOverrides: { ...before.catalogOverrides } }
  assert.equal(settingsChange(before, copied), 'none')
  const reordered = { ...before, catalogOverrides: { [b]: false, [a]: true } }
  assert.equal(settingsChange(before, reordered), 'none')
  assert.equal(settingsChange(before, { ...before, catalogOverrides: { [b]: false } }), 'none')
  assert.equal(settingsChange(before, defaultSettings(1000)), 'route')
})
