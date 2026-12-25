import assert from 'node:assert/strict'
import { type fixture } from '../cases/routing/routing-fixture.ts'
import { requestId, type MediaKind } from '../../src-v2/domain/model.ts'
import {
  type RequestContext,
  type TransportObservation,
} from '../../src-v2/domain/transport-model.ts'
import { type TimingBasis } from '../../src-v2/domain/measurement-time.ts'
import { type AppliedRouteDecision } from '../../src-v2/application/routing/route-contracts.ts'
export function prepare(
  f: ReturnType<typeof fixture>,
  url: string,
  serial: number,
  kind: MediaKind = 'video',
  timingBasis?: TimingBasis,
  expectedBytes: number | null = null,
  range = false,
) {
  const applied: AppliedRouteDecision = f.routes.apply(
    url,
    kind,
    undefined,
    false,
    expectedBytes,
    timingBasis,
    range && expectedBytes ? { start: 0, end: expectedBytes - 1, length: expectedBytes } : null,
  )
  assert.ok(applied.url && applied.context)
  const identity = applied.context
  const request: RequestContext = {
    ...(applied.mediaRangeEligible && { mediaRangeEligible: true }),
    ...(applied.lockedEntry && { lockedEntry: applied.lockedEntry }),
    ...(applied.mpdRange && { mpdRange: applied.mpdRange }),
    ...(timingBasis ? { timingBasis } : {}),
    expectedBytes,
    requestId: requestId(`rigor-${serial}`),
    generation: identity.generation,
    epoch: identity.epoch,
    representation: identity.representation,
    authorityRevision: identity.authorityRevision,
    routePolicyRevision: f.routes.policyRevision(),
    kind,
    attributionStatus: 'matched',
    attributionSource: 'exact',
    decisionId: applied.decision.id,
    routeType: applied.decision.routeType,
    originalHost: applied.sourceHost ?? applied.decision.host!,
    targetHost: applied.decision.host!,
    sourceHost: applied.sourceHost,
    playurlHostChanged: false,
    playurlOutput: null,
    hostChanged: false,
    startedAt: f.clock.now(),
  }
  f.routes.requestStarted(request)
  return { applied, request }
}

export function start(...args: Parameters<typeof prepare>) {
  const work = prepare(...args)
  args[0].routes.dispatchAccepted(work.request)
  return work
}

export async function finish(
  f: ReturnType<typeof fixture>,
  work: ReturnType<typeof start>,
  failure: boolean | 'http-5xx' = false,
) {
  f.clock.advance(100)
  const r = work.request
  const observation: TransportObservation = {
    request: r,
    generation: r.generation,
    epoch: r.epoch,
    representation: r.representation,
    kind: r.kind,
    decisionId: r.decisionId,
    routeType: r.routeType,
    originalHost: r.originalHost,
    targetHost: r.targetHost,
    finalHost: failure === true ? null : r.targetHost,
    streamKey: work.applied.streamKey,
    status: failure === 'http-5xx' ? 503 : failure ? 0 : 206,
    bytes: failure ? 0 : 131072,
    ttfbMs: failure ? null : 10,
    elapsedMs: f.clock.now() - r.startedAt,
    completedAt: f.clock.now(),
    outcome: failure ? 'failure' : 'success',
    ...(failure ? { failureKind: failure === true ? ('network' as const) : failure } : {}),
  }
  await f.routes.observe(observation)
}
