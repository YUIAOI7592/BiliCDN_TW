import { deferred } from '../../support/deferred.ts'
import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { testScope } from '../../support/scope.ts'
import { SharedEvidenceStorage } from '../../support/shared-evidence-storage.ts'
import { start, finish } from '../../support/route-dispatch.ts'
import { fixture, dash, media } from './routing-fixture.ts'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'

function setup(t: TestContext) {
  const f = fixture(testScope(t), new SharedEvidenceStorage())
  const url = media('reconnect', 'video.m4s')
  assert.ok(f.adapter.transform(dash(url)).accepted)
  return { ...f, url }
}
test('V231 network: deferred single failure requires a new independent transmission', async (t) => {
  const f = setup(t)
  const a = start(f, f.url, 1),
    concurrent = start(f, f.url, 2)
  await finish(f, a, true)
  await finish(f, concurrent, true)
  assert.equal(f.evidence.get(a.request.targetHost, 'video')?.circuitLevel ?? 0, 0)
  const b = start(f, f.url, 3)
  assert.notEqual(b.request.targetHost, a.request.targetHost)
  await finish(f, b)
  assert.equal(f.evidence.get(a.request.targetHost, 'video')?.circuitLevel, 1)
})

test('V231 network: a pre-outage success awaiting storage cannot requalify capacity', async (t) => {
  const f = setup(t)
  const old = start(f, f.url, 1)
  const failed = start(f, f.url, 2)
  const barrier = deferred<void>()
  const lock = f.storage.withLock('routeEvidence', () => barrier.promise)
  const save = finish(f, old)
  await Promise.resolve()
  await finish(f, failed, true)
  f.routes.networkStalled('video')
  assert.ok(f.routes.networkProtected('video'))
  barrier.resolve()
  await Promise.all([save, lock])
  assert.equal(f.evidence.get(old.request.targetHost, 'video'), null)
  assert.equal(f.routes.networkProtected('video'), true)
})

test('V231 network: switching representation withdraws an outstanding probe without renewing its budget', async (t) => {
  const f = await offline(t)
  f.clock.advance(2000)
  const probe = f.routes.networkProbe()
  assert.ok(probe)
  const next = media('reconnect', 'other.m4s')
  const { generation, epoch } = f.session.get()
  const rep = f.vault.register({
    generation,
    epoch,
    key: 'other',
    kind: 'video',
    height: 720,
    codec: 'av1',
    bandwidth: 2000000,
    urls: [next],
    source: 'trusted-api',
    refreshTrustedSources: true,
  })
  assert.ok(rep)
  const fresh = start(f, next, 3)
  assert.equal(fresh.request.representation, rep)
  assert.equal(await probe.accept(() => true), false)
  assert.equal(f.routes.networkProbe(), null)
  f.clock.advance(3000)
  const second = f.routes.networkProbe()
  assert.ok(second)
  assert.equal(new URL(second.url).pathname, new URL(next).pathname)
  assert.ok(await second.accept(() => true))
})
test('V231 network: common outage cannot poison routes or replay late failures', async (t) => {
  const f = setup(t)
  const old = start(f, f.url, 1)
  await finish(f, start(f, f.url, 2), true)
  await finish(f, start(f, f.url, 3), true)
  assert.equal(f.evidence.list().length, 0)
  assert.equal(f.routes.networkProtected('video'), true)
  assert.equal(f.routes.networkProtected('audio'), false)
  f.clock.advance(2000)
  const check = f.routes.networkProbe()
  assert.ok(check)
  assert.ok(await check.accept(() => true))
  assert.equal(f.routes.networkProtected('video'), false)
  assert.equal(f.evidence.list().length, 0)
  await finish(f, old, true)
  assert.equal(f.evidence.list().length, 0)
  assert.equal(start(f, f.url, 4).request.targetHost, check.host)
})
test('V231 network: legacy isolation on a cold playurl can be checked before any media dispatch', async (t) => {
  const f = fixture(testScope(t), new SharedEvidenceStorage())
  const url = media('cold-isolation', 'video.m4s')
  for (const host of TRUSTED_CATALOG)
    await f.evidence.record(host, 'video', {
      requestId: host,
      at: f.clock.now(),
      source: 'transport',
      outcome: 'failure',
      throughputMbps: null,
      ttfbMs: null,
      failureKind: 'network',
    })
  const playurl = f.adapter.transform(dash(url))
  assert.equal(playurl.reason, 'no-legal-route')
  assert.equal(f.routes.networkProtected('video'), true)
  f.clock.advance(2000)
  const probe = f.routes.networkProbe()
  assert.ok(probe)
  assert.ok(await probe.accept(() => true))
  assert.equal(start(f, url, 1).request.targetHost, probe.host)
})

