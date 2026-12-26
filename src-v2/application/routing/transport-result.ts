import { isCatalogHost } from '../../domain/catalog.ts'
import { MIN_THROUGHPUT_BYTES, sampleTiming } from '../../domain/evidence.ts'
import { type EvidenceSample } from '../../domain/evidence-model.ts'
import { type MediaKind, type RepresentationId } from '../../domain/model.ts'
import { type RequestContext, type TransportObservation } from '../../domain/transport-model.ts'
import { type RouteTransferSnapshot } from './route-contracts.ts'
export function catalogObservationAllowed(
  catalogOnly: boolean,
  observation: TransportObservation,
): boolean {
  return (
    !catalogOnly ||
    (observation.routeType === 'catalog-generated' &&
      isCatalogHost(observation.targetHost) &&
      (observation.finalHost === observation.targetHost ||
        (observation.finalHost === null && observation.outcome === 'failure')))
  )
}

export function transportSnapshot(observation: TransportObservation): RouteTransferSnapshot {
  const request = observation.request
  return Object.freeze({
    ...(request ?? {}),
    kind: observation.kind,
    routeType: observation.routeType,
    originalHost: observation.originalHost,
    targetHost: observation.targetHost,
    responseHost: observation.finalHost,
    outcome: observation.outcome,
    status: observation.status,
    ...(observation.mediaRangeIssue ? { mediaRangeIssue: observation.mediaRangeIssue } : {}),
    observedAt: observation.completedAt,
    attributionStatus:
      request?.attributionStatus ?? (observation.representation ? 'matched' : 'waiting-data'),
  })
}

/** Called only for a direct, unexpired timeout. The coordinator owns any pending entry. */
export function timeoutDisposition(
  observation: TransportObservation,
  sequence: number | undefined,
  terminalTick: number | null,
) {
  const video = observation.kind === 'video'
  if (
    observation.timingBasis === 'xhr-terminal' &&
    ((video && !observation.nativeXhrTimeout) || sequence === undefined || terminalTick === null)
  )
    return 'ignore'
  return observation.nativeXhrTimeout === true && observation.status === 0 && video
    ? 'pending'
    : 'ordinary'
}

/** A direct success can prove connectivity without meeting the higher speed sample threshold. */
export function deliverySequence(
  observation: TransportObservation,
  sequence: number | undefined,
): number | undefined {
  return observation.status >= 200 &&
    observation.status < 300 &&
    sequence !== undefined &&
    observation.responseUrlMatchesRequest !== false &&
    observation.speedEligible !== false &&
    observation.bytes > 0 &&
    observation.elapsedMs > 0
    ? sequence
    : undefined
}

/** Static transport facts only; persistence, current ownership and timing stay at the call site. */
export function circuitCreditEligible(
  observation: TransportObservation,
  sample: EvidenceSample,
): boolean {
  return (
    observation.circuitVerified !== false &&
    sample.bytes !== undefined &&
    sample.bytes >= MIN_THROUGHPUT_BYTES &&
    sample.elapsedMs !== undefined &&
    Number.isFinite(sample.throughputMbps) &&
    (sample.throughputMbps ?? 0) > 0
  )
}

/** A failed trial can affect its own host without being the current route. */
export function seekTrialMatches(
  request: RequestContext,
  observation: TransportObservation,
): boolean {
  return (
    observation.kind === 'video' &&
    observation.targetHost === request.targetHost &&
    ((observation.status === 0 &&
      observation.finalHost === null &&
      observation.outcome === 'failure') ||
      (observation.finalHost === request.targetHost &&
        observation.responseUrlMatchesRequest === true)) &&
    observation.representation === request.representation &&
    observation.decisionId === request.decisionId &&
    observation.routeType === request.routeType &&
    observation.timingBasis === request.timingBasis &&
    (request.timingBasis === 'fetch-consumer' ||
      (request.timingBasis === 'xhr-terminal' && observation.trustedTerminal === true))
  )
}

/** Only a matched, complete response to the trial's own Range can change affinity. */
export function seekTrialDelivered(
  request: RequestContext,
  observation: TransportObservation,
): boolean {
  return (
    observation.outcome === 'success' &&
    observation.status === 206 &&
    !observation.mediaRangeIssue &&
    observation.speedEligible === true &&
    observation.bytes > 0 &&
    observation.bytes === request.expectedBytes
  )
}

