import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { MeasurementController } from '../../../src-v2/application/measurement/measurement-controller.ts'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { FRESH_EVIDENCE_MS } from '../../../src-v2/domain/evidence.ts'
import { startupCapacityPool, startupSelection } from '../../../src-v2/domain/startup-policy.ts'
import { MeasurementMetaStore } from '../../../src-v2/state/measurement-meta-store.ts'
import { testScope } from '../../support/scope.ts'
import { dash, fixture, media } from './routing-fixture.ts'

test('V248 startup: exploration shares three slots and keeps cursor order within a priority', () => {
  const fresh = {
    capacityConfidence: 'sufficient' as const,
    demandRatio: 2,
    safeThroughputMbps: 40,
    revalidationRequired: false,
    safePayloadMbps: null,
    predictionTtfbMs: null,
    candidateOrder: 0,
  }
  const second = { ...fresh, candidateOrder: 1 }
  const third = { ...fresh, candidateOrder: 2 }
  const missing = {
    ...fresh,
    capacityConfidence: 'missing' as const,
    demandRatio: null,
    safeThroughputMbps: null,
    candidateOrder: 3,
  }
  const past = { ...fresh, capacityConfidence: 'historical' as const, candidateOrder: 4 }
  const due = { ...past, revalidationRequired: true, candidateOrder: 5 }
  const later = { ...due, safeThroughputMbps: 80, candidateOrder: 6 }
  const input = [later, past, third, due, missing, second, fresh]
  const { ranked, exploration } = startupCapacityPool(input)
  assert.equal(exploration, due)
  assert.deepEqual(startupSelection(ranked, exploration), [fresh, second, due])
  assert.deepEqual(startupSelection(ranked, null), [fresh, second, third])
  assert.deepEqual(startupSelection([fresh, due, missing, past], due), [fresh, due, missing])
  assert.equal(startupCapacityPool([fresh, past, missing]).exploration, missing)
  assert.equal(startupCapacityPool([fresh, past]).exploration, past)
  assert.equal(startupCapacityPool([later, missing]).exploration, null)
  assert.deepEqual(startupSelection([], undefined), [])
})

function setup(t: TestContext, highDemand = false) {
  const scope = testScope(t)
  const f = fixture(scope)
  const url = media('v247', 'video.m4s')
  const payload = dash(url)
  if (highDemand) payload.data.dash.video[0]!.bandwidth = 16_000_000
  assert.ok(f.adapter.transform(payload).accepted)
  const probes: { host: string; limit: number }[] = []
  const meta = new MeasurementMetaStore(f.storage, f.clock.now)
  const control = scope.own(
    new MeasurementController(
      f.routes,
      meta,
      {
        async read({ host, limit }) {
          assert.ok(host)
          probes.push({ host, limit })
          return {
            bytes: 1024,
            elapsedMs: 100,
            ttfbMs: 10,
            status: 206,
            directRange: true,
            reason: 'short-response',
          }
        },
      },
      f.clock.now,
      f.clock,
      f.vault,
      () => 0,
      f.settings,
      f.clock.monotonicNow,
    ),
  )
  return { ...f, url, probes, control, meta }
}

for (const high of [false, true]) {
  for (const timing of ['before', 'exact', 'after', 'cross'] as const) {
    test(`V247 startup: ranking chooses probe size at five minutes ${timing} high=${high}`, async (t) => {
      const f = setup(t, high)
      const host = TRUSTED_CATALOG[0]
      await f.evidence.record(host, 'video', {
        requestId: 'v247-speed',
        at: f.clock.now(),
        source: 'transport',
        outcome: 'success',
        throughputMbps: 80,
        ttfbMs: 20,
        failureKind: null,
        bytes: 1_000_000,
        elapsedMs: 100,
      })
      f.clock.advance(FRESH_EVIDENCE_MS + (timing === 'before' ? -1 : timing === 'after' ? 1 : 0))
      // Cross the boundary while admitting the second station, after reading the first.
      const isInvalid = f.vault.isInvalid.bind(f.vault)
      let advanced = false
      f.vault.isInvalid = (rep, current) => {
        if (timing === 'cross' && !advanced && current === TRUSTED_CATALOG[1]) {
          f.clock.advance(1)
          advanced = true
        }
        return isInvalid(rep, current)
      }
      await f.control.prepareStartup(f.url)
      assert.equal(advanced, timing === 'cross')
      assert.equal(f.probes.length, 3)
      const expired = timing === 'after' || timing === 'cross'
      const limit = (expired ? (high ? 512 : 256) : 16) * 1024
      assert.deepEqual(
        f.probes.filter((p) => p.host === host),
        [{ host, limit }],
      )
    })
  }
}

test('V247 startup: eligibility checks neither rank nor reserve work, even for a joining request', async (t) => {
  const f = setup(t)
  const options = f.routes.startupOptions.bind(f.routes)
  let plans = 0
  f.routes.startupOptions = (...args) => {
    plans++
    return options(...args)
  }
  const before = f.meta.get()
  assert.ok(f.control.willGateStartup(f.url))
  assert.deepEqual(f.meta.get(), before)
  assert.equal(plans, 0)
  assert.equal(f.probes.length, 0)
  const first = f.control.prepareStartup(f.url)
  assert.ok(f.control.willGateStartup(f.url))
  await Promise.all([first, f.control.prepareStartup(f.url)])
  assert.equal(plans, 1)
  assert.deepEqual(
    f.probes.map((row) => row.host),
    TRUSTED_CATALOG.slice(0, 3),
  )
})

for (const change of ['fixed', 'disabled', 'revoked', 'excluded'] as const) {
  test(`V247 startup: admission is rechecked before reservation when ${change}`, async (t) => {
    const f = setup(t)
    assert.ok(f.control.willGateStartup(f.url))
    if (change === 'fixed') await f.settings.update({ fixedHost: TRUSTED_CATALOG[0] })
    if (change === 'disabled') f.session.beginGeneration(true)
    if (change === 'revoked') {
      const state = f.session.beginGeneration(false)
      f.vault.reset(state.generation, state.epoch)
    }
    if (change === 'excluded')
      await f.settings.update({
        catalogOverrides: Object.fromEntries(TRUSTED_CATALOG.map((host) => [host, false])),
      })
    await f.control.prepareStartup(f.url)
    assert.equal(f.probes.length, 0)
    assert.equal(f.meta.get().catalogCursor, 0)
    assert.equal(f.control.willGateStartup(f.url), false)
  })
}

for (const status of [403, 404, 410, 500]) {
  test(`V247 preview: refill five legal backups and scope HTTP ${status} to its resource`, async (t) => {
    const f = setup(t)
    await f.settings.update({ catalogOverrides: { [TRUSTED_CATALOG[3]]: false } })
    const first = f.routes.startupOptions(f.url)!.candidates[0]!
    f.routes.noteStartupProbeResult(first, status)
    const preview = (url: string) => {
      const output = f.routes.previewCatalogOutput([url], 'video')!
      return [output.primary, ...output.backups].map((value) => new URL(value).hostname)
    }
    const eligible = TRUSTED_CATALOG.filter((host) => host !== TRUSTED_CATALOG[3])
    assert.deepEqual(preview(f.url), status === 500 ? eligible.slice(0, 6) : eligible.slice(1, 7))
    assert.deepEqual(preview(media('unrelated', 'video.m4s')), eligible.slice(0, 6))
    await f.settings.update({ fixedHost: TRUSTED_CATALOG[1] })
    assert.deepEqual(preview(f.url), [TRUSTED_CATALOG[1]])
  })
}
