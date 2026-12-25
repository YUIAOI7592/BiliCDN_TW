import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { NetworkStore, NETWORK_KEY } from '../../../src-v2/state/network-store.ts'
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
import { RouteCoordinator } from '../../../src-v2/application/routing/route-coordinator.ts'
import { PlayurlController } from '../../../src-v2/application/playurl/playurl-controller.ts'
import { PlayurlAdapter } from '../../../src-v2/adapters/playurl/playurl.ts'
import { MeasurementController } from '../../../src-v2/application/measurement/measurement-controller.ts'
import { MeasurementMetaStore } from '../../../src-v2/state/measurement-meta-store.ts'
import type { RangeProbeResult } from '../../../src-v2/application/measurement/measurement-contracts.ts'
import { deferred } from '../../support/deferred.ts'

const a = 'a'.repeat(64),
  b = 'b'.repeat(64)
const host = TRUSTED_CATALOG[0]
function stores(t: TestContext) {
  const scope = testScope(t)
  const storage = new SharedEvidenceStorage()
  const clock = scope.own(new FakeClock())
  const setup = () => {
    const network = scope.own(new NetworkStore(storage, clock.now))
    const evidence = scope.own(new EvidenceStore(storage, clock.now, createRuntimeIds(), network))
    return { network, evidence }
  }
  let id = 0
  const success = (throughputMbps: number): EvidenceSample => ({
    requestId: 'v240-' + ++id,
    source: 'transport',
    outcome: 'success',
    at: clock.now(),
    throughputMbps,
    ttfbMs: throughputMbps + 10,
    failureKind: null,
  })
  return { scope, storage, clock, setup, success, ...setup() }
}

test('V240 groups: separate speed, TTFB and media across A to B to A while preserving ungrouped and circuit state', async (t) => {
  const { network, evidence, success, clock, storage } = stores(t)
  assert.equal(network.enabled(), true)
  assert.equal(storage.values.has(NETWORK_KEY), false)
  await evidence.record(host, 'video', success(20))
  const read = () => evidenceMetrics(evidence.get(host, 'video'), clock.now())
  assert.ok(network.select(a))
  assert.equal(read().safeThroughputMbps, null)
  await evidence.record(host, 'video', success(80))
  await evidence.record(host, 'video', success(80))
  await evidence.record(host, 'audio', success(10))
  assert.equal(read().safeThroughputMbps, 80)
  assert.equal(read().medianTtfbMs, 90)
  assert.equal(evidenceMetrics(evidence.get(host, 'audio'), clock.now()).medianTtfbMs, 20)
  const revision = network.revision()
  network.select(a)
  assert.equal(network.revision(), revision)
  network.select(b)
  assert.equal(read().safeThroughputMbps, null)
  assert.equal(read().medianTtfbMs, null)
  await evidence.record(host, 'video', success(5))
  await evidence.record(host, 'video', {
    ...success(0),
    throughputMbps: null,
    outcome: 'failure',
    failureKind: 'http-5xx',
  })
  const control = evidence.control(host, 'video')
  assert.ok(control.until > clock.now())
  network.select(a)
  assert.equal(read().safeThroughputMbps, 80)
  assert.equal(read().state, 'circuit-open')
  assert.deepEqual(evidence.control(host, 'video'), control)
  network.select(null)
  assert.equal(read().safeThroughputMbps, 14)
  assert.equal(JSON.stringify(storage.get(EVIDENCE_KEY, null)).includes(a), false)
})

test('V240 groups: delayed commits and another tab cannot restore grouping after disable, clear or old-version saves', async (t) => {
  const { network, evidence, storage, clock, setup, success, scope } = stores(t)
  const tab = setup()
  network.select(a)
  tab.network.select(b)
  const pending = tab.evidence.commit(host, 'video', success(8), {})
  tab.network.select(a)
  assert.equal((await pending).status, 'invalid')
  await Promise.all([
    evidence.record(host, 'video', success(10)),
    tab.evidence.record(host, 'video', success(30)),
  ])
  const seen: boolean[] = []
  scope.defer(network.subscribe((value) => seen.push(value)))
  const revision = network.revision()
  assert.ok(await network.setEnabled(false))
  assert.ok(network.revision() > revision)
  assert.deepEqual(seen, [false])
  await tab.evidence.record(host, 'video', success(70))
  const legacy = scope.own(new EvidenceStore(storage, clock.now, createRuntimeIds()))
  await legacy.record(host, 'video', success(6))
  const opened = setup()
  assert.equal(opened.network.readEnabled(), false)
  assert.equal(opened.evidence.get(host, 'video')?.samples.at(-1)?.throughputMbps, 6)
  await opened.evidence.clear()
  const afterClear = setup()
  assert.equal(afterClear.network.enabled(), false)
  assert.ok(await afterClear.network.setEnabled(true))
  afterClear.network.select(a)
  assert.equal(afterClear.evidence.get(host, 'video'), null)
})