/** A website-selected backup under a host lock can contribute only a complete speed sample. */
export function lockedBackupSample(request: RequestContext, observation: TransportObservation) {
  if (
    (!request.mediaRangeEligible && !request.mpdRange?.temporary) ||
    !seekTrialMatches(request, observation) ||
    !seekTrialDelivered(request, observation)
  )
    return null
  const result = classifyTransportResult(observation)
  return result.type === 'success' &&
    result.sample.ttfbMs !== null &&
    circuitCreditEligible(observation, result.sample)
    ? result
    : null
}

export function retryTransportEligible(
  request: RequestContext,
  observation: TransportObservation,
): boolean {
  return (
    Number.isSafeInteger(observation.retryVerifiedBytes) &&
    (observation.retryVerifiedBytes ?? 0) >= 64 * 1024 &&
    request.generation === observation.generation &&
    request.epoch === observation.epoch &&
    request.representation === observation.representation &&
    request.kind === observation.kind &&
    request.targetHost === observation.targetHost &&
    observation.kind === 'video' &&
    observation.routeType === 'catalog-generated' &&
    observation.status === 206 &&
    observation.responseUrlMatchesRequest === true &&
    observation.finalHost === observation.targetHost &&
    observation.bytes >= 64 * 1024 &&
    observation.elapsedMs > 0 &&
    observation.ttfbMs !== null &&
    Number.isFinite(observation.ttfbMs) &&
    observation.ttfbMs >= 0
  )
}

export type RouteRejection =
  | { readonly type: 'catalog-forbidden' | 'catalog-resource-missing'; readonly streamKey: string }
  | {
      readonly type: 'native-invalid'
      readonly representation: RepresentationId
      readonly host: string
    }

type TransportResult =
  | { readonly type: 'ignore' }
  | { readonly type: 'request-rejected' }
  | RouteRejection
  | {
      readonly type: 'success' | 'failure'
      readonly host: string
      readonly kind: MediaKind
      readonly sample: EvidenceSample
    }

/** Classifies supplied facts only; authorization and every commit stay with the coordinator. */
export function classifyTransportResult(observation: TransportObservation): TransportResult {
  if (observation.outcome === 'abort') return { type: 'ignore' }
  const evidenceHost = observation.finalHost ?? observation.targetHost
  if (!evidenceHost) return { type: 'ignore' }
  if (observation.routeType === 'catalog-generated' && observation.streamKey) {
    if (observation.status === 403)
      return { type: 'catalog-forbidden', streamKey: observation.streamKey }
    if (observation.status === 404 || observation.status === 410)
      return { type: 'catalog-resource-missing', streamKey: observation.streamKey }
  }
  const request = observation.request
  if (
    observation.status >= 400 &&
    observation.status < 500 &&
    !(observation.failureKind === 'native-invalid' && observation.representation)
  )
    return { type: 'request-rejected' }
  if (!observation.kind || (request && request.attributionStatus !== 'matched'))
    return { type: 'ignore' }
  const requestId =
    request?.requestId ??
    `${Number(observation.generation)}:${Number(observation.epoch)}:${observation.completedAt}:${observation.targetHost}`
  if (observation.outcome === 'success') {
    if (observation.mediaRangeIssue) return { type: 'ignore' }
    if (!observation.finalHost) return { type: 'ignore' }
    return {
      type: 'success',
      host: observation.finalHost,
      kind: observation.kind,
      sample: {
        ...(observation.timingBasis ? { timingBasis: observation.timingBasis } : {}),
        requestId,
        at: observation.completedAt,
        source: 'transport',
        outcome: 'success',
        throughputMbps:
          observation.speedEligible !== false &&
          observation.bytes >= MIN_THROUGHPUT_BYTES &&
          observation.elapsedMs > 0
            ? (observation.bytes * 8) / observation.elapsedMs / 1000
            : null,
        ttfbMs: observation.ttfbMs,
        failureKind: null,
        ...(sampleTiming(observation.bytes, observation.elapsedMs, observation.ttfbMs) ?? {}),
      },
    }
  }
  const failureKind = observation.failureKind
  if (failureKind === 'native-invalid' && observation.representation)
    return {
      type: 'native-invalid',
      host: evidenceHost,
      representation: observation.representation,
    }
  if (!failureKind || !['network', 'body', 'timeout', 'http-5xx'].includes(failureKind))
    return { type: 'ignore' }
  return {
    type: 'failure',
    host: evidenceHost,
    kind: observation.kind,
    sample: {
      requestId,
      at: observation.completedAt,
      source: 'transport',
      outcome: 'failure',
      throughputMbps: null,
      ttfbMs: observation.ttfbMs,
      failureKind,
    },
  }
}
