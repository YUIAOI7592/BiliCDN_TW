import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { EvidenceStore, EVIDENCE_KEY } from '../../../src-v2/state/evidence-store.ts'
import { createRuntimeIds } from '../../../src-v2/platform/runtime-ids.ts'
import { evidenceMetrics, EVIDENCE_TTL_MS } from '../../../src-v2/domain/evidence.ts'
import type { EvidenceSample } from '../../../src-v2/domain/evidence-model.ts'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { SharedEvidenceStorage } from '../../support/shared-evidence-storage.ts'
import { testScope } from '../../support/scope.ts'
import { FakeClock } from '../../support/clock.ts'
import { fixture, dash, media } from '../routing/routing-fixture.ts'
import { start, finish } from '../../support/route-dispatch.ts'
import { MeasurementController } from '../../../src-v2/application/measurement/measurement-controller.ts'
import { MeasurementMetaStore } from '../../../src-v2/state/measurement-meta-store.ts'
import type { RangeProbeResult } from '../../../src-v2/application/measurement/measurement-contracts.ts'
import { deferred } from '../../support/deferred.ts'

// Only an explicit learning clear may retire old-tab speed data.
const legacyKey = 'bilicdn.v2.network'
const host = TRUSTED_CATALOG[0]
function stores(t: TestContext) {
  const scope = testScope(t)
  const storage = new SharedEvidenceStorage()
  const clock = scope.own(new FakeClock())
  const setup = () => scope.own(new EvidenceStore(storage, clock.now, createRuntimeIds()))
  let id = 0
  const success = (throughputMbps: number): EvidenceSample => ({
    requestId: 'v244-' + ++id,
    source: 'transport',
    outcome: 'success',
    at: clock.now(),
    throughputMbps,
    ttfbMs: throughputMbps + 10,
    failureKind: null,
  })
  return { scope, storage, clock, setup, success, evidence: setup() }
}

for (const enabled of [true, false]) {
  test(`V244 shared: ignore retired speed rows and preserve common history with legacy enabled=${enabled}`, async (t) => {
    const { evidence, success, setup, storage, clock } = stores(t)
    await evidence.record(host, 'video', success(20))
    await evidence.record(host, 'video', success(20))
    await evidence.record(host, 'audio', success(10))
    const recordId = evidence.control(host, 'video').stamp!.recordId
    const old = {
      schema: 1,
      enabled,
      generation: 3,
      groups: [
        {
          id: 'a'.repeat(64),
          rows: [{ host, kind: 'video', recordId, samples: [success(90), success(90)] }],
        },
      ],
    }
    storage.set(legacyKey, old)
    const next = setup()
    const read = () => evidenceMetrics(next.get(host, 'video'), clock.now())
    assert.equal(read().safeThroughputMbps, 20)
    assert.equal(read().medianTtfbMs, 30)
    assert.equal(evidenceMetrics(next.get(host, 'audio'), clock.now()).medianTtfbMs, 20)
    assert.equal(storage.listeners.has(legacyKey), false)
    await next.record(host, 'video', {
      ...success(0),
      throughputMbps: null,
      outcome: 'failure',
      failureKind: 'http-5xx',
    })
    const control = next.control(host, 'video')
    assert.ok(control.until > clock.now())
    next.networkChanged()
    assert.equal(read().state, 'circuit-open')
    assert.deepEqual(next.control(host, 'video'), control)
    assert.deepEqual(storage.get(legacyKey, null), old)
    storage.remote(legacyKey, { ...old, generation: 4 })
    await next.clear()
    assert.deepEqual(storage.get(legacyKey, null), {
      schema: 1,
      enabled: false,
      generation: 5,
      groups: [],
    })
    storage.remote(legacyKey, old)
    const reopened = setup()
    assert.equal(reopened.get(host, 'video'), null)
    await reopened.record(host, 'video', success(35))
    assert.deepEqual(
      reopened.get(host, 'video')?.samples.map((row) => row.throughputMbps),
      [35],
    )
  })
}

test('V244 shared: changed connectivity invalidates pending success under the evidence lock', async (t) => {
  const { evidence, success, storage, setup } = stores(t)
  const entered = deferred<void>()
  const release = deferred<void>()
  const blocker = storage.withLock('routeEvidence', async () => {
    entered.resolve()
    await release.promise
  })
  await entered.promise
  const pending = evidence.commit(host, 'video', success(90), {})
  await Promise.resolve()
  evidence.networkChanged()
  release.resolve()
  await blocker
  assert.equal((await pending).status, 'invalid')
  assert.equal(storage.values.has(EVIDENCE_KEY), false)
  const tab = setup()
  await Promise.all([
    evidence.record(host, 'video', success(10)),
    tab.record(host, 'video', success(30)),
  ])
  assert.deepEqual(
    setup()
      .get(host, 'video')!
      .samples.map((row) => row.throughputMbps),
    [10, 30],
  )
})

