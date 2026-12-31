import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  circuitCreditEligible,
  retryTransportEligible,
  classifyTransportResult,
} from '../../../src-v2/application/routing/transport-result.ts'
import { fixture, dash, media } from './routing-fixture.ts'
import { start } from '../../support/route-dispatch.ts'
import { testScope } from '../../support/scope.ts'
import {
  type RequestContext,
  type TransportObservation,
} from '../../../src-v2/domain/transport-model.ts'

function observation(request: RequestContext): TransportObservation {
  return {
    request,
    generation: request.generation,
    epoch: request.epoch,
    representation: request.representation,
    kind: request.kind,
    decisionId: request.decisionId,
    routeType: request.routeType,
    originalHost: request.originalHost,
    targetHost: request.targetHost,
    finalHost: request.targetHost,
    streamKey: null,
    status: 206,
    bytes: 131072,
    retryVerifiedBytes: 131072,
    elapsedMs: 100,
    ttfbMs: 10,
    completedAt: 1000,
    outcome: 'success',
    responseUrlMatchesRequest: true,
  }
}

test('V2216 admission: health samples, circuit credit and retry proof have separate qualifications', (t) => {
  const f = fixture(testScope(t)),
    url = media('admission', 'a.m4s')
  f.adapter.transform(dash(url))
  const request = start(f, url, 1).request,
    ordinary = observation(request)
  const result = classifyTransportResult(ordinary)
  assert.equal(result.type, 'success')
  if (result.type !== 'success') throw Error('Expected success sample')
  assert.equal(circuitCreditEligible(ordinary, result.sample), true)
  assert.equal(retryTransportEligible(request, ordinary), true)
  const { retryVerifiedBytes: verifiedBytes, ...withoutProof } = ordinary
  assert.equal(verifiedBytes, ordinary.bytes)
  const untrusted = { ...withoutProof, circuitVerified: false }
  assert.equal(classifyTransportResult(untrusted).type, 'success')
  assert.equal(circuitCreditEligible(untrusted, result.sample), false)
  assert.equal(retryTransportEligible(request, untrusted), false)
  assert.equal(circuitCreditEligible({ ...ordinary, status: 200 }, result.sample), true)
  assert.equal(retryTransportEligible(request, { ...ordinary, status: 200 }), false)
  assert.equal(circuitCreditEligible(ordinary, { ...result.sample, bytes: 65535 }), false)
  assert.equal(retryTransportEligible(request, { ...ordinary, finalHost: 'other.example' }), false)
})

test('V249 transport speed eligibility preserves short-circuit and timing reads', (t) => {
  const f = fixture(testScope(t))
  const url = media('admission', 'speed.m4s')
  f.adapter.transform(dash(url))
  const base = observation(start(f, url, 1).request)
  for (const eligible of [false, true]) {
    const reads: string[] = []
    const result = classifyTransportResult({
      ...base,
      get speedEligible() {
        reads.push('eligible')
        return eligible
      },
      get bytes() {
        reads.push('bytes')
        return base.bytes
      },
      get elapsedMs() {
        reads.push('duration')
        return base.elapsedMs
      },
      get ttfbMs() {
        reads.push('wait')
        return base.ttfbMs
      },
    })
    assert.equal(result.type, 'success')
    assert.deepEqual(reads, [
      'eligible',
      ...(eligible ? ['bytes', 'duration', 'bytes', 'duration'] : []),
      'wait',
      'bytes',
      'duration',
      'wait',
    ])
  }
})

test('V2216 admission: static predicates preserve short-circuit reads', (t) => {
  const f = fixture(testScope(t)),
    url = media('admission', 'b.m4s')
  f.adapter.transform(dash(url))
  const request = start(f, url, 1).request,
    ordinary = observation(request)
  const result = classifyTransportResult(ordinary)
  if (result.type !== 'success') throw Error('Expected sample')
  const sample = {
    ...result.sample,
    get bytes(): number {
      throw Error('Late bytes read')
    },
  }
  assert.equal(circuitCreditEligible({ ...ordinary, circuitVerified: false }, sample), false)
  const unverified = {
    ...ordinary,
    retryVerifiedBytes: 0,
    get generation(): RequestContext['generation'] {
      throw Error('Late identity read')
    },
  }
  assert.equal(retryTransportEligible(request, unverified), false)
})

test('V247 routing: HTTP classification keeps resource, host lock and Native revocation distinct', (t) => {
  const f = fixture(testScope(t))
  const url = media('v247-rejected', 'a.m4s')
  assert.ok(f.adapter.transform(dash(url)).accepted)
  const row: TransportObservation = {
    ...observation(start(f, url, 1).request),
    streamKey: 'resource',
    outcome: 'failure',
    status: 403,
  }
  assert.equal(classifyTransportResult(row).type, 'catalog-forbidden')
  for (const status of [404, 410])
    assert.equal(classifyTransportResult({ ...row, status }).type, 'catalog-resource-missing')
  for (const status of [403, 404, 410])
    assert.equal(
      classifyTransportResult({ ...row, status, streamKey: null }).type,
      'request-rejected',
    )
  assert.equal(classifyTransportResult({ ...row, outcome: 'abort' }).type, 'ignore')
  const native: TransportObservation = {
    ...row,
    routeType: 'native-signed',
    failureKind: 'native-invalid',
  }
  assert.equal(classifyTransportResult(native).type, 'native-invalid')
  assert.equal(
    classifyTransportResult({ ...native, representation: null }).type,
    'request-rejected',
  )
})
