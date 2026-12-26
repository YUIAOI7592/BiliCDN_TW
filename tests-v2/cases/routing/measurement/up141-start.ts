import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { setImmediate as nextTurn } from 'node:timers/promises'
import { MeasurementController } from '../../../../src-v2/application/measurement/measurement-controller.ts'
import { type RangeProbeResult } from '../../../../src-v2/application/measurement/measurement-contracts.ts'
import { MeasurementMetaStore } from '../../../../src-v2/state/measurement-meta-store.ts'
import { measurementRoutes } from '../../../support/controllers.ts'
import { testScope } from '../../../support/scope.ts'
import { fixture, dash, media } from '../routing-fixture.ts'
import { deferred } from '../../../support/deferred.ts'
import {
  fixture as runtimeFixture,
  media as runtimeMedia,
} from '../../../support/runtime-fixture.ts'
import { startupLabel } from '../../../../src-v2/ui/labels.ts'

function startup(t: TestContext, cached = false) {
  const scope = testScope(t),
    f = fixture(scope),
    url = media('up141', 'video.m4s')
  f.adapter.transform(dash(url))
  const identity = f.vault.contextForUrl(url)!
  const candidates = ['upos-sz-mirrorali.bilivideo.com', 'upos-sz-mirrorcos.bilivideo.com'].map(
    (host) => ({
      host,
      type: 'catalog-generated' as const,
      url,
      original: false,
      cachedSafeMbps: cached ? 20 : null,
      context: identity,
    }),
  )
  const pending: ReturnType<typeof deferred<RangeProbeResult>>[] = [],
    signals: AbortSignal[] = []
  const recorded: string[] = [],
    decisions: string[] = [],
    settled: string[] = [],
    disconnected: string[] = []
  const controller = scope.own(
    new MeasurementController(
      measurementRoutes({
        startupOptions: () => ({
          candidates,
          demand: { kind: 'video', requiredMbps: 1, highDemand: false },
          originalHost: '',
        }),
        startupDisconnected: (context) => {
          assert.equal(context, identity)
          disconnected.push(context.kind)
        },
        noteStartupProbeResult: (candidate) => settled.push(candidate.host),
        commitStartupChoice: (_url, candidate) => {
          if (!candidate) return null
          decisions.push(candidate.host)
          return { host: candidate.host }
        },
        recordStartupSuccess: async (candidate) => {
          recorded.push(candidate.host)
        },
      }),
      new MeasurementMetaStore(f.storage, f.clock.now),
      {
        read: async ({ signal }) => {
          const result = deferred<RangeProbeResult>()
          pending.push(result)
          signals.push(signal)
          return await result.promise
        },
      },
      f.clock.now,
      f.clock,
      undefined,
      () => 0,
      f.settings,
      f.clock.now,
    ),
  )
  const measured = (bytes = 256 * 1024, elapsedMs = 500): RangeProbeResult => ({
    bytes,
    elapsedMs,
    ttfbMs: 5,
    status: 206,
    directRange: true,
    reason: 'measured',
  })
  return {
    f,
    controller,
    url,
    pending,
    signals,
    recorded,
    decisions,
    measured,
    disconnected,
    settled,
  }
}

test('V231 measurement: startup network exhaustion opens only the matching reconnect path without new budget', async (t) => {
  const f = startup(t)
  const first = f.controller.prepareStartup(f.url)
  for (const work of f.pending)
    work.resolve({ ...f.measured(0), directRange: false, status: null, reason: 'network' })
  await first
  assert.deepEqual(f.disconnected, ['video'])
  assert.equal(f.controller.snapshot().startup?.result, 'none')
  await f.controller.prepareStartup(f.url)
  assert.equal(f.pending.length, 2)
  assert.deepEqual(f.recorded, [])
})