test('V240 groups: four bounded groups, twelve samples, inclusive TTL and unreadable preferences fail closed', async (t) => {
  const { network, evidence, storage, clock, setup, success } = stores(t)
  for (const key of [a, b, 'c'.repeat(64), 'd'.repeat(64), 'e'.repeat(64)]) {
    network.select(key)
    await evidence.record(host, 'video', success(12))
    clock.advance(1)
  }
  network.select(a)
  assert.equal(evidence.get(host, 'video')?.samples.length, 0)
  for (let i = 0; i < 13; i++) await evidence.record(host, 'video', success(i + 1))
  assert.equal(evidence.get(host, 'video')?.samples.length, 12)
  clock.advance(EVIDENCE_TTL_MS)
  const restored = setup()
  restored.network.select(a)
  assert.equal(restored.evidence.get(host, 'video')?.samples.length, 12)
  clock.advance(1)
  const expired = setup()
  expired.network.select(a)
  assert.equal(expired.evidence.get(host, 'video')?.samples.length, 0)
  const before = structuredClone(storage.values)
  storage.readResult = () => ({ ok: false })
  assert.equal(network.readEnabled(), null)
  assert.equal(network.enabled(), false)
  assert.equal(await network.setEnabled(true), false)
  assert.deepEqual(storage.values, before)
})

test('V240 groups: no new key on missing coordination and no active group on unknown or malformed input', async (t) => {
  const { network, storage, evidence, success } = stores(t)
  storage.sharedLockAvailable = () => false
  assert.equal(network.available(), false)
  assert.equal(network.select(a), false)
  await evidence.record(host, 'audio', success(20))
  assert.equal(storage.values.has(NETWORK_KEY), false)
  storage.sharedLockAvailable = () => true
  assert.equal(network.select('country|region|synthetic-isp'), false)
  assert.equal(network.select('192.0.2.1'), false)
  assert.ok(network.select(a))
  await evidence.record(host, 'video', success(50))
  const retired = storage.get(NETWORK_KEY, null)
  storage.remote(NETWORK_KEY, { schema: 99, enabled: true, groups: [] })
  assert.equal(network.readEnabled(), null)
  assert.equal(network.grouped(), false)
  assert.equal(await network.setEnabled(true), false)
  storage.remote(NETWORK_KEY, retired)
  assert.equal(network.enabled(), true)
  assert.equal(network.grouped(), false)
})

test('V240 groups: reject non-host and untrusted fields before writing, preserve ungrouped data when grouped save fails', async (t) => {
  const { network, storage, evidence, success } = stores(t)
  network.select(a)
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
  const saved = storage.get(NETWORK_KEY, null)
  const write = storage.set.bind(storage)
  storage.set = (key, value) => {
    if (key === NETWORK_KEY) throw Error('write unavailable')
    write(key, value)
  }
  assert.equal((await evidence.commit(host, 'video', success(37), {})).status, 'unconfirmed')
  assert.deepEqual(storage.get(NETWORK_KEY, null), saved)
  assert.equal(evidence.get(host, 'video')!.samples.length, 1)
  network.select(null)
  assert.equal(evidence.get(host, 'video')!.samples.length, 0)
})

test('V240 groups: a legacy clear and host recreation cannot revive the retired group record', async (t) => {
  const { network, evidence, scope, storage, clock, success, setup } = stores(t)
  network.select(a)
  await evidence.record(host, 'video', success(90))
  const legacy = scope.own(new EvidenceStore(storage, clock.now, createRuntimeIds()))
  await legacy.clear()
  await legacy.record(host, 'video', success(15))
  const reopened = setup()
  reopened.network.select(a)
  assert.equal(reopened.evidence.get(host, 'video')?.samples.length, 0)
  await reopened.evidence.record(host, 'video', success(35))
  assert.deepEqual(
    reopened.evidence.get(host, 'video')?.samples.map((row) => row.throughputMbps),
    [35],
  )
})

