import assert from 'node:assert/strict'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { type TransportObservation } from '../../../src-v2/domain/transport-model.ts'
import { dash, fixture, media } from './routing-fixture.ts'
import { start, finish } from '../../support/route-dispatch.ts'
import { testScope } from '../../support/scope.ts'

export async function slowScenario(
  t: Parameters<typeof testScope>[0],
  native = false,
  onlyPair = false,
) {
  const scope = testScope(t)
  const f = fixture(scope),
    url = media('231/100', 'video.m4s')
  if (native) await f.settings.update({ considerNativeSources: true })
  if (onlyPair)
    await f.settings.update({
      catalogOverrides: Object.fromEntries(
        TRUSTED_CATALOG.map((host) => [
          host,
          host === TRUSTED_CATALOG[0] || host === TRUSTED_CATALOG[2],
        ]),
      ),
    })
  assert.equal(f.adapter.transform(dash(url)).accepted, true)
  await finish(f, start(f, url, 1))
  await finish(f, start(f, url, 2))
  const initial = f.routes.latestRequested('video')!,
    rep = initial.representation!,
    current = initial.targetHost,
    backup = TRUSTED_CATALOG[2]
  assert.notEqual(current, backup)
  assert.equal(f.session.get().representation, rep)
  let serial = 2
  const transfer = async (mbps: number, overrides: Partial<TransportObservation> = {}) => {
    const { request, applied } = start(f, url, ++serial, 'video', 'xhr-terminal')
    f.clock.advance(200)
    await f.routes.observe({
      ...request,
      request,
      finalHost: request.targetHost,
      streamKey: applied.streamKey,
      status: 206,
      bytes: mbps * 25000,
      ttfbMs: 20,
      elapsedMs: 200,
      completedAt: f.clock.now(),
      outcome: 'success',
      circuitVerified: true,
      responseUrlMatchesRequest: true,
      ...overrides,
    })
  }
  const sample = (seconds: number, delay = 1000) => {
    f.clock.advance(delay)
    const request = f.routes.latestRequested('video')!
    f.routes.observePlaybackFacts({
      generation: request.generation,
      epoch: request.epoch,
      representation: request.representation,
      authorityRevision: request.authorityRevision!,
      routePolicyRevision: request.routePolicyRevision,
      selectionRevision: request.selectionRevision!,
      sampledAt: f.clock.now(),
      sampledTick: f.clock.monotonicNow(),
      playbackRate: f.routes.playbackRate(),
      bufferAheadSec: seconds * f.routes.playbackRate(),
      playbackRevision: 0,
      playableBufferSec: seconds,
    })
  }
  const pressure = () => {
    for (const seconds of [11, 10, 9]) sample(seconds)
  }
  const alternative = async (mbps: number, host: string = backup, ttfbMs = 20) => {
    for (let i = 0; i < 2; i++)
      await f.evidence.record(host, 'video', {
        requestId: 'alternative-' + ++serial,
        at: f.clock.now(),
        source: 'transport',
        outcome: 'success',
        throughputMbps: mbps,
        ttfbMs,
        failureKind: null,
        bytes: mbps * 125000,
        elapsedMs: 1000,
        timingBasis: 'xhr-terminal',
      })
  }
  sample(14)
  const choose = (bytes: number | null = null) =>
    f.routes.apply(url, 'video', undefined, false, bytes, 'xhr-terminal').decision.host
  return { ...f, scope, current, backup, rep, url, transfer, sample, pressure, alternative, choose }
}
