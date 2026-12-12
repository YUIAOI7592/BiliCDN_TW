import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { type TransportObservation } from '../../../src-v2/domain/transport-model.ts'
import { PendingXhrTimeouts } from '../../../src-v2/application/routing/pending-xhr-timeouts.ts'
import { deferred } from '../../support/deferred.ts'
import { start } from '../../support/route-dispatch.ts'
import { testScope } from '../../support/scope.ts'
import { SharedEvidenceStorage } from '../../support/shared-evidence-storage.ts'
import { fixture, media } from './routing-fixture.ts'

const preferred = TRUSTED_CATALOG[0]

async function timeoutFixture(t: TestContext, onlyPreferred = false) {
  const scope = testScope(t)
  const storage = new SharedEvidenceStorage()
  const f = fixture(scope, storage)
  await f.settings.update({
    considerNativeSources: false,
    ...(onlyPreferred && {
      catalogOverrides: Object.fromEntries(
        TRUSTED_CATALOG.map((host) => [host, host === preferred]),
      ),
    }),
  })
  const url = media('pending-timeout', 'video.m4s')
  function register(resource: string, key: string, kind: 'audio' | 'video' = 'video') {
    const { generation, epoch } = f.session.get()
    const rep = f.vault.register({
      generation,
      epoch,
      kind,
      key,
      height: kind === 'video' ? 1080 : 0,
      codec: kind === 'video' ? 'av1' : 'other',
      bandwidth: kind === 'video' ? 3_000_000 : 160_000,
      urls: [resource],
      source: 'trusted-api',
      refreshTrustedSources: true,
    })
    assert.ok(rep)
    return rep
  }
  const representation = register(url, 'selected')
  const observations: Promise<void>[] = []
  const barriers: ReturnType<typeof deferred<void>>[] = []
  scope.defer(async () => {
    for (const barrier of barriers) barrier.resolve()
    await Promise.all(observations)
  })
  function hold() {
    const gate = deferred<void>()
    barriers.push(gate)
    observations.push(storage.withLock('routeEvidence', () => gate.promise))
    return gate.resolve
  }
  function timeout(
    work: ReturnType<typeof start>,
    facts: Partial<TransportObservation> = {},
    trusted = true,
  ) {
    const r = work.request
    const observation: TransportObservation = {
      request: r,
      generation: r.generation,
      epoch: r.epoch,
      decisionId: r.decisionId,
      representation: r.representation,
      kind: r.kind,
      routeType: r.routeType,
      originalHost: r.originalHost,
      targetHost: r.targetHost,
      finalHost: null,
      streamKey: work.applied.streamKey,
      status: 0,
      bytes: 0,
      ttfbMs: null,
      elapsedMs: 13006,
      completedAt: f.clock.now(),
      outcome: 'failure',
      failureKind: 'timeout',
      timingBasis: 'xhr-terminal',
      ...(trusted && { nativeXhrTimeout: true }),
      ...facts,
    }
    const outcome = f.routes.observe(observation)
    observations.push(outcome)
    return outcome
  }
  function dispatch(resource = url, basis: 'xhr-terminal' | 'fetch-consumer' = 'xhr-terminal') {
    const applied = f.routes.apply(resource, null, undefined, false, 65536, basis)
    assert.ok(applied.url)
    const target = new URL(applied.url).host
    assert.equal(target, applied.decision.host)
    return target
  }
  const first = start(f, url, 1, 'video', 'xhr-terminal', 65536)
  assert.equal(first.request.targetHost, preferred)
  f.clock.advance(13006)
  return { f, storage, url, representation, register, hold, timeout, dispatch, first }
}

test('pending XHR timeout expires at three monotonic seconds independently of confirmation', async (t) => {
  const c = await timeoutFixture(t)
  const pending = new PendingXhrTimeouts()
  const identity = c.first.applied.context!
  pending.note(c.first.request, {
    identity,
    host: preferred,
    selectionRevision: 1,
    policyRevision: 1,
    startedTick: 1,
  })
  assert.ok(pending.avoided(identity, 3000, () => true).has(preferred))
  assert.equal(pending.avoided(identity, 3001, () => true).size, 0)
  c.hold()
  await c.timeout(c.first)
  c.f.clock.advance(3001)
  assert.notEqual(c.dispatch(), preferred)
  assert.equal(c.f.evidence.get(preferred, 'video'), null)
})

