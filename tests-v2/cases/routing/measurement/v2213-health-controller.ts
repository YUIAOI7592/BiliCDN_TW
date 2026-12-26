import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { setImmediate as nextTurn } from 'node:timers/promises'
import { fixture, dash, media } from '../routing-fixture.ts'
import { finish, start } from '../../../support/route-dispatch.ts'
import { SharedEvidenceStorage } from '../../../support/shared-evidence-storage.ts'
import { testScope } from '../../../support/scope.ts'
import {
  MeasurementMetaStore,
  MEASUREMENT_META_KEY,
} from '../../../../src-v2/state/measurement-meta-store.ts'
import { MeasurementController } from '../../../../src-v2/application/measurement/measurement-controller.ts'
import {
  type MeasurementMeta,
  type RevalidationClaim,
} from '../../../../src-v2/state/measurement-meta-ports.ts'
import { createRuntimeIds } from '../../../../src-v2/platform/runtime-ids.ts'
import { type StorageLock, type StoragePort } from '../../../../src-v2/platform/storage-port.ts'
import { TRUSTED_CATALOG } from '../../../../src-v2/domain/catalog.ts'
import {
  type MeasurementStatus,
  type RangeProbeInput,
  type RangeProbeResult,
} from '../../../../src-v2/application/measurement/measurement-contracts.ts'