test('UP141-START qualified Catalog releases 2500ms before hanging tail and seals late learning', async (t) => {
  const f = startup(t)
  assert.deepEqual(f.controller.snapshot().startup, { state: 'idle', reason: 'not-requested' })
  let released = false
  const wait = f.controller.prepareStartup(f.url).then(() => {
    released = true
  })
  assert.deepEqual(f.controller.snapshot().startup, {
    state: 'running',
    reason: 'player-media-request',
  })
  f.f.clock.advance(500)
  f.pending[0]!.resolve(f.measured())
  await nextTurn()
  assert.equal(released, true)
  assert.deepEqual(f.controller.snapshot().startup, {
    state: 'complete',
    result: 'adequate',
    elapsedMs: 500,
    reason: 'qualified-early',
  })
  assert.ok(f.signals.every((signal) => signal.aborted))
  assert.equal(f.f.clock.pendingCount, 0)
  f.pending[1]!.resolve(f.measured(512 * 1024, 50))
  await wait
  await nextTurn()
  assert.deepEqual(f.decisions, ['upos-sz-mirrorali.bilivideo.com'])
  assert.deepEqual(f.recorded, f.decisions)
  assert.deepEqual(f.settled, f.decisions)
  assert.deepEqual(f.controller.startupFallbackHosts(), f.decisions)
  f.controller.reset()
  await f.controller.prepareStartup(f.url)
  assert.equal(f.pending.length, 2, 'reset must not replenish the per-tab budget')
})

test('V2218 startup below demand waits common deadline, preserves probe count and seals late learning', async (t) => {
  const f = startup(t)
  let released = false
  const wait = f.controller.prepareStartup(f.url).then(() => {
    released = true
  })
  f.f.clock.advance(500)
  f.pending[0]!.resolve(f.measured(65536, 2000))
  await nextTurn()
  assert.equal(released, false)
  f.f.clock.advance(2500)
  await wait
  assert.equal(f.controller.snapshot().startup?.elapsedMs, 3000)
  assert.equal(f.pending.length, 2)
  f.pending[1]!.resolve(f.measured())
  await nextTurn()
  assert.equal(f.recorded.length, 1)
})

test('UP141-TEST startup policy change releases owned gate but never renews startup budget', async (t) => {
  const pending = deferred<RangeProbeResult>(),
    signals: AbortSignal[] = []
  const f = runtimeFixture(t, undefined, {
    read: ({ signal }) => {
      signals.push(signal)
      return pending.promise
    },
  })
  const payload = runtimeMedia(141)
  assert.ok(f.playurl.transform(payload).accepted)
  assert.ok(f.measurement instanceof MeasurementController)
  const url = payload.data.dash.video[0]!.base_url
  const wait = f.measurement.prepareStartup(url)
  const count = signals.length
  assert.ok(count > 0)
  await f.settings.update({ considerNativeSources: true })
  await wait
  const cancelled = f.measurement.snapshot().startup
  assert.equal(cancelled?.state, 'cancelled')
  assert.equal(cancelled.reason, 'route-policy-changed')
  assert.match(startupLabel(cancelled.state, cancelled.reason, cancelled.result), /設定.*取消/)
  assert.ok(signals.every((signal) => signal.aborted))
  pending.resolve({
    bytes: 262144,
    elapsedMs: 100,
    ttfbMs: 5,
    status: 206,
    directRange: true,
    reason: 'measured',
  })
  await nextTurn()
  await f.settings.update({ considerNativeSources: false })
  await f.measurement.prepareStartup(url)
  assert.deepEqual(f.measurement.snapshot().startup, cancelled)
  assert.equal(signals.length, count)
  assert.deepEqual(f.deps.evidence.list(), [], 'a late result cannot teach stale startup evidence')
})

test('UP141-START cached candidate must complete all 16KiB before early release', async (t) => {
  const f = startup(t, true)
  let released = false
  const wait = f.controller.prepareStartup(f.url).then(() => {
    released = true
  })
  f.f.clock.advance(500)
  f.pending[0]!.resolve(f.measured(1024))
  await nextTurn()
  assert.equal(released, false)
  f.f.clock.advance(100)
  f.pending[1]!.resolve(f.measured(16 * 1024))
  await wait
  assert.deepEqual(f.settled, [
    'upos-sz-mirrorali.bilivideo.com',
    'upos-sz-mirrorcos.bilivideo.com',
  ])
  assert.deepEqual(f.decisions, ['upos-sz-mirrorcos.bilivideo.com'])
  assert.deepEqual(f.controller.startupFallbackHosts(), f.decisions)
  assert.deepEqual(f.recorded, [], 'cached reachability cannot refresh either speed')
})

test('UP141-START reset promptly releases a gate even when a probe ignores cancellation', async (t) => {
  const f = startup(t)
  let released = false
  const wait = f.controller.prepareStartup(f.url).then(() => {
    released = true
  })
  f.controller.reset()
  await nextTurn()
  assert.equal(released, true)
  assert.equal(f.f.clock.pendingCount, 0)
  for (const result of f.pending) result.resolve(f.measured())
  await wait
  assert.equal(f.decisions.length, 0)
  assert.equal(f.recorded.length, 0)
})