test('pending XHR timeout merges overlapping failures without entering the evidence lock', async (t) => {
  const c = await timeoutFixture(t)
  const second = start(c.f, c.url, 2, 'video', 'xhr-terminal', 65536)
  c.hold()
  await Promise.all([c.timeout(c.first), c.timeout(second)])
  assert.notEqual(c.dispatch(), preferred)
  assert.equal(c.f.routes.networkProtected('video'), false)
  assert.equal(c.f.evidence.get(preferred, 'video'), null)
})

test('pending XHR timeout keeps the sole legal source during protection', async (t) => {
  const c = await timeoutFixture(t, true)
  const release = c.hold()
  const settled = c.timeout(c.first)
  assert.equal(c.dispatch(), preferred)
  release()
  await settled
  assert.equal(c.f.routes.networkProtected('video'), true)
  assert.equal(c.dispatch(), preferred)
  assert.equal(c.f.evidence.get(preferred, 'video'), null)
})

test('pending XHR timeout avoids the failed video for Fetch and XHR without touching audio', async (t) => {
  const c = await timeoutFixture(t)
  const audio = media('pending-timeout', 'audio.m4s')
  const other = media('pending-timeout', 'other-video.m4s')
  c.register(audio, 'audio', 'audio')
  c.register(other, 'other-video')
  c.hold()
  c.timeout(c.first)
  assert.notEqual(c.dispatch(c.url, 'fetch-consumer'), preferred)
  assert.equal(c.dispatch(audio), preferred)
  assert.equal(c.dispatch(other), preferred)
  assert.notEqual(c.dispatch(), preferred)
})

test('pending XHR timeout releases the replaced authority and ignores its late completion', async (t) => {
  const c = await timeoutFixture(t)
  const releaseOld = c.hold()
  const old = c.timeout(c.first)
  await Promise.resolve()
  const next = media('pending-timeout', 'replacement.m4s')
  assert.equal(c.register(next, 'selected'), c.representation)
  const replacement = start(c.f, next, 2, 'video', 'xhr-terminal', 65536)
  assert.equal(replacement.request.targetHost, preferred)
  assert.notEqual(replacement.request.authorityRevision, c.first.request.authorityRevision)
  c.hold()
  c.timeout(replacement)
  releaseOld()
  await old
  assert.equal(c.f.evidence.get(preferred, 'video'), null)
  assert.notEqual(c.dispatch(next), preferred)
  c.f.routes.invalidateForUserSetting()
  assert.equal(c.dispatch(next), preferred)
})

test('pending XHR timeout evicts only the oldest of more than 32 live observations', async (t) => {
  const c = await timeoutFixture(t)
  const pending = new PendingXhrTimeouts()
  const identity = c.first.applied.context!
  const row = { identity, host: preferred, selectionRevision: 1, policyRevision: 1, startedTick: 1 }
  pending.note({}, row)
  for (let i = 0; i < 31; i++) pending.note({}, { ...row, host: TRUSTED_CATALOG[1]! })
  assert.equal(pending.size, 32)
  assert.ok(pending.avoided(identity, 2, () => true).has(preferred))
  pending.note({}, { ...row, host: TRUSTED_CATALOG[1]! })
  assert.equal(pending.size, 32)
  assert.deepEqual([...pending.avoided(identity, 2, () => true)], [TRUSTED_CATALOG[1]])
})

test('pending XHR timeout requires a trusted marker, an owned request and a readable monotonic clock', async (t) => {
  const c = await timeoutFixture(t)
  const unowned = start(c.f, c.url, 2, 'video', 'xhr-terminal', 65536)
  const unreadable = start(c.f, c.url, 3, 'video', 'xhr-terminal', 65536)
  c.hold()
  c.timeout(c.first, {}, false)
  assert.equal(c.dispatch(), preferred)
  c.timeout(unowned, { request: { ...unowned.request } })
  assert.equal(c.dispatch(), preferred)
  c.f.clock.monotonicNow = () => Number.NaN
  c.timeout(unreadable)
  c.f.clock.monotonicNow = c.f.clock.now
  assert.equal(c.dispatch(), preferred)
})