test('V231 network: old shared network isolation opens one route without lowering its debt', async (t) => {
  const f = setup(t)
  const current = start(f, f.url, 1)
  for (const host of TRUSTED_CATALOG)
    await f.evidence.record(host, 'video', {
      requestId: host,
      at: f.clock.now(),
      source: 'transport',
      outcome: 'failure',
      throughputMbps: null,
      ttfbMs: null,
      failureKind: 'timeout',
    })
  assert.equal(f.routes.apply(f.url, 'video').url, null)
  assert.equal(f.routes.networkProtected('video'), true)
  f.clock.advance(2000)
  const check = f.routes.networkProbe()
  assert.ok(check)
  assert.ok(await check.accept(() => true))
  assert.equal(f.evidence.list().filter((r) => r.circuitUntil <= f.clock.now()).length, 1)
  assert.equal(f.evidence.get(check.host, 'video')?.circuitLevel, 1)
  assert.ok(f.routes.recoveryEligible(current.request))
})

async function offline(t: TestContext) {
  const f = setup(t)
  await finish(f, start(f, f.url, 1), true)
  await finish(f, start(f, f.url, 2), true)
  assert.ok(f.routes.networkProtected('video'))
  return f
}

for (const duration of [5, 15, 30, 55]) {
  test(`V231 network: reconnect after ${duration}s without an online event`, async (t) => {
    const f = await offline(t)
    const times: number[] = []
    for (let second = 1; second <= 65; second++) {
      f.clock.advance(1000)
      const attempt = f.routes.networkProbe()
      if (!attempt) continue
      times.push(second)
      if (second < duration) continue
      assert.ok(await attempt.accept(() => true))
      assert.equal(f.routes.networkProtected('video'), false)
      assert.equal(f.routes.networkRestored('video'), true)
      assert.equal(f.evidence.list().length, 0)
      const natural = start(f, f.url, 3)
      assert.equal(natural.request.targetHost, attempt.host)
      await finish(f, natural)
      assert.equal(f.routes.networkRestored('video'), false)
      assert.ok(f.evidence.get(attempt.host, 'video')?.samples[0]?.throughputMbps)
      assert.equal(f.routes.networkProbe(), null)
      break
    }
    const schedule = [2, 5, 10, 20, 40, 60]
    assert.deepEqual(times, schedule.slice(0, schedule.findIndex((at) => at >= duration) + 1))
    assert.equal(f.routes.networkProtected('video'), false)
  })
}

test('V231 network: online accelerates a slot but cannot expand the six request budget', async (t) => {
  const f = await offline(t)
  assert.equal(f.routes.networkProbe(), null)
  f.routes.noteConnectivity(false)
  f.routes.noteConnectivity(true)
  assert.ok(f.routes.networkProbe())
  for (let i = 0; i < 5; i++) {
    f.clock.advance(60000)
    assert.ok(f.routes.networkProbe())
  }
  f.routes.noteConnectivity(false)
  f.routes.noteConnectivity(true)
  f.clock.advance(600000)
  assert.equal(f.routes.networkProbe(), null)
  assert.equal(f.routes.snapshot().connection?.phase, 'exhausted')
  f.routes.retryConnection()
  assert.ok(f.routes.networkProbe())
})

test('V231 network: fixed host alone reconnects and policy changes invalidate the pending attempt', async (t) => {
  const f = setup(t)
  const fixedHost = TRUSTED_CATALOG[2]
  await f.settings.update({ fixedHost })
  f.routes.invalidateForUserSetting()
  const first = start(f, f.url, 1)
  assert.equal(first.request.targetHost, fixedHost)
  await finish(f, first, true)
  f.clock.advance(2000)
  const attempt = f.routes.networkProbe()
  assert.ok(attempt)
  assert.equal(attempt.host, fixedHost)
  assert.equal(new URL(attempt.url).host, fixedHost)
  await f.settings.update({ fixedHost: TRUSTED_CATALOG[0] })
  f.routes.invalidateForUserSetting()
  assert.equal(await attempt.accept(() => true), false)
  assert.equal(start(f, f.url, 2).request.targetHost, TRUSTED_CATALOG[0])
})