function routing(t: TestContext) {
  const { scope, storage, success } = stores(t)
  const f = fixture(scope, storage)
  const network = scope.own(new NetworkStore(storage, f.clock.now))
  const evidence = scope.own(new EvidenceStore(storage, f.clock.now, createRuntimeIds(), network))
  const routes = new RouteCoordinator(
    f.clock,
    f.session,
    f.settings,
    f.restrictions,
    evidence,
    f.vault,
    createRuntimeIds(),
  )
  scope.defer(network.subscribeRevision(() => routes.networkChanged()))
  const controller = new PlayurlController(f.session, f.vault, routes)
  const adapter = new PlayurlAdapter(controller)
  const url = media('240/001', 'video.m4s'),
    audio = media('240/001', 'audio.m4s')
  const data = dash(url).data
  adapter.transform({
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
  return { ...f, evidence, routes, controller, adapter, scope, network, url, audio, success }
}

test('V240 groups: cold and returning choices track opposite networks and discard delayed media and probe samples', async (t) => {
  const f = routing(t)
  const other = TRUSTED_CATALOG[2]
  for (const id of [a, b]) {
    f.network.select(id)
    for (const target of [host, other]) {
      for (let count = 0; count < 2; count++)
        await f.evidence.record(
          target,
          'video',
          f.success((target === host) === (id === a) ? 80 : 5),
        )
    }
  }
  const first = () => f.routes.startupOptions(f.url)!.candidates[0]!
  assert.equal(first().host, other)
  f.network.select(a)
  const previous = first()
  assert.equal(previous.host, host)
  const work = start(f, f.url, 1)
  f.network.select(b)
  const before = structuredClone(f.storage.values)
  await finish(f, work)
  await f.routes.recordStartupSuccess(previous, 100000, 10, 1)
  assert.deepEqual(f.storage.values, before)
  assert.equal(first().host, other)
  f.network.select(a)
  assert.equal(first().host, host)
})

test('V240 groups: paired A to B to A choices avoid stale host selection under reversed throughput', async (t) => {
  const other = TRUSTED_CATALOG[2]
  const replay = async (enabled: boolean) => {
    const f = routing(t)
    assert.ok(await f.network.setEnabled(enabled))
    const mbps = (id: string, target: string) => ((target === host) === (id === a) ? 80 : 5)
    const learn = async (id: string) => {
      f.network.select(id)
      for (const target of [host, other])
        for (let i = 0; i < 2; i++)
          await f.evidence.record(target, 'video', {
            ...f.success(mbps(id, target)),
            at: f.clock.now(),
            ttfbMs: 0,
          })
      f.clock.advance(100)
    }
    await learn(b)
    await learn(a)
    const firstSegmentMs: number[] = []
    let misses = 0
    for (const id of [a, b, a]) {
      f.network.select(id)
      const first = f.routes.startupOptions(f.url)!.candidates[0]!.host
      if (first !== (id === a ? host : other)) misses++
      // Idealized 1,000,000-byte segment, constant throughput, no server or decode delay.
      firstSegmentMs.push(8000 / mbps(id, first))
      await learn(id)
    }
    return { misses, firstSegmentMs }
  }
  assert.deepEqual(await replay(false), { misses: 2, firstSegmentMs: [100, 1600, 1600] })
  assert.deepEqual(await replay(true), { misses: 0, firstSegmentMs: [100, 100, 100] })
})

test('V240 groups: a stale committed health challenge cannot learn or retry the same station after switching', async (t) => {
  const f = routing(t)
  f.network.select(a)
  const rep = f.vault.contextForUrl(f.url)!.representation
  const only = new Set<string>(TRUSTED_CATALOG.filter((item) => item !== host))
  const proposal = f.routes.proposeChallenge(rep, false, only)
  assert.ok(proposal)
  const work = f.routes.commitChallenge(proposal)
  assert.ok(work && work.isCurrent())
  f.network.select(b)
  assert.equal(work.isCurrent(), false)
  assert.equal(await f.routes.recordChallenge(work, 131072, 100, 5, 'success', null), false)
  assert.equal(f.evidence.get(host, 'video'), null)
  assert.equal(f.routes.proposeChallenge(rep, false, only), null)
  f.clock.advance(6 * 60 * 60_000)
  const retry = f.routes.commitChallenge(f.routes.proposeChallenge(rep, false, only)!)
  assert.ok(retry)
  assert.ok(await f.routes.recordChallenge(retry, 131072, 100, 5, 'success', null))
  assert.equal(f.evidence.get(host, 'video')?.samples[0]?.source, 'challenge')
  f.network.select(a)
  assert.equal(f.evidence.get(host, 'video')?.samples.length, 0)
})

test('V240 groups: a switch during startup selects from the new pool without late learning or extra probes', async (t) => {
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
  f.scope.defer(f.network.subscribeRevision(() => measurement.networkChanged()))
  f.network.select(b)
  const other = TRUSTED_CATALOG[2]
  await f.evidence.record(other, 'video', f.success(60))
  f.network.select(a)
  const loading = measurement.prepareStartup(f.url)
  const count = signals.length
  assert.ok(count > 0 && count <= 3)
  f.network.select(b)
  await loading
  assert.ok(signals.every((s) => s.aborted))
  assert.equal(measurement.snapshot().startup?.selectedHost, other)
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

test('V240 groups: dynamic buffer uses matching direct ordinary deliveries and invalidates them on rate or group changes', async (t) => {
  const f = routing(t)
  f.network.select(a)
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
  f.network.select(b)
  assert.equal(updated.current(), false)
  f.network.select(a)
  assert.equal(sample(), null)
})
