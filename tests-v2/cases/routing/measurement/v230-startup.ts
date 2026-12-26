import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fixture, dash, media } from '../routing-fixture.ts'
import { testScope } from '../../../support/scope.ts'
import { MeasurementController } from '../../../../src-v2/application/measurement/measurement-controller.ts'
import { MeasurementMetaStore } from '../../../../src-v2/state/measurement-meta-store.ts'
import { deferred } from '../../../support/deferred.ts'
import { type RangeProbeResult } from '../../../../src-v2/application/measurement/measurement-contracts.ts'
import { start, finish } from '../../../support/route-dispatch.ts'
import { TRUSTED_CATALOG } from '../../../../src-v2/domain/catalog.ts'
for (const mode of ['root-original', 'native-signed', 'catalog-generated', 'catalog-only'] as const)
  test(`V230 first adequate ${mode} seals the shared startup window`, async (t) => {
    const type = mode === 'catalog-only' ? 'catalog-generated' : mode
    const scope = testScope(t),
      f = fixture(scope),
      url = media('v230-source', 'video.m4s'),
      body = dash(url),
      backup = new URL(url)
    backup.hostname = 'upos-sz-mirrorbos.bilivideo.com'
    body.data.dash.video[0]!.backup_url.push(backup.href)
    await f.settings.update({ considerNativeSources: mode !== 'catalog-only' })
    assert.equal(f.adapter.transform(body).accepted, true)
    const candidate = f.routes.startupOptions(url)!.candidates.find((c) => c.type === type)
    assert.ok(candidate)
    const pending = new Map<string, ReturnType<typeof deferred<RangeProbeResult>>>(),
      signals: AbortSignal[] = []
    const controller = scope.own(
      new MeasurementController(
        f.routes,
        new MeasurementMetaStore(f.storage, f.clock.now),
        {
          read: async (input) => {
            const d = deferred<RangeProbeResult>()
            pending.set(input.host!, d)
            signals.push(input.signal)
            return d.promise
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
    let done = false
    const gate = controller.prepareStartup(url).then(() => {
      done = true
    })
    assert.equal(pending.size, 3)
    assert.equal(signals.length, 3)
    pending.get(candidate.host)!.resolve({
      bytes: 262144,
      elapsedMs: 50,
      ttfbMs: 1,
      status: 206,
      directRange: true,
      reason: 'measured',
      timingBasis: 'probe-reader',
      speedEligible: true,
    })
    for (let i = 0; i < 16; i++) await Promise.resolve()
    assert.equal(done, true)
    await gate
    const selected = f.routes.apply(url)
    assert.equal(selected.decision.reason, 'startup-preflight')
    assert.equal(selected.decision.host, candidate.host)
    assert.equal(selected.url, candidate.url)
    assert.deepEqual(controller.startupFallbackHosts(), [candidate.host])
    assert.equal(controller.snapshot().startup?.reason, 'qualified-early')
    assert.ok(signals.every((s) => s.aborted))
    assert.equal(f.clock.pendingCount, 0)
    const saved = controller.snapshot()
    for (const d of pending.values())
      d.resolve({
        bytes: 524288,
        elapsedMs: 1,
        ttfbMs: 0,
        status: 206,
        directRange: true,
        reason: 'late',
        timingBasis: 'probe-reader',
      })
    for (let i = 0; i < 8; i++) await Promise.resolve()
    assert.equal(f.routes.apply(url).decision, selected.decision)
    assert.deepEqual(controller.startupFallbackHosts(), [candidate.host])
    assert.deepEqual(
      controller.snapshot(),
      saved,
      'late fastest result cannot replace the first adequate winner',
    )
  })

test('V230 startup rechecks changed playback demand without reopening its deadline', async (t) => {
  const scope = testScope(t),
    f = fixture(scope),
    url = media('v230-rate', 'video.m4s')
  assert.equal(f.adapter.transform(dash(url)).accepted, true)
  f.routes.observePlaybackRate(1)
  const pending: ReturnType<typeof deferred<RangeProbeResult>>[] = []
  const controller = scope.own(
    new MeasurementController(
      f.routes,
      new MeasurementMetaStore(f.storage, f.clock.now),
      {
        read: async () => {
          const d = deferred<RangeProbeResult>()
          pending.push(d)
          return d.promise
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
  let done = false
  const gate = controller.prepareStartup(url).then(() => {
    done = true
  })
  f.routes.observePlaybackRate(2)
  pending[0]!.resolve({
    bytes: 65536,
    elapsedMs: 50,
    ttfbMs: 1,
    status: 206,
    directRange: true,
    reason: 'measured',
    timingBasis: 'probe-reader',
    speedEligible: true,
  })
  for (let i = 0; i < 16; i++) await Promise.resolve()
  assert.equal(done, false)
  f.clock.advance(3000)
  await gate
  assert.equal(controller.snapshot().startup?.result, 'insufficient')
  assert.equal(controller.snapshot().startup?.elapsedMs, 3000)
})

test('V230 transport failure carries its timing basis into recovery ranking', async (t) => {
  const f = fixture(testScope(t)),
    url = media('v230-failure-basis', 'video.m4s')
  assert.equal(f.adapter.transform(dash(url)).accepted, true)
  await finish(f, start(f, url, 1))
  await finish(f, start(f, url, 2))
  const a = TRUSTED_CATALOG[2]!,
    b = TRUSTED_CATALOG[3]!
  for (const [host, rate, wait, elapsed] of [
    [a, 10, 10, 800],
    [b, 20, 300, 400],
  ] as const)
    for (const i of [0, 1])
      await f.evidence.record(host, 'video', {
        requestId: host + i,
        at: f.clock.now(),
        source: 'transport',
        outcome: 'success',
        throughputMbps: rate,
        ttfbMs: wait,
        failureKind: null,
        bytes: 1_000_000,
        elapsedMs: elapsed,
        timingBasis: 'xhr-terminal',
      })
  const work = start(f, url, 3, 'video', 'xhr-terminal', 65536),
    r = f.routes.latestRequested('video')!
  f.routes.observePlaybackFacts({
    generation: r.generation,
    epoch: r.epoch,
    representation: r.representation,
    authorityRevision: r.authorityRevision!,
    routePolicyRevision: r.routePolicyRevision,
    selectionRevision: r.selectionRevision!,
    sampledAt: f.clock.now(),
    sampledTick: f.clock.monotonicNow(),
    playbackRate: 2,
    bufferAheadSec: 2,
    playableBufferSec: 1,
    playbackRevision: 0,
  })
  await finish(f, work, true)
  assert.equal(
    f.routes.snapshot().fallback.video?.plannedHost,
    a,
    'matching completion beats greater overall rate after an actual failure',
  )
})