test('V231 network: late success cannot confirm an expired failure or a cancelled write', async (t) => {
  for (const stale of ['expired', 'policy', 'outage']) {
    const f = setup(t)
    const first = start(f, f.url, 1)
    await finish(f, first, true)
    const backup = start(f, f.url, 2)
    const barrier = deferred<void>()
    const lock = f.storage.withLock('routeEvidence', () => barrier.promise)
    const committing = finish(f, backup)
    await Promise.resolve()
    if (stale === 'expired') f.clock.advance(30001)
    if (stale === 'policy') f.routes.invalidateForUserSetting()
    if (stale === 'outage') f.routes.networkStalled('video')
    barrier.resolve()
    await Promise.all([lock, committing])
    assert.equal(f.evidence.get(first.request.targetHost, 'video'), null)
  }
})

test('V231 network: old isolation needs matching peers and a current synchronized revision', async (t) => {
  for (const reason of ['clear', 'new-failure', 'black', 'server', 'unrelated', 'no-lock']) {
    const f = setup(t)
    const failure = async (host: string, server = false) =>
      f.evidence.record(host, 'video', {
        requestId: 'old-' + host + String(server),
        at: f.clock.now(),
        source: 'transport',
        outcome: 'failure',
        throughputMbps: null,
        ttfbMs: null,
        failureKind: server ? 'http-5xx' : 'body',
      })
    for (const host of TRUSTED_CATALOG) {
      if (reason === 'unrelated' && host !== TRUSTED_CATALOG[0]) await failure(host, true)
      else await failure(host, reason === 'server')
    }
    assert.equal(f.routes.apply(f.url, 'video').url, null)
    f.clock.advance(2000)
    const probe = f.routes.networkProbe()
    if (reason === 'server' || reason === 'unrelated') {
      assert.equal(probe, null)
      continue
    }
    assert.ok(probe)
    if (reason === 'clear') await f.evidence.clear()
    if (reason === 'new-failure') await failure(probe.host, true)
    if (reason === 'black')
      await f.restrictions.add({
        host: probe.host,
        type: 'black',
        kind: 'all',
        reason: 'test',
        expireAt: f.clock.now() + 50000,
      })
    if (reason === 'no-lock') f.storage.withLock = async (_name, task) => task()
    assert.equal(await probe.accept(() => true), false)
    if (reason === 'clear') assert.equal(f.evidence.list().length, 0)
    else assert.ok(f.evidence.get(probe.host, 'video')!.circuitUntil > f.clock.now())
  }
})

test('V231 network: small direct natural delivery restores reachability without speed credit', async (t) => {
  const f = await offline(t)
  const { request, applied } = start(f, f.url, 3)
  f.clock.advance(100)
  await f.routes.observe({
    ...request,
    request,
    finalHost: request.targetHost,
    streamKey: applied.streamKey,
    status: 206,
    bytes: 16384,
    ttfbMs: 20,
    elapsedMs: 100,
    completedAt: f.clock.now(),
    outcome: 'success',
    responseUrlMatchesRequest: true,
    trustedTerminal: true,
    circuitVerified: false,
  })
  assert.equal(f.routes.networkProtected('video'), false)
  assert.equal(f.routes.networkRestored('video'), true)
  assert.equal(f.evidence.get(request.targetHost, 'video')?.samples[0]?.throughputMbps, null)
})

test('V231 network: known offline at the first failure preserves a rotating legal trial', async (t) => {
  const f = setup(t)
  f.routes.noteConnectivity(false)
  assert.equal(f.routes.networkProtected('video'), false)
  await finish(f, start(f, f.url, 1), true)
  f.clock.advance(2000)
  const a = f.routes.networkProbe()
  assert.ok(a)
  f.clock.advance(3000)
  const b = f.routes.networkProbe()
  assert.ok(b)
  assert.notEqual(a.host, b.host)
  assert.equal(await a.accept(() => true), false)
  assert.ok(await b.accept(() => true))
})