test('V244 shared: keep twelve samples, inclusive TTL and no extra key even without coordination', async (t) => {
  const { storage, evidence, success, setup, clock } = stores(t)
  storage.sharedLockAvailable = () => false
  for (let i = 0; i < 13; i++) await evidence.record(host, 'video', success(i + 1))
  assert.equal(evidence.get(host, 'video')?.samples.length, 12)
  clock.advance(EVIDENCE_TTL_MS)
  assert.equal(setup().get(host, 'video')?.samples.length, 12)
  clock.advance(1)
  assert.equal(setup().get(host, 'video')?.samples.length, 0)
  await evidence.clear()
  assert.deepEqual([...storage.values.keys()], [EVIDENCE_KEY])
})

test('V244 shared: a rejected legacy clear never silently reports success or loses common records', async (t) => {
  const { evidence, success, storage } = stores(t)
  storage.set(legacyKey, { schema: 1, enabled: true, generation: 2, groups: ['old'] })
  await evidence.record(host, 'video', success(12))
  const before = structuredClone(storage.values)
  storage.set = () => {}
  await assert.rejects(evidence.clear())
  assert.deepEqual(storage.values, before)
  storage.readResult = () => ({ ok: false })
  await assert.rejects(evidence.clear())
  assert.deepEqual(storage.values, before)
})

test('V244 shared: reject non-host and untrusted fields and preserve history when saving fails', async (t) => {
  const { storage, evidence, success } = stores(t)
  for (const invalid of ['192.0.2.1', 'example.test/?token=secret'])
    assert.equal((await evidence.commit(invalid, 'video', success(20), {})).status, 'invalid')
  const sample = {
    ...success(30),
    raw: 'sensitive',
    ip: '192.0.2.1',
    province: 'region',
    isp: 'provider',
  }
  await evidence.record(host, 'video', sample)
  assert.doesNotMatch(
    JSON.stringify([...storage.values]),
    /sensitive|192\.0\.2\.1|region|provider|secret/,
  )
  const saved = storage.get(EVIDENCE_KEY, null)
  storage.set = () => {
    throw Error('write unavailable')
  }
  assert.equal((await evidence.commit(host, 'video', success(37), {})).status, 'unconfirmed')
  assert.deepEqual(storage.get(EVIDENCE_KEY, null), saved)
  assert.equal(evidence.get(host, 'video')!.samples.length, 1)
})

test('V244 shared: a matching write revision cannot confirm a missing transfer', async (t) => {
  const { evidence, storage, success } = stores(t)
  const save = storage.set.bind(storage)
  storage.set = (key, data) => save(key, { ...data, records: {} })
  assert.equal((await evidence.commit(host, 'video', success(80), {})).status, 'unconfirmed')
  assert.equal(evidence.get(host, 'video'), null)
})

function routing(t: TestContext) {
  const { scope, storage, success } = stores(t)
  const f = fixture(scope, storage)
  const url = media('240/001', 'video.m4s'),
    audio = media('240/001', 'audio.m4s')
  const data = dash(url).data
  f.adapter.transform({
    code: 0,
    data: {
      dash: {
        ...data.dash,
        audio: [
          {
            id: 30280,
            codecs: 'mp4a.40.2',
            bandwidth: 192000,
            base_url: audio,
            backup_url: [],
          },
        ],
      },
    },
  })
  return { ...f, scope, url, audio, success }
}

test('V244 shared: retire pre-transition capacity and reject late transfer and startup samples', async (t) => {
  const f = routing(t)
  const other = TRUSTED_CATALOG[2]
  const first = () => f.routes.startupOptions(f.url)!.candidates[0]!
  const cold = first().host
  assert.notEqual(cold, other)
  for (let count = 0; count < 2; count++) await f.evidence.record(other, 'video', f.success(80))
  const previous = first()
  assert.equal(previous.host, other)
  const work = start(f, f.url, 1)
  f.networkChanged()
  const before = structuredClone(f.storage.values)
  await finish(f, work)
  await f.routes.recordStartupSuccess(previous, 100000, 10, 1)
  assert.deepEqual(f.storage.values, before)
  assert.equal(first().host, cold)
  assert.equal(f.evidence.get(other, 'video')!.samples.length, 2)
  f.clock.advance(1)
  for (let count = 0; count < 2; count++)
    await f.evidence.record(other, 'video', { ...f.success(80), at: f.clock.now() })
  assert.equal(first().host, other)
})