async function createPriorityRound(t: TestContext, storage = new SharedEvidenceStorage()) {
  const scope = testScope(t),
    f = fixture(scope, storage)
  const hosts = TRUSTED_CATALOG.filter((host) => !host.startsWith('cn-hk')).slice(0, 3)
  await f.settings.update({
    catalogOverrides: Object.fromEntries(
      TRUSTED_CATALOG.map((host) => [host, hosts.includes(host)]),
    ),
  })
  const url = media('health-controller', 'video.m4s')
  assert.equal(f.adapter.transform(dash(url)).accepted, true)
  const identity = f.vault.contextForUrl(url)!
  for (const host of hosts)
    await f.evidence.record(host, 'video', {
      requestId: `failure-${host}`,
      at: f.clock.now(),
      source: 'transport',
      outcome: 'failure',
      throughputMbps: null,
      ttfbMs: null,
      failureKind: 'network',
    })
  f.clock.advance(600_000)
  const status: MeasurementStatus = {
    generationActive: true,
    representation: identity.representation,
    demand: { kind: 'video', requiredMbps: 5, highDemand: false },
    stableProgressTicks: 25,
    stableProgressMs: 25_000,
    progressObservation: 'progress' as const,
    playableBufferSec: 40,
    visible: true,
    seeking: false,
    recovering: false,
    disabled: false,
  }
  const calls: string[] = []
  const readControl = (host: string, kind: 'video' | 'audio') =>
    f.evidence.readCurrentControl(host, kind)
  const meta = new MeasurementMetaStore(storage, f.clock.now, createRuntimeIds(), readControl)
  const controller = (
    before?: () => void | Promise<void>,
    metadata = meta,
    visible?: () => boolean,
  ) =>
    scope.own(
      new MeasurementController(
        f.routes,
        metadata,
        {
          read: async ({ host }) => {
            calls.push(host!)
            await before?.()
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
        undefined,
        undefined,
        f.settings,
        f.clock.monotonicNow,
        createRuntimeIds(),
        undefined,
        visible,
      ),
    )
  return { ...f, scope, hosts, status, calls, meta, controller, readControl }
}

function slowStatus(status: MeasurementStatus, playableBufferSec = 12): MeasurementStatus {
  return { ...status, stableProgressTicks: 5, stableProgressMs: 5000, playableBufferSec }
}

test('V231 measurement: a buffer read withdrawing the selected route prevents the slow probe', async (t) => {
  const f = await createPriorityRound(t)
  f.routes.slowChallengeNeeded = () => true
  let withdrew = false
  f.controller().tick({
    ...slowStatus(f.status),
    playbackCurrent: () => {
      if (f.clock.pendingCount && !withdrew) {
        withdrew = true
        f.routes.invalidateForUserSetting()
      }
      return true
    },
  })
  await nextTurn()
  assert.equal(withdrew, true)
  assert.deepEqual(f.calls, [])
  assert.equal(f.clock.pendingCount, 0)
})

for (const sent of [0, 1])
  test(`V246 health: losing the launch buffer after ${sent} sends stops this round without charging the next host`, async (t) => {
    const f = await createPriorityRound(t)
    await f.evidence.clear()
    f.routes.slowChallengeNeeded = () => true
    const reserved: string[] = []
    const commit = f.routes.commitChallenge.bind(f.routes)
    f.routes.commitChallenge = (...args) => {
      const candidate = commit(...args)
      if (candidate) reserved.push(candidate.decision.host!)
      return candidate
    }
    const controller = f.controller()
    controller.tick({
      ...slowStatus(f.status, 12.001),
      playbackCurrent: (min) => !(f.clock.pendingCount && min === 12 && f.calls.length === sent),
    })
    await nextTurn()
    assert.equal(f.calls.length, sent)
    assert.equal(controller.snapshot().state, 'cancelled')
    assert.equal(f.clock.pendingCount, 0)
    assert.equal(f.meta.get().lastChallengeAt, sent ? f.clock.now() : 0)
    assert.equal(reserved.length, sent + 1)
    const host = reserved.at(-1)!
    const other = new Set(TRUSTED_CATALOG.filter((item) => item !== host))
    assert.equal(
      f.routes.proposeChallenge(f.status.representation!, false, other)?.candidate.host,
      host,
    )
  })

test('V231 measurement: slow playback uses at most two shared candidates and consumes health cooldown', async (t) => {
  const f = await createPriorityRound(t)
  f.routes.slowChallengeNeeded = () => true
  const controller = f.controller()
  for (const status of [
    slowStatus(f.status, 11.99),
    { ...slowStatus(f.status), stableProgressTicks: 4 },
    { ...slowStatus(f.status), stableProgressMs: 4999 },
    { ...slowStatus(f.status), visible: false },
  ]) {
    controller.tick(status)
    await nextTurn()
    assert.deepEqual(f.calls, [])
  }
  controller.tick(slowStatus(f.status))
  await nextTurn()
  assert.equal(f.calls.length, 2)
  assert.equal(new Set(f.calls).size, 2)
  f.controller().tick(f.status)
  await nextTurn()
  assert.equal(f.calls.length, 2)
  assert.equal(f.clock.pendingCount, 0)
})

test('V231 measurement: stop slow exploration when capacity is sufficient or buffer falls below ten', async (t) => {
  const f = await createPriorityRound(t)
  let needed = true
  f.routes.slowChallengeNeeded = () => needed
  const controller = f.controller(() => {
    needed = false
  })
  controller.tick(slowStatus(f.status))
  await nextTurn()
  assert.equal(f.calls.length, 1)
  needed = true
  f.clock.advance(600_000)
  const waiting = Promise.withResolvers<void>()
  const pending = f.controller(() => waiting.promise)
  pending.tick(slowStatus(f.status))
  await nextTurn()
  assert.equal(f.calls.length, 2)
  pending.tick(slowStatus(f.status, 10))
  assert.equal(pending.snapshot().state, 'running')
  pending.tick(slowStatus(f.status, 9.99))
  assert.equal(pending.snapshot().state, 'cancelled')
  waiting.resolve()
  await nextTurn()
  assert.equal(f.calls.length, 2)
  assert.equal(f.clock.pendingCount, 0)
})

test('V231 measurement: slow challenges fail closed without an exclusive shared lock', async (t) => {
  class LocalOnly extends SharedEvidenceStorage {
    override async withLock<T>(
      name: string,
      task: (lock?: StorageLock) => Promise<T> | T,
    ): Promise<T> {
      if (name === 'measurement') return task()
      return super.withLock(name, task)
    }
  }
  const f = await createPriorityRound(t, new LocalOnly())
  f.routes.slowChallengeNeeded = () => true
  f.controller().tick(slowStatus(f.status))
  await nextTurn()
  assert.deepEqual(f.calls, [])
  assert.equal(f.meta.get().lastChallengeAt, 0)
})

function connectionResponse(): RangeProbeResult {
  return {
    bytes: 16384,
    receivedBytes: 16384,
    payloadValid: true,
    elapsedMs: 100,
    ttfbMs: 10,
    status: 206,
    directRange: true,
    reason: 'complete',
    range: { startByte: 0, endByte: 16383, totalBytes: 65536 },
  }
}

async function connectionFixture(t: TestContext) {
  const f = await createPriorityRound(t)
  const inputs: RangeProbeInput[] = []
  const outcome = Promise.withResolvers<RangeProbeResult>()
  const stats = { accepted: 0, attempts: 0 }
  const host = f.hosts[0]!
  f.routes.networkProtected = (kind) => kind === 'video'
  f.routes.networkProbe = () => {
    stats.attempts++
    return {
      url: 'https://' + host + '/video.m4s',
      host,
      isCurrent: () => true,
      accept: async (valid) => {
        assert.equal(valid(), true)
        stats.accepted++
        return true
      },
    }
  }
  const controller = f.scope.own(
    new MeasurementController(
      f.routes,
      f.meta,
      {
        read: async (input) => {
          inputs.push(input)
          return outcome.promise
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
  return { f, controller, host, stats, inputs, outcome }
}

test('V231 measurement: one direct complete 16 KiB reconnect has priority and no speed or health writes', async (t) => {
  const { f, controller, host, stats, inputs, outcome } = await connectionFixture(t)
  const before = f.evidence.get(host, 'video')
  controller.tick({ ...f.status, visible: false })
  assert.equal(stats.attempts, 0)
  controller.tick(f.status)
  controller.tick(f.status)
  await nextTurn()
  assert.equal(stats.attempts, 1)
  assert.equal(inputs.length, 1)
  assert.equal(inputs[0]!.limit, 16384)
  outcome.resolve(connectionResponse())
  await nextTurn()
  assert.equal(stats.accepted, 1)
  assert.equal(controller.snapshot().reason, 'connection-restored')
  assert.deepEqual(f.evidence.get(host, 'video'), before)
  assert.equal(f.storage.get(MEASUREMENT_META_KEY, null), null)
  assert.equal(f.clock.pendingCount, 0)
})

for (const [reason, patch] of Object.entries({
  'invalid range': { range: null },
  'short body': { receivedBytes: 16383, bytes: 16383 },
  'cross host': { directRange: false },
  'non-partial status': { status: 200 },
  timeout: {},
  'owner revoked': {},
} satisfies Record<string, Partial<RangeProbeResult>>))
  test('V231 measurement: reconnect rejects ' + reason, async (t) => {
    const { f, controller, stats, inputs, outcome } = await connectionFixture(t)
    let current = true
    controller.tick({ ...f.status, playbackCurrent: () => current })
    assert.equal(inputs.length, 1)
    if (reason === 'timeout') {
      f.clock.advance(1999)
      assert.equal(inputs[0]!.signal.aborted, false)
      f.clock.advance(1)
      assert.equal(inputs[0]!.signal.aborted, true)
    }
    if (reason === 'owner revoked') current = false
    outcome.resolve({ ...connectionResponse(), ...patch })
    await nextTurn()
    assert.equal(stats.accepted, 0)
    assert.equal(f.clock.pendingCount, 0)
  })

test('V2213 health controller: all three sequential candidates acquire distinct shared claims once', async (t) => {
  const f = await createPriorityRound(t),
    controller = f.controller()
  controller.tick(f.status)
  await nextTurn()
  assert.equal(f.calls.length, 3)
  assert.equal(new Set(f.calls).size, 3)
  const payload = f.storage.get<{
    revalidationClaims: readonly unknown[]
    lastChallengeAt: number
  }>(MEASUREMENT_META_KEY, null!)
  assert.equal(payload.revalidationClaims.length, 3)
  assert.equal(payload.lastChallengeAt, f.clock.now())
  for (const host of f.hosts) assert.equal(f.evidence.get(host, 'video')!.circuitLevel, 1)
  controller.dispose()
  f.clock.advance(600_000)
  const reopened = new MeasurementMetaStore(
    f.storage,
    f.clock.now,
    createRuntimeIds(),
    f.readControl,
  )
  f.controller(undefined, reopened).tick(f.status)
  await nextTurn()
  assert.equal(
    f.calls.length,
    3,
    'a new controller/store cannot reacquire the same expired circuits',
  )
  assert.equal(f.clock.pendingCount, 0)
})

test('V2213 health controller: clearing coordination after the first read prevents later claims', async (t) => {
  const f = await createPriorityRound(t)
  const controller = f.controller(() => f.meta.clear())
  controller.tick(f.status)
  await nextTurn()
  assert.equal(f.calls.length, 1)
  await f.meta.withLock((lock) => assert.equal(f.meta.coordination(lock)!.claims.length, 0))
  assert.equal(f.clock.pendingCount, 0)
})

test('V2213 health controller: cancellation after reservation does not return the claimed opportunity', async (t) => {
  const f = await createPriorityRound(t)
  let controller: MeasurementController
  controller = f.controller(() => controller.cancel('controlled-cancellation'))
  controller.tick(f.status)
  await nextTurn()
  assert.equal(f.calls.length, 1)
  await f.meta.withLock((lock) => {
    const claims = f.meta.coordination(lock)!.claims
    assert.equal(claims.length, 1)
    assert.equal(claims[0]!.host, f.calls[0])
  })
  assert.equal(f.clock.pendingCount, 0)
})

test('V2213 health controller: two controllers share the existing round cooldown', async (t) => {
  const f = await createPriorityRound(t)
  f.controller().tick(f.status)
  f.controller(
    undefined,
    new MeasurementMetaStore(f.storage, f.clock.now, createRuntimeIds(), f.readControl),
  ).tick(f.status)
  await nextTurn()
  assert.equal(f.calls.length, 3)
  assert.equal(f.clock.pendingCount, 0)
})

test('UP142 seek and content reset preserve the shared health cooldown', async (t) => {
  const f = await createPriorityRound(t)
  const first = f.controller()
  const second = f.controller(
    undefined,
    new MeasurementMetaStore(f.storage, f.clock.now, createRuntimeIds(), f.readControl),
  )
  first.tick(f.status)
  await nextTurn()
  const at = f.meta.get().lastChallengeAt
  const count = f.calls.length
  assert.ok(at > 0 && count > 0)
  first.reset()
  first.tick({ ...f.status, seeking: true })
  second.tick(f.status)
  await nextTurn()
  assert.equal(f.meta.get().lastChallengeAt, at)
  assert.equal(f.calls.length, count)
  assert.equal(second.snapshot().reason, 'cross-tab-cooldown')
})

class HealthInterleavingStorage extends SharedEvidenceStorage {
  beforeMeasurementLock?: () => void
  afterMeasurementLock?: () => void
  beforeEvidenceWrite?: () => void

  override async withLock<T>(
    name: string,
    task: (lock?: StorageLock) => T | Promise<T>,
  ): Promise<T> {
    const result = await super.withLock(name, (lock) => {
      if (name === 'measurement') this.beforeMeasurementLock?.()
      if (name === 'routeEvidence') this.beforeEvidenceWrite?.()
      return task(lock)
    })
    if (name === 'measurement') this.afterMeasurementLock?.()
    return result
  }
}

for (const phase of ['before-lock', 'after-lock', 'after-first'] as const)
  test(`V2227 F5 live hidden state stops health probes ${phase}`, async (t) => {
    const storage = new HealthInterleavingStorage()
    const f = await createPriorityRound(t, storage)
    let visible = true
    const hide = () => {
      visible = false
    }
    if (phase === 'before-lock') storage.beforeMeasurementLock = hide
    if (phase === 'after-lock') storage.afterMeasurementLock = hide
    const controller = f.controller(
      phase === 'after-first' ? hide : undefined,
      f.meta,
      () => visible,
    )
    controller.tick(f.status)
    await nextTurn()
    assert.equal(f.calls.length, phase === 'after-first' ? 1 : 0)
    assert.equal(f.meta.get().lastChallengeAt, phase === 'after-first' ? f.clock.now() : 0)
    assert.equal(f.meta.get().catalogCursor, phase === 'after-first' ? 1 : 0)
    if (phase === 'after-lock')
      assert.equal(
        (storage.values.get(MEASUREMENT_META_KEY) as { revalidationClaims: unknown[] })
          .revalidationClaims.length,
        1,
      )
    assert.equal(f.clock.pendingCount, 0)
  })

test('V246 health: an unsent ordinary attempt is immediately eligible again', async (t) => {
  const storage = new HealthInterleavingStorage()
  const f = await createPriorityRound(t, storage)
  await f.evidence.clear()
  const rep = f.status.representation!
  const first = f.routes.proposeChallenge(rep, false)!
  const excluded = new Set(TRUSTED_CATALOG.filter((host) => host !== first.candidate.host))
  let visible = true
  storage.afterMeasurementLock = () => {
    visible = false
    delete storage.afterMeasurementLock
  }
  const controller = f.controller(undefined, f.meta, () => visible)
  controller.tick(f.status)
  await nextTurn()
  assert.equal(f.calls.length, 0)
  assert.deepEqual(f.meta.get(), { lastChallengeAt: 0, catalogCursor: 0 })
  assert.equal(controller.snapshot().reason, 'hidden')
  assert.equal(
    f.routes.proposeChallenge(rep, false, excluded)?.candidate.host,
    first.candidate.host,
  )
  visible = true
  controller.tick(f.status)
  await nextTurn()
  assert.equal(f.calls[0], first.candidate.host)
  assert.equal(f.meta.get().lastChallengeAt, f.clock.now())
  assert.equal(f.routes.proposeChallenge(rep, false, excluded), null)
})

for (const changed of ['generation', 'cursor', 'time'] as const)
  test(`V246 health: cancelling before dispatch preserves another tab's ${changed}`, async (t) => {
    const storage = new HealthInterleavingStorage()
    const f = await createPriorityRound(t, storage)
    let visible = true
    storage.afterMeasurementLock = () => {
      delete storage.afterMeasurementLock
      visible = false
      const key = MEASUREMENT_META_KEY
      if (changed === 'generation')
        storage.values.set(key, {
          ...(storage.values.get(key) as object),
          coordinationGeneration: 'another',
        })
      else if (changed === 'cursor') f.meta.update({ catalogCursor: 7 })
      else f.meta.update({ lastChallengeAt: f.clock.now() - 1 })
    }
    f.controller(undefined, f.meta, () => visible).tick(f.status)
    await nextTurn()
    assert.equal(f.calls.length, 0)
    assert.deepEqual(f.meta.get(), {
      lastChallengeAt: f.clock.now() - Number(changed === 'time'),
      catalogCursor: changed === 'cursor' ? 7 : 1,
    })
  })

for (const fault of ['before lock', 'after write', 'after reset'])
  test(`V246 health: an unsent refund failure ${fault} respects its owner and cooldown`, async (t) => {
    const storage = new HealthInterleavingStorage()
    const f = await createPriorityRound(t, storage)
    await f.evidence.clear()
    let visible = true
    const controller = f.controller(undefined, f.meta, () => visible)
    storage.afterMeasurementLock = () => {
      visible = false
      delete storage.afterMeasurementLock
      const fail = () => {
        if (fault === 'after reset') controller.reset()
        throw Error('controlled refund failure')
      }
      if (fault === 'before lock') storage.beforeMeasurementLock = fail
      else storage.afterMeasurementLock = fail
    }
    controller.tick(f.status)
    await nextTurn()
    assert.equal(f.calls.length, 0)
    assert.equal(f.meta.get().lastChallengeAt, fault === 'before lock' ? f.clock.now() : 0)
    assert.equal(
      controller.snapshot().reason,
      fault === 'after reset' ? 'generation' : 'measurement-error',
    )
    delete storage.beforeMeasurementLock
    delete storage.afterMeasurementLock
    visible = true
    if (fault !== 'after reset') {
      f.clock.advance(599999)
      controller.tick(f.status)
      await nextTurn()
      assert.equal(f.calls.length, 0)
      f.clock.advance(1)
    }
    controller.tick(f.status)
    await nextTurn()
    assert.ok(f.calls.length > 0)
  })

test('V246 health: shared cooldown skips the lock and observes a remote clear', async (t) => {
  const storage = new HealthInterleavingStorage()
  const f = await createPriorityRound(t, storage)
  let locks = 0
  storage.beforeMeasurementLock = () => locks++
  f.meta.update({ lastChallengeAt: f.clock.now() })
  const controller = f.controller()
  for (let i = 0; i < 30; i++) {
    controller.tick(f.status)
    await nextTurn()
    f.clock.advance(1000)
  }
  assert.equal(f.calls.length, 0)
  assert.equal(controller.snapshot().reason, 'cross-tab-cooldown')
  assert.ok(locks <= 1)
  await f.meta.clear()
  controller.tick(f.status)
  await nextTurn()
  assert.ok(f.calls.length > 0)
  assert.ok(locks > 0)
})

async function createHealthSourceRenewal(t: TestContext, catalogFirst = false) {
  const scope = testScope(t),
    storage = new HealthInterleavingStorage(),
    f = fixture(scope, storage)
  const url = media('health-source-renewal', 'video.m4s'),
    replacement = media('health-source-renewal', 'video.m4s', 'renewed'),
    sourceHost = new URL(url).hostname,
    catalogHost = TRUSTED_CATALOG.find((host) => host !== sourceHost)!
  await f.settings.update({
    considerNativeSources: true,
    catalogOverrides: Object.fromEntries(
      TRUSTED_CATALOG.map((host) => [host, catalogFirst && host === catalogHost]),
    ),
  })
  assert.equal(
    f.adapter.transform(dash(url), 'trusted-api', 'initial-health', {
      contentId: '55',
      requestSequence: 1,
    }).accepted,
    true,
  )
  const identity = f.vault.contextForUrl(url)
  assert.ok(identity)
  const renewSource = () => {
    assert.equal(
      f.adapter.transform(dash(replacement), 'trusted-api', 'renewed-health', {
        contentId: '55',
        requestSequence: 2,
      }).accepted,
      true,
    )
    assert.equal(f.vault.contextForUrl(replacement)?.representation, identity.representation)
    assert.notEqual(f.vault.match(url).status, 'matched', 'the old exact URL lost authorization')
  }
  const probeUrls: string[] = [],
    reservedTypes: string[] = []
  scope.defer(
    f.routes.subscribe((event) => {
      if (event.type === 'route-planned' && event.decision.reason === 'safe-challenger')
        reservedTypes.push(event.decision.routeType)
    }),
  )
  const meta = new MeasurementMetaStore(storage, f.clock.now)
  const runner = (read: (input: RangeProbeInput) => RangeProbeResult) => {
    const controller = scope.own(
      new MeasurementController(
        f.routes,
        meta,
        {
          read: async (input) => {
            probeUrls.push(input.url)
            return read(input)
          },
        },
        f.clock.now,
        f.clock,
      ),
    )
    controller.tick({
      generationActive: true,
      representation: identity.representation,
      demand: { kind: 'video', requiredMbps: 5, highDemand: false },
      stableProgressTicks: 25,
      stableProgressMs: 25_000,
      progressObservation: 'progress',
      playableBufferSec: 40,
      visible: true,
      seeking: false,
      recovering: false,
      disabled: false,
    })
    return controller
  }
  return { ...f, storage, meta, url, catalogHost, probeUrls, reservedTypes, renewSource, runner }
}

const directHealthProbe = (bytes: number): RangeProbeResult => ({
  bytes,
  elapsedMs: 100,
  ttfbMs: 10,
  status: 206,
  directRange: true,
  reason: 'sample-complete',
})

async function createDemandRound(t: TestContext, bytes = 1024) {
  const scope = testScope(t),
    storage = new SharedEvidenceStorage(),
    f = fixture(scope, storage)
  const url = media('health-demand', 'video.m4s')
  assert.equal(f.adapter.transform(dash(url)).accepted, true)
  f.routes.observePlaybackRate(1)
  await finish(f, start(f, url, 1))
  await finish(f, start(f, url, 2))
  const affinity = f.session.get().affinity
  assert.ok(affinity)
  const [backup, due] = TRUSTED_CATALOG.filter((host) => host !== affinity.host)
  assert.ok(backup && due)
  const meta = new MeasurementMetaStore(storage, f.clock.now, createRuntimeIds(), (host, kind) =>
    f.evidence.readCurrentControl(host, kind),
  )
  const calls: string[] = []
  const controller = scope.own(
    new MeasurementController(
      f.routes,
      meta,
      {
        read: async (input) => {
          calls.push(input.host!)
          assert.equal(input.limit, 384 * 1024)
          return directHealthProbe(bytes)
        },
      },
      f.clock.now,
      f.clock,
      undefined,
      undefined,
      f.settings,
      f.clock.monotonicNow,
      createRuntimeIds(),
    ),
  )
  const record = (host: string, success: boolean) =>
    f.evidence.record(host, 'video', {
      requestId: (success ? 'ok-' : 'failure-') + host,
      at: f.clock.now(),
      source: 'transport',
      outcome: success ? 'success' : 'failure',
      throughputMbps: success ? 10 : null,
      ttfbMs: success ? 10 : null,
      failureKind: success ? null : 'network',
    })
  const tick = async (rate = 1) => {
    f.routes.observePlaybackRate(rate)
    controller.tick({
      generationActive: true,
      representation: f.session.get().representation,
      demand: { kind: 'video', requiredMbps: 5 * rate, highDemand: false },
      stableProgressTicks: 25,
      stableProgressMs: 25_000,
      progressObservation: 'progress',
      playableBufferSec: 40,
      visible: true,
      seeking: false,
      recovering: false,
      disabled: false,
    })
    await nextTurn()
    assert.strictEqual(f.session.get().affinity, affinity)
    assert.equal(f.clock.pendingCount, 0)
  }
  return { ...f, backup, due, meta, calls, record, tick }
}

test('V244 health: adequate standby skips exploration without spending cursor or cooldown', async (t) => {
  const f = await createDemandRound(t)
  await f.record(f.backup, true)
  await f.tick()
  assert.deepEqual(f.calls, [])
  assert.equal(f.meta.get().catalogCursor, 0)
  assert.equal(f.meta.get().lastChallengeAt, 0)
  // One 10 Mbps sample yields 7 Mbps conservative capacity. 2x needs 10 Mbps.
  await f.tick(2)
  assert.equal(f.calls.length, 3)
  assert.equal(f.meta.get().catalogCursor, 1)
  assert.equal(f.meta.get().lastChallengeAt, f.clock.now())
})

test('V244 health: only a due isolation is revalidated when another standby is adequate', async (t) => {
  const f = await createDemandRound(t)
  await f.record(f.due, false)
  f.clock.advance(600_000)
  await f.record(f.backup, true)
  await f.tick()
  assert.deepEqual(f.calls, [f.due])
  await f.meta.withLock((lock) => {
    assert.deepEqual(
      f.meta.coordination(lock)!.claims.map((claim) => claim.host),
      [f.due],
    )
  })
  assert.equal(f.meta.get().catalogCursor, 1)
  assert.equal(f.meta.get().lastChallengeAt, f.clock.now())
})

test('V244 health: a fast primary alone starts exploration and the first adequate sample stops it', async (t) => {
  const f = await createDemandRound(t, 384 * 1024)
  await f.tick()
  assert.equal(f.calls.length, 1)
  assert.equal(f.evidence.get(f.calls[0]!, 'video')?.samples.at(-1)?.source, 'challenge')
  assert.equal(f.meta.get().catalogCursor, 1)
  assert.equal(f.meta.get().lastChallengeAt, f.clock.now())
})

for (const reason of ['stale', 'forbidden', 'isolated', 'invalid'] as const)
  test(`V244 health: fast standby cannot stop exploration when ${reason}`, async (t) => {
    const f = await createDemandRound(t)
    await f.record(f.backup, true)
    if (reason === 'stale') f.clock.advance(300_001)
    if (reason === 'forbidden')
      await f.restrictions.add({
        host: f.backup,
        type: 'black',
        kind: 'video',
        reason: 'controlled',
        expireAt: f.clock.now() + 60_000,
      })
    if (reason === 'isolated') await f.record(f.backup, false)
    if (reason === 'invalid') f.vault.invalidate(f.session.get().representation!, f.backup)
    await f.tick()
    assert.equal(f.calls.length, 3)
    assert.ok(!f.calls.includes(f.backup))
  })

for (const ordinal of [1, 2]) {
  test(`V2221 health source: reservation ${ordinal} is rechecked immediately before dispatch`, async (t) => {
    const f = await createHealthSourceRenewal(t, ordinal === 2)
    let locks = 0
    f.storage.afterMeasurementLock = () => {
      if (++locks === ordinal) f.renewSource()
    }
    const controller = f.runner(() => directHealthProbe(1024))
    await nextTurn()
    assert.deepEqual(
      f.reservedTypes,
      ordinal === 2 ? ['catalog-generated', 'native-signed'] : ['native-signed'],
    )
    assert.deepEqual(
      f.probeUrls.map((url) => new URL(url).hostname),
      ordinal === 2 ? [f.catalogHost] : [],
      'the revoked exact URL is never passed to the probe',
    )
    assert.equal(controller.snapshot().reason, 'source-changed')
    assert.equal(f.meta.get().lastChallengeAt, f.clock.now(), 'round cooldown remains consumed')
    assert.equal(f.clock.pendingCount, 0)
  })
}

for (const renew of [false, true]) {
  test(`V2221 health source: UI reports a sample only after a confirmed write, renew=${renew}`, async (t) => {
    const f = await createHealthSourceRenewal(t)
    let evidenceLocks = 0
    f.storage.beforeEvidenceWrite = () => {
      if (++evidenceLocks === 1 && renew) f.renewSource()
    }
    const controller = f.runner(() => directHealthProbe(128 * 1024))
    await nextTurn()
    assert.deepEqual(f.probeUrls, [f.url])
    assert.equal(evidenceLocks, 1)
    const host = new URL(f.url).hostname
    assert.equal(f.evidence.get(host, 'video')?.samples.length ?? 0, renew ? 0 : 1)
    assert.equal(controller.snapshot().reason, renew ? 'source-changed' : 'sample-recorded')
  })
}

class CountedMetadata extends MeasurementMetaStore {
  claimCalls = 0
  updates = 0
  override claimRevalidation(generation: string, claim: RevalidationClaim): boolean {
    this.claimCalls++
    return super.claimRevalidation(generation, claim)
  }
  override update(change: Partial<MeasurementMeta>, valid?: () => boolean): void {
    this.updates++
    super.update(change, valid)
  }
}

async function fillClaims(meta: MeasurementMetaStore, storage: StoragePort) {
  await meta.withLock((lock) => {
    const generation = meta.coordination(lock)!.generation
    const claims = Array.from({ length: 96 }, (_, index) => ({
      host: `full-${index}.example`,
      kind: 'video',
      stamp: { generation: 'synthetic-evidence', recordId: `record-${index}`, revision: 1 },
      claimId: `claim-${index}`,
      roundId: 'filled-round',
    }))
    // A full historical ledger is fixture input, not authority to claim these synthetic stamps.
    storage.set(MEASUREMENT_META_KEY, {
      ...storage.get<Record<string, unknown>>(MEASUREMENT_META_KEY, {}),
      revalidationClaims: claims,
    })
    assert.equal(meta.coordination(lock)!.generation, generation)
    assert.equal(meta.coordination(lock)!.claims.length, 96)
  })
}

for (const oldEnough of [true, false])
  test(`V2213 health fallback: full shared claims ${oldEnough ? 'allow ordinary six-hour candidates' : 'cannot bypass six-hour freshness'}`, async (t) => {
    const f = await createPriorityRound(t)
    await fillClaims(f.meta, f.storage)
    if (oldEnough) f.clock.advance(6 * 60 * 60_000)
    const meta = new CountedMetadata(f.storage, f.clock.now, createRuntimeIds(), f.readControl)
    f.controller(undefined, meta).tick(f.status)
    await nextTurn()
    assert.equal(f.calls.length, oldEnough ? 3 : 0)
    assert.equal(
      meta.claimCalls,
      1,
      'a failed priority opportunity is not claimed again in the same round',
    )
    assert.equal(
      meta.updates,
      oldEnough ? 1 : 0,
      'ordinary fallback consumes no second cooldown or cursor update',
    )
    assert.equal(meta.get().catalogCursor, oldEnough ? 1 : 0)
    assert.equal(
      f.storage.get<{ revalidationClaims: unknown[] }>(MEASUREMENT_META_KEY, null!)
        .revalidationClaims.length,
      96,
    )
    assert.equal(f.clock.pendingCount, 0)
  })

test('V2213 health fallback: two controllers still consume one ordinary round cooldown', async (t) => {
  const f = await createPriorityRound(t)
  await fillClaims(f.meta, f.storage)
  f.clock.advance(6 * 60 * 60_000)
  const a = new CountedMetadata(f.storage, f.clock.now, createRuntimeIds(), f.readControl)
  const b = new CountedMetadata(f.storage, f.clock.now, createRuntimeIds(), f.readControl)
  f.controller(undefined, a).tick(f.status)
  f.controller(undefined, b).tick(f.status)
  await nextTurn()
  assert.equal(f.calls.length, 3)
  assert.equal(a.claimCalls + b.claimCalls, 1)
  assert.equal(a.updates + b.updates, 1)
  assert.equal(a.get().catalogCursor, 1)
  assert.equal(f.clock.pendingCount, 0)
})

test('V2213 health fallback: cancellation during failed claim cannot start ordinary work', async (t) => {
  const f = await createPriorityRound(t)
  f.clock.advance(6 * 60 * 60_000)
  let controller: MeasurementController
  class CancelledClaim extends CountedMetadata {
    override claimRevalidation(_generation: string, _claim: RevalidationClaim): boolean {
      this.claimCalls++
      controller.cancel('controlled-fallback-cancellation')
      return false
    }
  }
  const meta = new CancelledClaim(f.storage, f.clock.now, createRuntimeIds(), f.readControl)
  controller = f.controller(undefined, meta)
  controller.tick(f.status)
  await nextTurn()
  assert.equal(f.calls.length, 0)
  assert.equal(meta.claimCalls, 1)
  assert.equal(meta.updates, 0)
  assert.equal(f.clock.pendingCount, 0)
})

class ClaimFaultStorage extends SharedEvidenceStorage {
  mode: 'normal' | 'before-save' | 'unknown-save' | 'protocol-loss' = 'normal'
  failNextRead = false
  override readResult<T>(key: string, fallback: T): { ok: true; value: T } | { ok: false } {
    if (key === MEASUREMENT_META_KEY && this.failNextRead) {
      this.failNextRead = false
      return { ok: false }
    }
    return super.readResult(key, fallback)
  }
  override set<T>(key: string, value: T): void {
    const payload = value as Record<string, unknown>
    const claimWrite =
      key === MEASUREMENT_META_KEY &&
      Array.isArray(payload.revalidationClaims) &&
      payload.revalidationClaims.length > 0
    if (claimWrite && this.mode === 'before-save') throw Error('controlled claim write rejection')
    if (claimWrite && this.mode === 'protocol-loss') {
      super.set(key, {
        schema: 2,
        catalogCursor: 0,
        lastChallengeAt: 0,
        updatedAt: payload.updatedAt,
      })
      return
    }
    super.set(key, value)
    if (claimWrite && this.mode === 'unknown-save') this.failNextRead = true
  }
}

for (const mode of ['before-save', 'unknown-save', 'protocol-loss'] as const)
  test(`V2213 health fallback: ${mode} disables priority but keeps ordinary bounded work`, async (t) => {
    const storage = new ClaimFaultStorage(),
      f = await createPriorityRound(t, storage)
    f.clock.advance(6 * 60 * 60_000)
    storage.mode = mode
    const meta = new CountedMetadata(storage, f.clock.now, createRuntimeIds(), f.readControl)
    f.controller(undefined, meta).tick(f.status)
    await nextTurn()
    assert.equal(f.calls.length, 3)
    assert.equal(new Set(f.calls).size, 3)
    assert.equal(meta.claimCalls, 1)
    assert.equal(meta.updates, 1)
    assert.equal(meta.get().catalogCursor, 1)
    assert.equal(meta.get().lastChallengeAt, f.clock.now())
    assert.equal(f.clock.pendingCount, 0)
  })
