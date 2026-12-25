import test from 'node:test'
import assert from 'node:assert/strict'
import { testScope } from '../../../support/scope.ts'
import { SharedEvidenceStorage } from '../../../support/shared-evidence-storage.ts'
import { fixture, dash, media } from '../routing-fixture.ts'
import { MeasurementController } from '../../../../src-v2/application/measurement/measurement-controller.ts'
import { MeasurementMetaStore } from '../../../../src-v2/state/measurement-meta-store.ts'

test('V244 connectivity: playurl, progress and reconnect need no zone lookup or legacy preference', (t) => {
  const scope = testScope(t)
  const key = 'bilicdn.v2.network'
  const storage = new (class extends SharedEvidenceStorage {
    reads = 0
    override get<T>(name: string, fallback: T): T {
      if (name === key) this.reads++
      return super.get(name, fallback)
    }
  })()
  const old = { schema: 1, enabled: true, generation: 5, groups: [] }
  storage.set(key, old)
  let requests = 0
  const unexpected = async (): Promise<never> => {
    requests++
    throw Error('Unexpected background request')
  }
  scope.defineGlobal('fetch', { configurable: true, value: unexpected })
  const f = fixture(scope, storage)
  const { routes, clock, settings } = f
  const measurement = scope.own(
    new MeasurementController(
      routes,
      new MeasurementMetaStore(storage, clock.now),
      { read: unexpected },
      clock.now,
      clock,
      undefined,
      undefined,
      settings,
      clock.monotonicNow,
    ),
  )
  for (const [index, online] of [true, false, true].entries()) {
    if (index > 0) {
      f.networkChanged()
      measurement.networkChanged()
    }
    routes.noteConnectivity(online)
    const url = media('12345', '30080.m4s')
    assert.equal(f.adapter.transform(dash(url), 'trusted-api').accepted, true)
    clock.advance(0)
    measurement.tick({
      disabled: false,
      generationActive: true,
      representation: f.vault.contextForUrl(url)!.representation,
      demand: null,
      stableProgressTicks: 1,
      stableProgressMs: 1000,
      progressObservation: 'progress',
      playableBufferSec: 2,
      visible: true,
      seeking: false,
      recovering: false,
    })
    clock.advance(300_000)
    assert.equal(requests, 0)
    assert.equal(storage.reads, 0)
    assert.equal(storage.listeners.has(key), false)
    assert.deepEqual(storage.values.get(key), old)
  }
  assert.equal(f.evidence.networkRevision, 2)
  assert.equal(clock.pendingCount, 0)
})