test('V244 shared: a stale committed health challenge cannot learn or retry the same station after switching', async (t) => {
  const f = routing(t)
  const rep = f.vault.contextForUrl(f.url)!.representation
  const only = new Set<string>(TRUSTED_CATALOG.filter((item) => item !== host))
  const proposal = f.routes.proposeChallenge(rep, false, only)
  assert.ok(proposal)
  const work = f.routes.commitChallenge(proposal)
  assert.ok(work && work.isCurrent())
  f.networkChanged()
  assert.equal(work.isCurrent(), false)
  assert.equal(await f.routes.recordChallenge(work, 131072, 100, 5, 'success', null), false)
  assert.equal(f.evidence.get(host, 'video'), null)
  assert.equal(f.routes.proposeChallenge(rep, false, only), null)
  f.clock.advance(6 * 60 * 60_000)
  const retry = f.routes.commitChallenge(f.routes.proposeChallenge(rep, false, only)!)
  assert.ok(retry)
  assert.ok(await f.routes.recordChallenge(retry, 131072, 100, 5, 'success', null))
  assert.equal(f.evidence.get(host, 'video')?.samples[0]?.source, 'challenge')
  f.networkChanged()
  assert.equal(f.evidence.get(host, 'video')?.samples.length, 1)
})

test('V244 shared: a switch during startup selects from the new pool without late learning or extra probes', async (t) => {
  const f = routing(t)
  const pending = deferred<RangeProbeResult>()
  const signals: AbortSignal[] = []
  const measurement = f.scope.own(
    new MeasurementController(
      f.routes,
      new MeasurementMetaStore(f.storage, f.clock.now),
      {
        read: ({ signal }) => {
          signals.push(signal)
          return pending.promise
        },
      },
      f.clock.now,
      f.clock,
      undefined,
      undefined,
      f.settings,
      f.clock.monotonicNow,
    ),
  )
  const other = TRUSTED_CATALOG[2]
  await f.evidence.record(other, 'video', f.success(60))
  const loading = measurement.prepareStartup(f.url)
  const count = signals.length
  assert.ok(count > 0 && count <= 3)
  f.networkChanged()
  measurement.networkChanged()
  await loading
  assert.ok(signals.every((s) => s.aborted))
  const current = f.routes.startupOptions(f.url)!.candidates[0]!
  const selected = f.routes.apply(f.url)
  assert.equal(selected.decision.reason, 'startup-inconclusive')
  assert.equal(selected.decision.host, current.host)
  assert.equal(selected.url, current.url)
  pending.resolve({
    bytes: 100000,
    elapsedMs: 1,
    ttfbMs: 0,
    status: 206,
    directRange: true,
    reason: 'measured',
  })
  await measurement.prepareStartup(f.url)
  assert.equal(signals.length, count)
  assert.deepEqual(measurement.startupFallbackHosts(), [])
  assert.equal(f.evidence.get(other, 'video')?.samples.length, 1)
})

test('V244 shared: dynamic buffer uses matching direct ordinary deliveries and invalidates them on rate or connectivity changes', async (t) => {
  const f = routing(t)
  await finish(f, start(f, f.audio, 1, 'audio', 'xhr-terminal'))
  await finish(f, start(f, f.url, 2))
  await finish(f, start(f, f.url, 3))
  const sample = () => {
    const request = f.routes.latestRequested('video')!
    const facts = {
      generation: request.generation,
      epoch: request.epoch,
      representation: request.representation,
      authorityRevision: request.authorityRevision!,
      routePolicyRevision: request.routePolicyRevision,
      selectionRevision: request.selectionRevision!,
      sampledAt: f.clock.now(),
      sampledTick: f.clock.monotonicNow(),
      playbackRate: f.routes.playbackRate(),
      bufferAheadSec: 100,
      playbackRevision: 0,
      playableBufferSec: 50,
    }
    f.routes.observePlaybackFacts(facts)
    return f.routes.bufferSupply(facts)
  }
  let serial = 3
  const transfer = async (speed: number) => {
    const { request, applied } = start(f, f.url, ++serial, 'video', 'xhr-terminal')
    f.clock.advance(100)
    await f.routes.observe({
      ...request,
      request,
      finalHost: request.targetHost,
      streamKey: applied.streamKey,
      status: 206,
      bytes: speed * 12500,
      ttfbMs: 10,
      elapsedMs: 100,
      completedAt: f.clock.now(),
      outcome: 'success',
      trustedTerminal: true,
      circuitVerified: true,
      responseUrlMatchesRequest: true,
      speedEligible: true,
    })
  }
  assert.equal(sample(), null)
  await transfer(50)
  await transfer(20)
  assert.equal(sample(), null)
  await transfer(30)
  const supply = sample()
  assert.equal(supply?.bitrateBps, 4192000)
  assert.deepEqual(supply?.samplesMbps, [50, 20, 30])
  assert.ok(supply?.current())
  f.routes.observePlaybackRate(1)
  assert.equal(supply.current(), false)
  assert.equal(sample(), null)
  for (const v of [20, 40, 25]) await transfer(v)
  const updated = sample()
  assert.ok(updated && updated.current())
  f.networkChanged()
  assert.equal(updated.current(), false)
  assert.equal(sample(), null)
})
