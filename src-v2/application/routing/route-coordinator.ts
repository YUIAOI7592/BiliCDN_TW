import { RetryEvidence } from './retry-evidence.ts'
import { type SeekRouteIntent } from '../playback/recovery-contracts.ts'
import {
  missingBackupTransfers,
  prepareSeekComparison,
  seekRouteCompletion,
} from '../../domain/seek-route.ts'
import type { BufferSupply } from '../../domain/dynamic-buffer.ts'
import { ConnectionRecovery } from './connection-recovery.ts'
import {
  correlatedFailure,
  lastNetworkFailure,
  networkFailure,
} from '../../domain/connection-policy.ts'
import { type NetworkProbe } from './route-contracts.ts'
import { SlowTransfers } from './slow-transfers.ts'
import { RequestOwnership } from './request-ownership.ts'
import { MediaRangeHistory } from './media-range-history.ts'
import { PendingXhrTimeouts } from './pending-xhr-timeouts.ts'
import { RetryPermitState } from './retry-permit-state.ts'
import { activePlanSummary, capacityNumbers, selectionSummary } from './route-projection.ts'
import { type ClosedByteRange, type CompletionBudget } from '../../domain/route-completion.ts'
import {
  controlPlaybackDemand,
  observedPlaybackDemand,
  type RoutePlaybackFacts,
  type PlaybackDemand,
} from '../../domain/playback-demand.ts'
import { readMonotonic, type TimingBasis } from '../../domain/measurement-time.ts'
import { CIRCUIT_SUCCESS_GAP_MS, sameCircuitStamp } from '../../domain/circuit-policy.ts'
import { CircuitObservations } from './circuit-observation.ts'
import { type SettingsReader } from '../../state/settings-contracts.ts'
import { appliedRoute, classifyRequestSource, catalogRequestEligible } from './request-policy.ts'
import {
  catalogRestrictions,
  temporaryRoute,
  catalogCandidates,
  type HardRestriction,
} from '../../domain/route-policy.ts'
import { type EarlyRetryAlternative, type EarlyRetryPermit } from './early-retry-contracts.ts'
import { TRUSTED_CATALOG, isCatalogHost } from '../../domain/catalog.ts'
import {
  chooseRoute,
  rankRoutes,
  retainedRoute,
  type RankRoutesInput,
} from '../../domain/routing.ts'
import {
  evidenceMetrics,
  EVIDENCE_TTL_MS,
  MIN_THROUGHPUT_BYTES,
  sampleTiming,
  addEvidenceSample,
  emptyEvidence,
} from '../../domain/evidence.ts'
import {
  adequateCapacity,
  EARLY_RETRY_HEADROOM,
  capacityMove,
  recentCapacity,
} from '../../domain/route-capacity.ts'
import { startupCapacityPool, startupSelection } from '../../domain/startup-policy.ts'
import {
  isKnownPcdnHost,
  isOversizedBilibiliMedia,
  mediaIdentity,
  parseMediaUrl,
  directProbeUrl,
  replaceUrlHost,
} from '../../domain/url-policy.ts'
import {
  decisionId,
  recoveryActionId,
  type Clock,
  type DecisionId,
  type MediaKind,
  type RepresentationId,
  type SignedRouteHandle,
} from '../../domain/model.ts'
import {
  type CatalogCandidate,
  type NativeCandidate,
  type RouteDecision,
  type RouteCandidate,
  type RouteIdentity,
  type RouteRankingEntry,
} from '../../domain/route-model.ts'
import {
  EMPTY_ROUTE_SNAPSHOT,
  type DomainEvent,
  type AppliedRouteDecision,
  type ChallengeProposal,
  type CommittedChallenge,
  type ChallengePriority,
  type CurrentRouteCapacity,
  type FallbackProgress,
  type RouteSnapshot,
  type RouteTransferSnapshot,
  type StartupCandidate,
  type StartupOptions,
  type RouteCoordinatorPort,
  type RouteSessionPort,
  type RouteRestrictionsPort,
  type RouteEvidencePort,
  type RouteVaultPort,
} from './route-contracts.ts'
import {
  type EvidenceSample,
  type EvidenceMetrics,
  type FailureKind,
} from '../../domain/evidence-model.ts'
import { type TransportObservation, type RequestContext } from '../../domain/transport-model.ts'
import {
  startupCandidates,
  selectionCandidates,
  challengerCandidates,
} from './candidate-planning.ts'
import { materializeRoute, catalogSource } from './request-policy.ts'
import { restrictionSnapshot, restrictedHost, canUseDecision } from './route-restrictions.ts'
import {
  outputAllowed,
  opaquePlayerOutput,
  catalogPlayerOutput,
  normalPlayerOutput,
} from './player-output.ts'
import { type RoutingPolicyReader } from './routing-ports.ts'
import {
  catalogObservationAllowed,
  circuitCreditEligible,
  retryTransportEligible,
  seekTrialMatches,
  seekTrialDelivered,
  classifyTransportResult,
  transportSnapshot,
} from './transport-result.ts'
import { type RuntimeIdPort } from '../../platform/runtime-id-port.ts'

interface RequestRanges {
  readonly mediaRange?: ClosedByteRange | null
  readonly mpdRevision?: number
}

interface SeekTrial {
  readonly mpdSource?: SignedRouteHandle
  readonly decision: Exclude<RouteDecision, { action: 'block' }>
  readonly revision: number
  request?: RequestContext
  accepted?: true
  samplingExpired?: true
}

interface SeekOpportunity {
  /** Absent only for a website-selected MPD backup. It can never commit a route. */
  readonly intent: SeekRouteIntent | null
  readonly mpdRevision: number | null
  readonly backupRemaining?: number
  readonly origin: RequestContext
  readonly previous: RouteDecision
  readonly identity: RouteIdentity
  checking?: boolean
  trial?: SeekTrial
}

interface CapacityProposal {
  outer?: WeakMap<RequestContext, RequestContext>
  readonly decision: RouteDecision
  readonly previous: RouteDecision
  readonly owner: RequestContext
  readonly identity: RouteIdentity
  readonly facts: RoutePlaybackFacts
  readonly revision: number
  readonly emergency: boolean
  readonly rangeReturn: boolean
}

export class RouteCoordinator implements RouteCoordinatorPort {
  #circuits = new CircuitObservations()
  #connection = new ConnectionRecovery()
  #ownership = new RequestOwnership()
  #policyRevision = 0
  #routeSerial = 0
  #planRevisions = new Map<RepresentationId, number>()
  #measurementIds = new WeakMap<object, string>()
  #networkWork: WeakSet<object> | null = null
  #serial = 0
  #recoverySerial = 0
  #decisionPolicies = new Map<DecisionId, number>()
  #plans = new Map<RepresentationId, RouteDecision>()
  #planIdentities = new Map<RepresentationId, RouteIdentity>()
  #requestedRepresentations = new Set<RepresentationId>()
  #unlockedNative = new Map<RepresentationId, Set<string>>()
  #listeners = new Set<(event: DomainEvent) => void>()
  #hostLockedStreams = new Set<string>()
  #acceptedLocked = new WeakSet<object>()
  #startupIncompatible = new Map<string, Set<string>>()
  #streamPlans = new Map<string, RouteDecision>()
  #latest = new Map<string, RouteTransferSnapshot>()
  #requested = new Map<string, RequestContext>()
  #playbackFacts: RoutePlaybackFacts | null = null
  #effectiveRate = 2
  #challengeAttempts = new Map<string, number>()
  #challengeProposals = new WeakMap<
    ChallengeProposal,
    { readonly revision: number; readonly root: string; readonly allowNative: boolean }
  >()
  #firstMediaAt = 0
  #firstVideoAt = 0
  #lastVideoEvidence: {
    readonly host: string
    readonly requestId: string
    readonly identity: RouteIdentity
    readonly source: 'current-transport' | 'current-probe'
  } | null = null
  #startupExhausted = new Set<RepresentationId>()
  #fallbacks = new Map<MediaKind, FallbackProgress>()
  #retryEvidence = new RetryEvidence()
  #retryPermits = new RetryPermitState()
  #pendingXhrTimeouts = new PendingXhrTimeouts()
  #mediaRanges = { audio: new MediaRangeHistory(), video: new MediaRangeHistory() }
  #rangeMoves = new Map<
    DecisionId,
    {
      identity: RouteIdentity
      previous: RouteDecision | undefined
      decision: Exclude<RouteDecision, { action: 'block' }>
      revision: number
      from: string
    }
  >()
  #rangeParents = new WeakMap<RequestContext, RequestContext>()
  #slow = new SlowTransfers()
  #supplyOwners = new WeakSet<RequestContext>()
  #supply: { id: string; tick: number; mbps: number }[] = []
  #acceptedVideo: RequestContext | undefined
  #moves = new Map<DecisionId, CapacityProposal>()
  #seek: SeekOpportunity | null = null
  #backupBudget: {
    identity: RouteIdentity
    host: string
    basis: TimingBasis
    remaining: number
  } | null = null

  #resetCapacity(): void {
    this.#seek = null
    this.#resetSupply()
    this.#slow.reset()
    this.#moves.clear()
    this.#acceptedVideo = undefined
  }

  constructor(
    private readonly clock: Clock,
    private readonly session: RouteSessionPort,
    private readonly settings: SettingsReader,
    private readonly restrictions: RouteRestrictionsPort,
    private readonly evidence: RouteEvidencePort,
    private readonly vault: RouteVaultPort,
    private readonly ids: RuntimeIdPort,
  ) {}

  subscribe(listener: (event: DomainEvent) => void): () => void {
    this.#listeners.add(listener)
    return () => this.#listeners.delete(listener)
  }

  networkChanged(): void {
    this.#seek = null
    this.#playbackFacts = null
    this.#backupBudget = null
    this.#networkWork = new WeakSet()
    this.#challengeProposals = new WeakMap()
    this.#connection.networkChanged(this.clock.now())
    this.#slow.networkChanged()
    this.#resetSupply()
    this.#retryEvidence.reset()
    this.#retryPermits.clear()
    this.#lastVideoEvidence = null
  }

  #sameNetwork(work: object): boolean {
    return !this.#networkWork || this.#networkWork.has(work)
  }

  resetEpoch(): void {
    this.#connection.reset(true)
    this.#backupBudget = null
    this.#resetCapacity()
    this.#mediaRanges.audio.reset()
    this.#mediaRanges.video.reset()
    this.#rangeMoves.clear()
    this.#circuits.reset('content-changed')
    this.#retryEvidence.reset()
    this.#retryPermits.clear()
    this.#pendingXhrTimeouts.clear()
    this.#policyRevision++
    this.#plans.clear()
    this.#planRevisions.clear()
    this.#ownership.reset('content')
    this.#planIdentities.clear()
    this.#unlockedNative.clear()
    this.#decisionPolicies.clear()
    this.#hostLockedStreams.clear()
    this.#startupIncompatible.clear()
    this.#requestedRepresentations.clear()

    this.#streamPlans.clear()
    this.#latest.clear()
    this.#requested.clear()
    this.#playbackFacts = null
    this.#effectiveRate = 2
    this.#challengeAttempts.clear()
    this.#firstMediaAt = 0
    this.#firstVideoAt = 0
    this.#lastVideoEvidence = null
    this.#startupExhausted.clear()
    this.#fallbacks.clear()
  }
  invalidateForUserSetting(): void {
    this.#connection.reset(false)
    this.#backupBudget = null
    this.#resetCapacity()
    this.#mediaRanges.audio.reset()
    this.#mediaRanges.video.reset()
    this.#rangeMoves.clear()
    this.#circuits.invalidate('policy-changed')
    this.#playbackFacts = null
    this.#startupExhausted.clear()
    this.#retryPermits.clear()
    this.#pendingXhrTimeouts.clear()
    this.#policyRevision++
    this.#plans.clear()
    this.#planRevisions.clear()
    this.#ownership.reset('policy')
    this.#planIdentities.clear()
    this.#streamPlans.clear()
    this.#fallbacks.clear()
    this.session.setAffinity(null)
  }
  policyRevision(): number {
    return this.#policyRevision
  }
  isCatalogOnly(): boolean {
    const settings = this.settings.get()
    return !!settings.fixedHost || !settings.considerNativeSources
  }

  // A denied pairing survives policy changes. Only automatic Native selection
  // also stops generating new targets for the same resource.
  #hostLocked(streamKey: string | null): boolean {
    return !!streamKey && this.#hostLockedStreams.has(streamKey) && !this.isCatalogOnly()
  }

  fixedDispatchCurrent(request: RequestContext, applied: AppliedRouteDecision): boolean {
    const { context, decision } = applied
    if (decision.action === 'rewrite' && this.#hostLocked(applied.streamKey)) return false
    if (!this.#decisionAllowed(decision, context, request.kind)) return false
    if (applied.lockedEntry) {
      const owner = this.#ownership.owner(request)
      return (
        !!owner?.kind &&
        this.#requested.get(owner.kind) === owner &&
        owner.decisionId === decision.id &&
        owner.lockedEntry === applied.lockedEntry &&
        this.#lockedCurrent(owner)
      )
    }
    if (decision.reason === 'seek-trial' || decision.reason === 'mpd-backup') {
      const seek = this.#seek
      const owner = this.#ownership.owner(request)
      if (!owner || seek?.identity !== context || seek.trial?.decision !== decision) return false
      // Expiry revokes learning only. A still-authorized, unmodified website backup
      // must not fail its native send because time passed during request preparation.
      if (
        !seek.intent &&
        !this.#backupAllowance(seek, owner.targetHost, owner.expectedBytes, owner.timingBasis)
      )
        seek.trial.samplingExpired = true
      return (
        !seek.trial.accepted &&
        this.#trialCurrent(seek, owner) &&
        this.#requested.get('video') === owner
      )
    }
    if (decision.reason === 'range-alternative') {
      const owner = this.#ownership.owner(request)
      const move = this.#rangeMoves.get(decision.id)
      const state = this.session.get()
      if (
        !owner?.kind ||
        !context ||
        !move ||
        move.identity !== context ||
        move.decision !== decision ||
        !decision.host ||
        this.settings.get().fixedHost ||
        state.disabled ||
        this.settings.get().disabled ||
        this.networkProtected(owner.kind)
      )
        return false
      const avoid = this.#mediaRanges[owner.kind].avoided(context, this.#circuitTick())
      return (
        !!avoid?.has(move.from) &&
        !avoid.has(decision.host) &&
        owner.targetHost === decision.host &&
        owner.routeRevision === move.revision &&
        owner.routePolicyRevision === this.#policyRevision &&
        this.#requested.get(owner.kind) === owner &&
        this.#plans.get(context.representation) === move.previous &&
        this.vault.isCurrentIdentity(context)
      )
    }
    if (decision.reason === 'slow-alternative') {
      const owner = this.#ownership.owner(request)
      const move = this.#moves.get(decision.id)
      return (
        !!owner &&
        !this.settings.get().fixedHost &&
        this.#circuitOwnerCurrent(owner) &&
        this.#requested.get('video') === owner &&
        (!move || this.#moveCurrent(move, owner))
      )
    }
    const state = this.session.get()
    return (
      request.routePolicyRevision === this.#policyRevision &&
      request.generation === state.generation &&
      request.epoch === state.epoch &&
      (!context || this.vault.isCurrentIdentity(context)) &&
      request.targetHost === decision.host &&
      request.targetHost === this.settings.get().fixedHost
    )
  }

  prepareRequest(request: RequestContext): RequestContext {
    const trial = this.#seek?.trial
    const move =
      trial && trial.decision.id === request.decisionId
        ? trial
        : (this.#moves.get(request.decisionId) ?? this.#rangeMoves.get(request.decisionId))
    return this.#ownership.prepare(request, (representation) =>
      move ? move.revision : (this.#planRevisions.get(representation) ?? 0),
    )
  }

  #moveCurrent(move: CapacityProposal, owner: RequestContext): boolean {
    const tick = this.#circuitTick()
    return (
      tick !== null &&
      !this.networkProtected('video') &&
      this.#slow.sustained(tick) &&
      this.#slow.state(tick) !== null &&
      this.#playbackFacts === move.facts &&
      this.#acceptedVideo === move.owner &&
      this.#moves.get(move.decision.id) === move &&
      this.#requested.get('video') === owner &&
      owner.routeRevision === move.revision &&
      this.#plans.get(move.identity.representation) === move.decision &&
      this.vault.isCurrentIdentity(move.identity)
    )
  }

  dispatchAccepted(request: RequestContext): void {
    const owner = this.#ownership.owner(request)
    if (
      !owner?.kind ||
      this.#requested.get(owner.kind) !== owner ||
      owner.routePolicyRevision !== this.#policyRevision
    )
      return
    const identity = owner.representation ? this.vault.identity(owner.representation) : null
    if (
      identity &&
      (!this.vault.isCurrentIdentity(identity) ||
        identity.authorityRevision !== owner.authorityRevision)
    )
      return
    if (owner.lockedEntry) {
      if (!this.#lockedCurrent(owner)) return
      this.#acceptedLocked.add(owner)
      if (owner.lockedEntry.role === 'backup') return
    }
    const seek = this.#seek
    if (seek?.trial?.request === owner) {
      if (
        !seek.trial.accepted &&
        !seek.trial.samplingExpired &&
        this.#trialCurrent(seek, owner) &&
        this.#requested.get('video') === owner
      )
        seek.trial.accepted = true
      return
    }
    const rangeMove = owner.decisionId && this.#rangeMoves.get(owner.decisionId)
    if (rangeMove) {
      if (
        !identity ||
        rangeMove.identity !== identity ||
        this.#plans.get(identity.representation) !== rangeMove.previous ||
        owner.routeRevision !== rangeMove.revision ||
        owner.targetHost !== rangeMove.decision.host ||
        this.networkProtected(owner.kind)
      )
        return
      this.#rangeMoves.delete(rangeMove.decision.id)
      this.#plans.set(identity.representation, { ...rangeMove.decision, reason: 'range-avoided' })
      this.#planRevisions.set(identity.representation, rangeMove.revision)
      this.#planIdentities.set(identity.representation, identity)
      this.#requestedRepresentations.add(identity.representation)
    }
    if (owner.kind === 'audio') {
      this.#rangeParents.delete(owner)
      this.#mediaRanges.audio.accepted(owner, identity, false)
      return
    }
    if (!owner.representation || this.#acceptedVideo === owner) return
    const move = owner.decisionId && this.#moves.get(owner.decisionId)
    const tick = move ? this.#circuitTick() : null
    if (
      owner.routePolicyRevision !== this.#policyRevision ||
      owner.authorityRevision !== this.vault.identity(owner.representation)?.authorityRevision ||
      this.#requested.get('video') !== owner ||
      this.#acceptedVideo === owner ||
      this.#planRevisions.get(owner.representation) !== owner.routeRevision
    )
      return
    const previous = this.#acceptedVideo
    // A one-off original (e.g. a host lock) is still the latest request. It cannot
    // replace the accepted owner of the unchanged plan or stand in for a new plan.
    const temporaryOriginal =
      owner.routeType === 'root-original' &&
      owner.attributionStatus === 'matched' &&
      previous?.targetHost === owner.targetHost &&
      previous.selectionRevision === owner.selectionRevision &&
      previous.routeRevision === owner.routeRevision &&
      previous.decisionId !== owner.decisionId &&
      previous.decisionId === this.#plans.get(owner.representation)?.id &&
      this.#sameNetwork(previous)
    if (!temporaryOriginal) this.#acceptedVideo = owner
    this.#supplyOwners.add(owner)
    this.#mediaRanges.video.accepted(owner, identity, !!move && move.rangeReturn)
    this.#slow.started(owner, previous)
    if (
      move &&
      tick !== null &&
      previous === move.owner &&
      previous.targetHost !== owner.targetHost &&
      this.#moves.get(move.decision.id) === move &&
      this.#plans.get(owner.representation) === move.decision
    )
      this.#slow.switched(previous.targetHost, tick, move.emergency)
    this.#moves.clear()
  }

  dispatchRejected(request: RequestContext): void {
    const owner = this.#ownership.owner(request)
    if (owner && this.#seek?.trial?.request === owner && !this.#seek.trial.accepted)
      this.#seek = null
    if (
      owner?.kind &&
      ((owner.decisionId && this.#rangeMoves.delete(owner.decisionId)) ||
        (owner.kind === 'audio' && this.#rangeParents.has(owner)))
    ) {
      const parent = this.#rangeParents.get(owner)
      this.#rangeParents.delete(owner)
      if (this.#requested.get(owner.kind) === owner) {
        if (parent) this.#requested.set(owner.kind, parent)
        else this.#requested.delete(owner.kind)
      }
      return
    }
    if (
      !owner ||
      owner.kind !== 'video' ||
      !owner.representation ||
      this.#requested.get('video') !== owner ||
      this.#acceptedVideo === owner
    )
      return
    const move = owner.decisionId && this.#moves.get(owner.decisionId)
    if (!move) {
      // A route-planned subscriber may have dispatched another request before this
      // rejected caller even obtained its sequence. Keep the actual accepted owner.
      const accepted = this.#acceptedVideo
      if (
        accepted?.representation === owner.representation &&
        accepted.selectionRevision === owner.selectionRevision &&
        accepted.routeRevision === this.#planRevisions.get(owner.representation) &&
        accepted.decisionId === this.#plans.get(owner.representation)?.id &&
        accepted.authorityRevision === this.vault.identity(owner.representation)?.authorityRevision
      )
        this.#requested.set('video', accepted)
      return
    }
    if (
      this.#acceptedVideo !== move.owner ||
      this.#plans.get(owner.representation) !== move.decision ||
      this.#planRevisions.get(owner.representation) !== move.revision ||
      this.vault.identity(owner.representation) !== move.identity
    )
      return
    // A nested send can reuse the provisional route. Refusing only that send
    // must leave its still-running native caller free to accept or roll back.
    const outer = move.outer?.get(owner)
    if (outer) {
      move.outer?.delete(owner)
      this.#requested.set('video', outer)
      return
    }
    this.#moves.delete(move.decision.id)
    this.#plans.set(owner.representation, move.previous)
    this.#planRevisions.set(owner.representation, move.owner.routeRevision!)
    this.#requested.set('video', move.owner)
  }

  #controlCurrent(observation: TransportObservation): boolean {
    const request = observation.request
    const owned = request ? this.#ownership.owner(request) : null
    const representation = observation.representation
    const plan = representation ? this.#plans.get(representation) : null
    const host = plan?.host ?? observation.targetHost
    const forbidden = host ? this.#hardRestriction(host, observation.kind) : null
    if (
      (forbidden && forbidden !== 'circuit-open') ||
      (representation && host && this.vault.isInvalid(representation, host))
    )
      return false
    if (!representation && observation.streamKey) {
      const streamPlan = this.#streamPlans.get(observation.streamKey)
      return !!streamPlan && streamPlan.id === (owned?.decisionId ?? observation.decisionId)
    }
    if (owned) {
      if (
        !representation ||
        owned.routeRevision !== this.#planRevisions.get(representation) ||
        plan?.id !== owned.decisionId
      )
        return false
      return (
        observation.kind !== 'video' ||
        (this.#ownership.selection?.representation === representation &&
          this.#ownership.selection.revision === owned.selectionRevision)
      )
    }
    // Direct pre-dispatch observations can confirm their owned plan only while no dispatched
    // selection exists. Once native dispatch begins, its request proof is mandatory.
    if (observation.kind && this.#requested.has(observation.kind)) return false
    return !!plan && plan.id === observation.decisionId
  }

  requestStarted(request: RequestContext): void {
    const stamped = this.prepareRequest(request)
    const state = this.session.get()
    if (
      stamped.generation !== state.generation ||
      stamped.epoch !== state.epoch ||
      stamped.routePolicyRevision !== this.#policyRevision
    )
      return
    const current = this.#requested.get(stamped.kind ?? 'unknown')
    if ((current?.dispatchSequence ?? -1) > stamped.dispatchSequence!) return
    this.#networkWork?.add(stamped)
    if (
      stamped.kind &&
      (!current ||
        current.representation !== stamped.representation ||
        current.authorityRevision !== stamped.authorityRevision ||
        current.targetHost !== stamped.targetHost ||
        current.timingBasis !== stamped.timingBasis)
    )
      this.#resetSupply()
    this.#ownership.started(stamped)
    if (request.kind && !this.#firstMediaAt) this.#firstMediaAt = request.startedAt
    if (request.kind === 'video' && !this.#firstVideoAt) this.#firstVideoAt = request.startedAt
    const key = request.kind ?? 'unknown'
    this.#requested.set(key, stamped)
    if (stamped.kind && stamped.representation) {
      const outage = this.#connection.current(stamped.kind)
      const identity = this.vault.identity(stamped.representation)
      if (
        outage &&
        identity &&
        identity !== outage.identity &&
        identity.authorityRevision === stamped.authorityRevision &&
        this.vault.isCurrentIdentity(identity)
      ) {
        // Keep the schedule and attempt count, but revoke the previous in-flight selection.
        this.#connection.retarget(identity)
      }
    }
    if (stamped.kind === 'video') {
      // XHR may re-evaluate its target while reopening. Only the actual request consumes the offer.
      const seek = this.#seek
      if (seek) {
        if (stamped.selectionRevision !== seek.origin.selectionRevision) this.#seek = null
        else if (
          !seek.trial?.request &&
          (stamped.mediaRangeEligible || stamped.mpdRange) &&
          (stamped.expectedBytes ?? 0) >= MIN_THROUGHPUT_BYTES
        ) {
          if (seek.trial?.decision.id === stamped.decisionId) {
            seek.trial.request = stamped
            if (!seek.intent && stamped.timingBasis)
              this.#backupBudget = {
                identity: seek.identity,
                host: stamped.targetHost,
                basis: stamped.timingBasis,
                remaining: 0,
              }
          } else this.#seek = null
        }
      }
      // Reserve the target only during native dispatch. A synchronous rejection rolls it back.
      const move = stamped.decisionId && this.#moves.get(stamped.decisionId)
      if (
        move &&
        current &&
        current !== stamped &&
        current.decisionId === move.decision.id &&
        current.routeRevision === move.revision
      ) {
        move.outer ??= new WeakMap()
        move.outer.set(stamped, current)
      }
      if (
        move &&
        move.owner === this.#acceptedVideo &&
        move.identity === this.vault.identity(move.identity.representation) &&
        this.#plans.get(move.identity.representation) === move.previous &&
        this.#planRevisions.get(move.identity.representation) === move.owner.routeRevision
      ) {
        this.#plans.set(move.identity.representation, move.decision)
        this.#planRevisions.set(move.identity.representation, move.revision)
      }
    }
    if (
      current &&
      (stamped.kind === 'audio' || (stamped.decisionId && this.#rangeMoves.has(stamped.decisionId)))
    )
      this.#rangeParents.set(stamped, current)
    this.#stepCircuits()
    if (stamped.kind)
      this.#circuits.capture(
        stamped,
        stamped,
        this.evidence.control(stamped.targetHost, stamped.kind),
        this.#circuitTick(),
        this.clock.now(),
      )
    if (request.kind && request.representation) {
      const fallback = this.#fallbacks.get(request.kind)
      if (
        fallback?.representation === request.representation &&
        fallback.decisionId === request.decisionId &&
        fallback.plannedHost === request.targetHost &&
        fallback.stage === 'planned' &&
        request.generation === this.session.get().generation &&
        request.epoch === this.session.get().epoch
      ) {
        this.#fallbacks.set(request.kind, {
          ...fallback,
          stage: 'entered-hook',
          requestId: request.requestId,
        })
      }
    }
    this.#emit({ type: 'request-started', at: request.startedAt, request })
    this.#emit({
      type: 'attribution-changed',
      at: request.startedAt,
      requestId: request.requestId,
      status: request.attributionStatus,
      kind: request.kind,
    })
  }

  noteMediaRange(
    request: RequestContext,
    range: ClosedByteRange,
    verdict: 'oversized' | 'outside-range' | 'complete',
  ): void {
    const owner = this.#ownership.owner(request)
    const state = this.session.get()
    const settings = this.settings.get()
    if (
      !owner?.mediaRangeEligible ||
      !owner.representation ||
      !owner.kind ||
      (owner.timingBasis !== 'xhr-terminal' && owner.timingBasis !== 'fetch-consumer') ||
      owner.attributionStatus !== 'matched' ||
      owner.expectedBytes !== range.length ||
      !Number.isSafeInteger(range.start) ||
      !Number.isSafeInteger(range.end) ||
      range.start < 0 ||
      range.end < range.start ||
      range.end - range.start + 1 !== range.length ||
      state.disabled ||
      settings.disabled ||
      owner.generation !== state.generation ||
      owner.epoch !== state.epoch ||
      owner.routePolicyRevision !== this.#policyRevision
    )
      return
    const identity = this.vault.identity(owner.representation)
    if (
      !identity ||
      !this.vault.isCurrentIdentity(identity) ||
      identity.authorityRevision !== owner.authorityRevision ||
      this.vault.isInvalid(owner.representation, owner.targetHost) ||
      this.#hardRestriction(owner.targetHost, owner.kind)
    )
      return
    const tick = this.#circuitTick()
    if (
      identity.kind !== owner.kind ||
      owner.routePolicyRevision !== this.#policyRevision ||
      !this.vault.isCurrentIdentity(identity)
    )
      return
    this.#mediaRanges[owner.kind].note(identity, owner, range, verdict, tick)
  }

  earlyRetryRequestCurrent(request: RequestContext): boolean {
    const settings = this.settings.get(),
      state = this.session.get()
    const owned = this.#ownership.owner(request)
    const plan = request.representation ? this.#plans.get(request.representation) : null
    const preparedRetry = this.#retryPermits.applied()?.decision.id === request.decisionId
    const currentOwner =
      !owned ||
      (this.#ownership.selection?.representation === request.representation &&
        this.#ownership.selection.revision === owned.selectionRevision &&
        (preparedRetry ||
          (plan?.id === request.decisionId &&
            owned.routeRevision === this.#planRevisions.get(request.representation!))))
    return (
      currentOwner &&
      !request.mpdRange?.temporary &&
      this.#sameNetwork(owned ?? request) &&
      !this.networkProtected('video') &&
      !settings.disabled &&
      !state.disabled &&
      !settings.fixedHost &&
      (!this.#ownership.selection || this.#ownership.selection.phase === 'confirmed') &&
      request.kind === 'video' &&
      request.routeType === 'catalog-generated' &&
      request.attributionStatus === 'matched' &&
      request.generation === state.generation &&
      request.epoch === state.epoch &&
      request.routePolicyRevision === this.#policyRevision &&
      !!request.representation &&
      state.representation === request.representation &&
      request.authorityRevision === this.vault.identity(request.representation)?.authorityRevision
    )
  }

  earlyRetryAlternatives(
    request: RequestContext,
    demand: PlaybackDemand,
  ): readonly EarlyRetryAlternative[] {
    const context = this.#earlyRetryContext(request, demand)
    if (!context) return Object.freeze([])
    const alternatives: EarlyRetryAlternative[] = []
    for (const host of TRUSTED_CATALOG) {
      const alternative = this.#earlyRetryAlternativeForHost(request, demand, host, context)
      if (alternative) alternatives.push(alternative)
    }
    return this.earlyRetryRequestCurrent(request) ? Object.freeze(alternatives) : Object.freeze([])
  }

  #earlyRetryContext(request: RequestContext, demand: PlaybackDemand) {
    if (
      !this.earlyRetryRequestCurrent(request) ||
      demand.kind !== 'video' ||
      !Number.isFinite(demand.requiredMbps) ||
      demand.requiredMbps <= 0
    )
      return null
    const now = this.clock.now()
    this.#retryEvidence.prune(now)
    const identity = this.vault.identity(request.representation!)
    if (!identity) return null
    const source = this.#catalogSource(identity)
    if (!source || this.#hostLocked(mediaIdentity(source))) return null
    return { identity, source }
  }

  #earlyRetryAlternativeForHost(
    request: RequestContext,
    demand: PlaybackDemand,
    host: string,
    context = this.#earlyRetryContext(request, demand),
  ): EarlyRetryAlternative | null {
    if (
      !context ||
      !isCatalogHost(host) ||
      host === request.targetHost ||
      this.#hardRestriction(host, 'video') ||
      this.#incompatible(context.source, host) ||
      this.vault.isInvalid(context.identity.representation, host)
    )
      return null
    const unique = this.#retryEvidence.matching(request, host)
    if (unique.length < 2) return null
    const safeMbps = Math.min(...unique.map((row) => row.mbps))
    if (safeMbps < demand.requiredMbps * EARLY_RETRY_HEADROOM) return null
    if (!this.earlyRetryRequestCurrent(request)) return null
    return Object.freeze({
      host,
      safeMbps,
      safePayloadMbps: Math.min(...unique.map((row) => row.payloadMbps)),
      ttfbMs: Math.max(...unique.map((row) => row.ttfbMs)),
      successCount: unique.length,
      oldestAt: Math.min(...unique.map((row) => row.at)),
    })
  }

  prepareEarlyRetry(
    request: RequestContext,
    host: string,
    demand: PlaybackDemand,
  ): EarlyRetryPermit | null {
    if (
      this.#retryPermits.current &&
      this.#retryPermits.current.permit.expiresAt > this.clock.now()
    )
      return null
    if (!this.#earlyRetryAlternativeForHost(request, demand, host)) return null
    const permit = Object.freeze({
      id: this.ids.next('request'),
      expiresAt: this.clock.now() + 2000,
    })
    this.#retryPermits.prepare(permit, request, host, demand)
    return permit
  }

  suppressEarlyRetryEvidence(requestIds: readonly string[]): () => void {
    return this.#retryEvidence.suppress(requestIds)
  }

  revokeEarlyRetry(permit: EarlyRetryPermit): void {
    this.#retryPermits.revoke(permit)
  }

  applyEarlyRetry(
    url: string,
    permit: EarlyRetryPermit,
    unconditionalRange = false,
  ): AppliedRouteDecision | null {
    const pending = this.#retryPermits.current
    if (
      !pending ||
      pending.permit !== permit ||
      this.clock.now() >= permit.expiresAt ||
      !this.earlyRetryRequestCurrent(pending.request)
    )
      return null
    const matched = this.vault.match(url)
    if (
      !matched.context ||
      this.#hostLocked(mediaIdentity(url)) ||
      !['exact', 'catalog-alias'].includes(matched.source) ||
      matched.context.representation !== pending.request.representation ||
      matched.context.authorityRevision !== pending.request.authorityRevision
    )
      return null
    if (!this.#earlyRetryAlternativeForHost(pending.request, pending.demand, pending.host))
      return null
    const candidate: CatalogCandidate = {
      type: 'catalog-generated',
      host: pending.host,
      kind: 'video',
    }
    const decision: RouteDecision = this.#retryPermits.applied(pending)?.decision ?? {
      action: 'rewrite',
      id: this.#nextId(),
      reason: 'early-retry',
      routeType: 'catalog-generated',
      host: pending.host,
      candidate,
      ranking: Object.freeze([]),
    }
    const output = this.#materialize(url, decision, matched.context)
    if (!output) return null
    this.#remember(decision.id)
    const source = parseMediaUrl(url)
    const applied = this.#mediaRangeResult(
      {
        decision,
        url: output,
        context: matched.context,
        streamKey: mediaIdentity(url),
        sourceHost: source?.host ?? null,
      },
      unconditionalRange && !!source && this.#isTrustedMediaResource(source, matched.context),
    )
    return this.#retryPermits.materialize(pending, applied)
  }

  acceptEarlyRetry(permit: EarlyRetryPermit, request: RequestContext): boolean {
    const pending = this.#retryPermits.current
    if (
      !pending ||
      pending.permit !== permit ||
      !this.#retryPermits.applied(pending) ||
      this.clock.now() >= permit.expiresAt ||
      !this.earlyRetryRequestCurrent(pending.request) ||
      !this.earlyRetryRequestCurrent(request) ||
      request.targetHost !== pending.host ||
      request.decisionId !== this.#retryPermits.applied(pending)!.decision.id ||
      this.latestRequested('video')?.requestId !== request.requestId
    )
      return false
    const decision = this.#retryPermits.applied(pending)!.decision
    if (!this.#decisionAllowed(decision, this.#retryPermits.applied(pending)!.context, 'video'))
      return false
    if (!this.#retryPermits.consume(pending)) return false
    this.#savePlan(request.representation!, decision)
    const accepted = this.#ownership.owner(request)
    if (accepted) {
      const committed = this.#ownership.commitRoute(
        request,
        this.#planRevisions.get(request.representation!)!,
      )!
      this.#requested.set('video', committed)
      if (this.#sameNetwork(accepted)) this.#networkWork?.add(committed)
      if (this.#acceptedVideo === accepted) {
        // Committing replaces the stamped owner of the same native send.
        this.#acceptedVideo = committed
        this.#mediaRanges.video.accepted(
          committed,
          this.vault.identity(request.representation!),
          false,
        )
      }
    }
    this.session.setAffinity({
      type: 'catalog-generated',
      host: pending.host,
      confirmedAt: this.clock.now(),
      decisionId: decision.id,
      representation: request.representation,
    })
    this.#emit({ type: 'route-decision', at: this.clock.now(), decision })
    return true
  }

  #demandFor(representation: RepresentationId | null, kind: MediaKind): PlaybackDemand {
    return controlPlaybackDemand(
      kind,
      representation ? this.vault.groupSummary(representation)?.bandwidth : null,
      this.#effectiveRate,
    )
  }

  observePlaybackRate(rate: number): void {
    const next = Number.isFinite(rate) && rate > 0 ? rate : 2
    if (this.#seek && (this.#seek.intent?.rate ?? this.#effectiveRate) !== next) this.#seek = null
    if (next !== this.#effectiveRate) {
      this.#playbackFacts = null
      this.#resetSupply()
      this.#slow.invalidate()
      this.#circuits.invalidate('rate-changed')
    }
    this.#effectiveRate = next
  }
  playbackRate(): number {
    return this.#effectiveRate
  }
  firstMediaAt(kind?: MediaKind): number {
    return kind === 'video' ? this.#firstVideoAt : this.#firstMediaAt
  }
  latestRequested(kind: MediaKind): RequestContext | null {
    return this.#requested.get(kind) ?? null
  }

  recoveryEligible(
    request: Pick<
      RequestContext,
      'generation' | 'epoch' | 'representation' | 'authorityRevision' | 'routePolicyRevision'
    >,
  ): boolean {
    const state = this.session.get(),
      settings = this.settings.get()
    if (
      settings.disabled ||
      request.routePolicyRevision !== this.#policyRevision ||
      request.generation !== state.generation ||
      request.epoch !== state.epoch ||
      !request.representation
    )
      return false
    const identity = this.vault.identity(request.representation),
      decision = this.#plans.get(request.representation)
    return (
      !!identity &&
      identity.kind === 'video' &&
      identity.authorityRevision === request.authorityRevision &&
      this.vault.isCurrentIdentity(identity) &&
      !!decision &&
      this.#planIdentities.get(request.representation) === identity &&
      this.#decisionAllowed(decision, identity, 'video')
    )
  }

  recognizesMedia(url: string): boolean {
    const parsed = parseMediaUrl(url)
    if (!parsed) return this.isCatalogOnly() && this.isBilibiliMedia(url)
    const match = this.vault.match(url)
    const media = parsed.kind !== 'unknown' || match.source === 'exact'
    return media && (!this.isCatalogOnly() || this.isBilibiliMedia(url))
  }

  isBilibiliMedia(url: string): boolean {
    const source = this.vault.match(url).source
    if (source === 'exact' || source === 'catalog-alias' || this.vault.wasPlayerOutput(url))
      return true
    const parsed = parseMediaUrl(url)
    if (!parsed) return isOversizedBilibiliMedia(url)
    if (parsed.kind === 'unknown') return false
    const host = parsed.host
    const bilivideo = /\.bilivideo\.(?:com|cn|net)$/.test(host)
    const akamai = host.startsWith('upos-') && host.endsWith('.akamaized.net')
    const knownPcdn =
      parsed.kind === 'pcdn' &&
      (isKnownPcdnHost(host) || parsed.url.pathname.includes('/upgcxcode/'))
    return bilivideo || akamai || knownPcdn
  }

  inspectOriginal(url: string): AppliedRouteDecision {
    return this.#inspectOriginal(url, parseMediaUrl(url))
  }

  #inspectOriginal(url: string, parsed: ReturnType<typeof parseMediaUrl>): AppliedRouteDecision {
    const match = this.vault.match(url)
    const context = match.context
    if (!parsed && this.isCatalogOnly() && this.isBilibiliMedia(url)) {
      return {
        decision: this.#block('catalog-only-non-get', null),
        url: null,
        context,
        streamKey: null,
        sourceHost: null,
      }
    }
    if (!parsed)
      return {
        decision: this.#pass('invalid-url', null, 'video'),
        url,
        context: null,
        streamKey: null,
        sourceHost: null,
      }
    if (this.isCatalogOnly() && this.isBilibiliMedia(url)) {
      return {
        decision: this.#block('catalog-only-non-get', parsed.host),
        url: null,
        context,
        streamKey: mediaIdentity(url),
        sourceHost: parsed.host,
      }
    }
    const restriction = this.#hardRestriction(parsed.host, context?.kind ?? null)
    const decision = restriction
      ? this.#block(restriction, parsed.host)
      : this.#pass('non-get-original', parsed.host, context?.kind ?? 'video')
    return {
      decision,
      url: restriction ? null : url,
      context,
      streamKey: mediaIdentity(url),
      sourceHost: parsed.host,
      attributionStatus: context ? 'weak' : match.status,
      attributionSource: match.source,
    }
  }

  startupOptions(
    url: string,
    catalogCursor = 0,
    requestBytes: number | null = null,
  ): StartupOptions | null {
    const pool = this.#startupPool(url, catalogCursor)
    if (!pool) return null
    const candidates = startupSelection(pool.candidates, pool.exploration)
    for (const candidate of candidates) this.#measurementId(candidate, 'startup')
    return { ...pool, candidates, requestBytes }
  }

  #playbackRevision = 0
  #playbackObservation = 0
  observePlaybackFacts(facts: RoutePlaybackFacts | null, revision?: number): void {
    this.#stepCircuits()
    const observation = ++this.#playbackObservation
    this.#playbackFacts = null
    if (
      revision !== undefined &&
      Number.isSafeInteger(revision) &&
      revision >= this.#playbackRevision
    )
      this.#playbackRevision = revision
    if (!facts) {
      this.#resetSupply()
      this.#slow.invalidate()
      this.#circuits.playbackActive(false)
      return
    }
    const tick = readMonotonic(() => this.clock.monotonicNow?.() ?? null),
      state = this.session.get(),
      requested = this.#requested.get('video')
    const identity = facts.representation ? this.vault.identity(facts.representation) : null
    if (
      !identity ||
      state.disabled ||
      this.settings.get().disabled ||
      !requested ||
      facts.generation !== state.generation ||
      facts.epoch !== state.epoch ||
      facts.representation !== state.representation ||
      facts.routePolicyRevision !== this.#policyRevision ||
      facts.authorityRevision !== identity.authorityRevision ||
      facts.selectionRevision === undefined ||
      facts.selectionRevision !== requested.selectionRevision ||
      facts.representation !== requested.representation ||
      !Number.isFinite(facts.playableBufferSec) ||
      facts.playableBufferSec < 0 ||
      !Number.isFinite(facts.sampledAt) ||
      tick === null ||
      !Number.isFinite(facts.sampledTick) ||
      facts.sampledTick < 0 ||
      tick < facts.sampledTick ||
      tick - facts.sampledTick > 2000 ||
      !Number.isFinite(facts.playbackRate) ||
      facts.playbackRate <= 0 ||
      !Number.isFinite(facts.bufferAheadSec) ||
      facts.bufferAheadSec < 0 ||
      !Number.isSafeInteger(facts.playbackRevision) ||
      facts.playbackRevision < this.#playbackRevision ||
      observation !== this.#playbackObservation
    ) {
      if (observation === this.#playbackObservation) this.#slow.invalidate()
      return
    }
    this.#circuits.playbackActive(true)
    this.#playbackFacts = Object.freeze({
      generation: facts.generation,
      epoch: facts.epoch,
      representation: facts.representation,
      authorityRevision: facts.authorityRevision,
      routePolicyRevision: facts.routePolicyRevision,
      selectionRevision: facts.selectionRevision,
      sampledAt: facts.sampledAt,
      playableBufferSec: facts.playableBufferSec,
      sampledTick: facts.sampledTick,
      playbackRate: facts.playbackRate,
      bufferAheadSec: facts.bufferAheadSec,
      stablePlayback: facts.stablePlayback === true,
      playbackRevision: facts.playbackRevision,
    })
    if (this.#playbackRevision !== facts.playbackRevision) this.#resetSupply()
    this.#playbackRevision = facts.playbackRevision
    this.#slow.playback(this.#playbackFacts)
  }

  completionBudget(
    representation: RepresentationId,
    requestBytes: number | null,
    timingBasis?: TimingBasis,
  ): CompletionBudget | null {
    const facts = this.#playbackFacts,
      revision = this.#policyRevision
    if (!facts || !Number.isSafeInteger(requestBytes) || (requestBytes ?? 0) <= 0) return null
    const current = (): boolean => {
      const state = this.session.get(),
        identity = this.vault.identity(representation),
        requested = this.#requested.get('video'),
        tick = readMonotonic(() => this.clock.monotonicNow?.() ?? null)
      return (
        !state.disabled &&
        !this.settings.get().disabled &&
        this.#policyRevision === revision &&
        this.#playbackFacts === facts &&
        facts.generation === state.generation &&
        facts.epoch === state.epoch &&
        facts.representation === representation &&
        state.representation === representation &&
        facts.routePolicyRevision === revision &&
        facts.authorityRevision === identity?.authorityRevision &&
        facts.selectionRevision === requested?.selectionRevision &&
        requested?.representation === representation &&
        tick !== null &&
        tick >= facts.sampledTick &&
        tick - facts.sampledTick <= 2000 &&
        facts.playbackRevision === this.#playbackRevision
      )
    }
    if (!current()) return null
    const tick = readMonotonic(() => this.clock.monotonicNow?.() ?? null)
    if (tick === null) return null
    const ageMs = tick - facts.sampledTick
    if (ageMs < 0 || ageMs > 2000) return null
    const result = Object.freeze({
      requestBytes,
      ...(timingBasis ? { timingBasis } : {}),
      playableBufferSec: Math.max(0, facts.bufferAheadSec / facts.playbackRate - ageMs / 1000),
      sampledAt: facts.sampledAt,
      ageMs,
    })
    return current() ? result : null
  }

  startupFallback(url: string, excludedHosts: ReadonlySet<string>): StartupCandidate | null {
    return (
      this.#startupPool(url, 0)?.candidates.find(
        (candidate) => !excludedHosts.has(candidate.host),
      ) ?? null
    )
  }

  #startupPool(
    url: string,
    catalogCursor = 0,
  ): (StartupOptions & { readonly exploration?: StartupCandidate | null }) | null {
    const parsed = parseMediaUrl(url),
      match = this.vault.match(url)
    const context = match.status === 'matched' || match.source === 'exact' ? match.context : null
    const source = context && this.isCatalogOnly() ? this.#catalogSource(context, url) : url
    const parsedSource = source ? parseMediaUrl(source) : null
    if (
      !parsed ||
      !source ||
      !parsedSource ||
      !parsedSource.replaceable ||
      (!this.isCatalogOnly() && parsedSource.kind !== 'normal') ||
      !context ||
      this.settings.get().fixedHost ||
      this.session.get().disabled
    )
      return null
    const demand = this.#demandFor(context.representation, context.kind)
    const owner = this.vault.startupMediaKind()
    if (context.kind === 'video' && owner === 'audio') return null
    if (context.kind === 'audio' && owner !== 'audio')
      return { candidates: [], demand, originalHost: parsedSource.host, deferredToVideo: true }
    const candidates: StartupCandidate[] = []
    for (const candidate of startupCandidates({
      clock: this.clock,
      evidence: { get: (host, kind) => this.#capacityEvidence(host, kind) },
      policy: this.#policyReader(),
      context,
      parsed,
      source,
      catalogCursor,
      limit: TRUSTED_CATALOG.length + 2,
    }))
      candidates.push(candidate)
    const now = this.clock.now()
    const ranked = candidates.map((candidate, index) => {
      const metrics = evidenceMetrics(this.#capacityEvidence(candidate.host, context.kind), now)
      return {
        candidate,
        candidateOrder: index,
        ...metrics,
        demandRatio:
          metrics.safeThroughputMbps === null
            ? null
            : metrics.safeThroughputMbps / demand.requiredMbps,
      }
    })
    const pool = startupCapacityPool(ranked)
    return {
      candidates: pool.ranked.map((row) => row.candidate),
      exploration: pool.exploration?.candidate ?? null,
      demand,
      originalHost: parsedSource.host,
    }
  }

  /** Read-only preview: selecting a result never commits a sample or route. */
  startupDemand(candidate: StartupCandidate): PlaybackDemand | null {
    const revision = this.#policyRevision
    if (!this.#startupCandidateCurrent(candidate, revision)) return null
    const demand = this.#demandFor(candidate.context.representation, candidate.context.kind)
    return this.#startupCandidateCurrent(candidate, revision) ? demand : null
  }

  #startupCandidateCurrent(candidate: StartupCandidate, revision: number): boolean {
    return (
      !this.session.get().disabled &&
      !this.settings.get().disabled &&
      candidate.context.generation === this.session.get().generation &&
      candidate.context.epoch === this.session.get().epoch &&
      this.vault.isCurrentIdentity(candidate.context) &&
      (!this.isCatalogOnly() || candidate.type === 'catalog-generated') &&
      this.#startupTargetAllowed(candidate) &&
      !this.#hardRestriction(candidate.host, candidate.context.kind) &&
      !this.vault.isInvalid(candidate.context.representation, candidate.host) &&
      this.#sameNetwork(candidate) &&
      this.#policyRevision === revision
    )
  }

  #startupTargetAllowed(candidate: StartupCandidate, source?: string): boolean {
    if (this.#incompatible(candidate.url, candidate.host)) return false
    const root = this.vault.rootUrl(candidate.context.representation)
    const resource = source ?? (candidate.type === 'native-signed' ? root : candidate.url)
    if (!resource || !this.#hostLocked(mediaIdentity(resource))) return true
    return candidate.original && candidate.url === root
  }

  startupCapacity(
    candidate: StartupCandidate,
    sample: EvidenceSample | null,
  ): EvidenceMetrics | null {
    const revision = this.#policyRevision
    const current = () => this.#startupCandidateCurrent(candidate, revision)
    if (!current()) return null
    const prior = this.#capacityEvidence(candidate.host, candidate.context.kind)
    const metrics = evidenceMetrics(
      sample
        ? addEvidenceSample(
            prior ?? emptyEvidence(candidate.host, candidate.context.kind),
            sample,
            this.clock.now(),
          )
        : prior,
      this.clock.now(),
      'probe-reader',
    )
    return current() ? metrics : null
  }

  noteStartupProbeResult(candidate: StartupCandidate, status: number | null): void {
    if (candidate.type !== 'catalog-generated' || ![403, 404, 410].includes(status ?? 0)) return
    const context = candidate.context,
      current = this.session.get()
    if (
      context.generation !== current.generation ||
      context.epoch !== current.epoch ||
      !this.vault.isCurrentIdentity(context)
    )
      return
    this.#markIncompatible(candidate.url, candidate.host)
  }

  commitStartupChoice(
    url: string,
    selected: StartupCandidate | null,
    reason: string,
  ): RouteDecision | null {
    if (this.session.get().disabled || this.settings.get().disabled) return null
    if (!selected) {
      const context = this.vault.match(url).context
      if (
        reason === 'startup-exhausted' &&
        context &&
        this.vault.isCurrentIdentity(context) &&
        !this.#hostLocked(mediaIdentity(url))
      ) {
        this.#startupExhausted.add(context.representation)
        this.#plans.delete(context.representation)
        this.#planIdentities.delete(context.representation)
      }
      return null
    }
    if (this.isCatalogOnly() && selected.type !== 'catalog-generated') return null
    const fixedHost = this.settings.get().fixedHost
    if (fixedHost && (selected.type !== 'catalog-generated' || selected.host !== fixedHost))
      return null
    const match = this.vault.match(url)
    const context = match.status === 'matched' || match.source === 'exact' ? match.context : null
    if (
      !context ||
      context !== selected.context ||
      this.#hardRestriction(selected.host, context.kind) ||
      this.vault.isInvalid(context.representation, selected.host) ||
      !this.#startupTargetAllowed(selected, url)
    )
      return null
    this.#startupExhausted.delete(context.representation)
    const source = this.isCatalogOnly() ? this.#catalogSource(context, url) : url
    if (!source) return null
    let decision: RouteDecision
    if (selected.original) {
      const candidates = this.vault.candidates(
        context.representation,
        this.#unlockedNative.get(context.representation) ?? new Set(),
      )
      const candidate = [candidates.root, ...candidates.native].find(
        (route) =>
          route?.handle &&
          route.host === selected.host &&
          this.vault.resolve(route.handle, context) === selected.url,
      )
      if (!candidate?.handle) return null
      decision = {
        action: 'pass',
        target: { type: 'selected-original', candidate: { ...candidate, type: 'root-original' } },
        id: this.#nextId(),
        reason,
        routeType: 'root-original',
        host: selected.host,
        ranking: [],
      }
    } else if (selected.type === 'catalog-generated') {
      const catalogIndex = TRUSTED_CATALOG.indexOf(
        selected.host as (typeof TRUSTED_CATALOG)[number],
      )
      if (
        catalogIndex < 0 ||
        replaceUrlHost(source, selected.host) !== selected.url ||
        parseMediaUrl(selected.url)?.kind !== 'normal'
      )
        return null
      const candidate: CatalogCandidate = {
        type: 'catalog-generated',
        host: selected.host,
        kind: context.kind,
      }
      decision = {
        action: 'rewrite',
        id: this.#nextId(),
        reason,
        routeType: 'catalog-generated',
        host: selected.host,
        candidate,
        ranking: [],
      }
    } else {
      const native = this.vault
        .candidates(
          context.representation,
          this.#unlockedNative.get(context.representation) ?? new Set(),
        )
        .native.find(
          (candidate) =>
            candidate.host === selected.host &&
            this.vault.resolve(candidate.handle, context) === selected.url,
        )
      if (!native) return null
      decision = {
        action: 'rewrite',
        id: this.#nextId(),
        reason,
        routeType: 'native-signed',
        host: selected.host,
        candidate: native,
        ranking: [],
      }
    }
    this.#savePlan(context.representation, decision)
    this.session.noteDecision(decision.id)
    this.#remember(decision.id)
    this.#emit({ type: 'route-planned', at: this.clock.now(), decision })
    return decision
  }

  async recordStartupSuccess(
    candidate: StartupCandidate,
    bytes: number,
    elapsedMs: number,
    ttfbMs: number | null,
    workCurrent: () => boolean = () => true,
    measurement?: Pick<TransportObservation, 'timingBasis' | 'speedEligible'>,
  ): Promise<void> {
    if (bytes < 64 * 1024 || elapsedMs <= 0 || measurement?.speedEligible === false) return
    if (this.isCatalogOnly() && candidate.type !== 'catalog-generated') return
    const context = candidate.context
    const valid = (): boolean =>
      this.#measurementCurrent(
        context,
        workCurrent,
        () => candidate.type === 'catalog-generated',
      ) && this.#sameNetwork(candidate)
    if (!valid()) return
    await this.evidence.record(
      candidate.host,
      context.kind,
      {
        requestId: this.#measurementId(candidate, 'startup'),
        ...(measurement?.timingBasis ? { timingBasis: measurement.timingBasis } : {}),
        at: this.clock.now(),
        source: 'challenge',
        outcome: 'success',
        throughputMbps: (bytes * 8) / elapsedMs / 1000,
        ttfbMs,
        failureKind: null,
        ...(sampleTiming(bytes, elapsedMs, ttfbMs) ?? {}),
      },
      valid,
    )
    if (
      context.kind === 'video' &&
      valid() &&
      this.#plans.get(context.representation)?.host === candidate.host
    )
      this.#lastVideoEvidence = {
        host: candidate.host,
        requestId: this.#measurementId(candidate, 'startup'),
        identity: context,
        source: 'current-probe',
      }
  }

  unlockNative(representation: RepresentationId, host: string): void {
    const hosts = this.#unlockedNative.get(representation) ?? new Set<string>()
    hosts.add(host)
    this.#unlockedNative.set(representation, hosts)
  }

  plan(
    representation: RepresentationId,
    demand: PlaybackDemand,
    boundary:
      | 'startup'
      | 'new-epoch'
      | 'representation'
      | 'verified-failure'
      | 'watchdog'
      | 'user-setting'
      | 'output-preview',
    failedHost: string | null = null,
    requestBytes: number | null = null,
    timingBasis?: TimingBasis,
  ): RouteDecision {
    const context = this.vault.identity(representation)
    if (!context) return this.#pass('missing-representation', null, demand.kind)
    const preview = boundary === 'output-preview'
    const previous = preview
      ? this.#planIdentities.get(representation) === context
        ? this.#plans.get(representation)
        : undefined
      : this.#currentPlan(representation)
    const decision = this.#choose(
      context,
      demand,
      preview ? (this.session.get().affinity ? 'representation' : 'startup') : boundary,
      failedHost,
      undefined,
      previous,
      requestBytes,
      timingBasis,
      { preview },
    )
    if (!preview) this.#savePlan(representation, decision)
    return decision
  }

  recover(
    representation: RepresentationId,
    demand: PlaybackDemand,
    boundary: 'verified-failure' | 'watchdog',
    failedHost: string | null,
    requestBytes: number | null = null,
    timingBasis?: TimingBasis,
  ): RouteDecision {
    const decision = this.plan(
      representation,
      demand,
      boundary,
      failedHost,
      requestBytes,
      timingBasis,
    )
    if (decision.action !== 'block' && decision.host && decision.host !== failedHost)
      this.#trackFallback(representation, demand.kind, decision)
    else {
      this.#fallbacks.delete(demand.kind)
      this.#emit({
        type: 'recovery',
        at: this.clock.now(),
        action: {
          action: 'none',
          id: recoveryActionId(`recovery-${++this.#recoverySerial}`),
          reason: 'no-legal-different-route',
        },
      })
    }
    return decision
  }

  recoverStartup(
    representation: RepresentationId,
    demand: PlaybackDemand,
    failedHost: string,
    preferredHosts: readonly string[],
    reason: 'cold-start-fallback' | 'startup-stall-fallback' = 'startup-stall-fallback',
  ): RouteDecision | null {
    const context = this.vault.identity(representation)
    const root =
      context && this.isCatalogOnly()
        ? this.#catalogSource(context)
        : this.vault.rootUrl(representation)
    if (!root || !failedHost || demand.kind !== 'video') return null
    const options = this.#startupPool(root)
    if (!options) return null
    const alternatives = options.candidates.filter((candidate) => candidate.host !== failedHost)
    const preferred = preferredHosts
      .map((host) => alternatives.find((candidate) => candidate.host === host))
      .find((candidate) => candidate !== undefined)
    const selected = preferred ?? alternatives[0]
    if (!selected) return null
    const decision = this.commitStartupChoice(root, selected, reason)
    if (decision && decision.host !== failedHost)
      this.#trackFallback(representation, 'video', decision)
    return decision && decision.host !== failedHost ? decision : null
  }

  apply(
    url: string,
    kindHint: MediaKind | null = null,
    demand?: PlaybackDemand,
    trustedPlayurl = false,
    requestBytes: number | null = null,
    timingBasis?: TimingBasis,
    mediaRange: ClosedByteRange | null = null,
  ): AppliedRouteDecision {
    const parsed = parseMediaUrl(url)
    const startupContext = this.vault.match(url).context
    if (parsed && startupContext && this.#startupExhausted.has(startupContext.representation)) {
      if (this.isCatalogOnly())
        return appliedRoute(
          this.#block('catalog-unavailable', parsed.host),
          null,
          startupContext,
          mediaIdentity(url),
          parsed.host,
          this.vault.match(url),
          null,
        )
      const original = this.inspectOriginal(url)
      return original.url && original.decision.action === 'pass'
        ? {
            ...original,
            decision: { ...original.decision, reason: 'startup-exhausted-site-owned' },
          }
        : original
    }
    if (!parsed && this.isCatalogOnly() && (trustedPlayurl || this.isBilibiliMedia(url))) {
      return {
        decision: this.#block('catalog-unreplaceable', null),
        url: null,
        context: null,
        streamKey: null,
        sourceHost: null,
      }
    }
    if (!parsed)
      return {
        decision: this.#pass('invalid-url', null, kindHint ?? 'video'),
        url,
        context: null,
        streamKey: null,
        sourceHost: null,
      }
    let eligible: RequestRanges = {}
    if (
      mediaRange &&
      mediaRange.length === requestBytes &&
      (timingBasis === 'xhr-terminal' || timingBasis === 'fetch-consumer') &&
      Number.isSafeInteger(requestBytes) &&
      requestBytes! > 0 &&
      Number.isSafeInteger(mediaRange.start) &&
      Number.isSafeInteger(mediaRange.end) &&
      mediaRange.start >= 0 &&
      mediaRange.end - mediaRange.start + 1 === requestBytes
    ) {
      if (this.#isTrustedMediaResource(parsed, startupContext)) eligible = { mediaRange }
      else if (
        startupContext?.kind === 'video' &&
        parsed.kind === 'normal' &&
        parsed.replaceable &&
        !this.settings.get().disabled &&
        !this.session.get().disabled &&
        this.vault.mpdEntry(startupContext, parsed.url.href)
      ) {
        const mpdRevision = this.vault.mpdRevision(startupContext)
        if (mpdRevision) eligible = { mpdRevision }
      }
    }
    if (this.isCatalogOnly() && (trustedPlayurl || this.isBilibiliMedia(url))) {
      return this.#applyCatalogOnly(
        url,
        parsed,
        kindHint,
        demand,
        requestBytes,
        timingBasis,
        eligible,
      )
    }
    const streamKey = mediaIdentity(url)
    const source = classifyRequestSource({ kind: parsed.kind })
    if (source.type === 'opaque') return this.#applyOpaque(url, parsed, kindHint, streamKey)
    if (source.type === 'unreplaceable')
      return this.#applyUnreplaceable(url, parsed, kindHint, streamKey, source.reason)
    return this.#applyNormal(
      url,
      parsed,
      kindHint,
      streamKey,
      demand,
      requestBytes,
      timingBasis,
      eligible,
    )
  }

  #isTrustedMediaResource(
    parsed: NonNullable<ReturnType<typeof parseMediaUrl>>,
    context: RouteIdentity | null,
  ): boolean {
    if (
      !context ||
      parsed.kind !== 'normal' ||
      this.settings.get().disabled ||
      this.session.get().disabled ||
      this.vault.source(context.representation) !== 'trusted-api' ||
      !this.vault.isCurrentIdentity(context)
    )
      return false
    // An alias or a single matching pathname alone does not identify the requested asset.
    return this.vault
      .sourceURLs(context.representation)
      .some(
        (source) =>
          source === parsed.url.href ||
          (parsed.replaceable &&
            isCatalogHost(parsed.host) &&
            replaceUrlHost(source, parsed.host) === parsed.url.href),
      )
  }

  #applyOpaque(
    url: string,
    parsed: NonNullable<ReturnType<typeof parseMediaUrl>>,
    kindHint: MediaKind | null,
    streamKey: string | null,
  ): AppliedRouteDecision {
    const match = this.vault.match(url),
      context = match.source === 'exact' ? match.context : null
    const restriction = this.#hardRestriction(parsed.host, context?.kind ?? kindHint)
    const decision = restriction
      ? this.#block(restriction, parsed.host)
      : this.#pass(
          'opaque-media-observation-only',
          parsed.host,
          context?.kind ?? kindHint ?? 'video',
        )
    const outputRole = context ? this.vault.outputRole(context.representation, url) : null
    return appliedRoute(
      decision,
      restriction ? null : url,
      context,
      streamKey,
      parsed.host,
      match,
      outputRole,
    )
  }

  #mediaRangeResult(
    result: AppliedRouteDecision,
    eligible: boolean,
    mpdRevision?: number,
  ): AppliedRouteDecision {
    if (
      (!eligible && !mpdRevision) ||
      !result.url ||
      !result.context ||
      result.decision.action === 'block'
    )
      return result
    const target = parseMediaUrl(result.url)
    if (!target || target.host !== result.decision.host || target.kind !== 'normal') return result
    if (
      mpdRevision &&
      result.attributionSource === 'exact' &&
      this.vault.mpdRevision(result.context) === mpdRevision &&
      (result.decision.routeType === 'catalog-generated'
        ? isCatalogHost(target.host)
        : this.vault.mpdEntry(result.context, target.url.href))
    ) {
      const temporary =
        result.decision.reason === 'seek-trial' ||
        result.decision.reason === 'mpd-backup' ||
        result.lockedEntry?.role === 'backup'
      return { ...result, mpdRange: Object.freeze({ revision: mpdRevision, temporary }) }
    }
    return eligible && this.#isTrustedMediaResource(target, result.context)
      ? { ...result, mediaRangeEligible: true }
      : result
  }

  #applyUnreplaceable(
    url: string,
    parsed: NonNullable<ReturnType<typeof parseMediaUrl>>,
    kindHint: MediaKind | null,
    streamKey: string | null,
    reason: 'live' | 'resource' | 'pcdn' | 'suspected-pcdn',
  ): AppliedRouteDecision {
    // These URLs cannot be safely rewritten, but that never grants an exception to a host restriction.
    const restriction = this.#hardRestriction(parsed.host, kindHint)
    if (restriction)
      return {
        decision: this.#block(restriction, parsed.host),
        url: null,
        context: null,
        streamKey,
        sourceHost: parsed.host,
      }
    return {
      decision: this.#pass(reason, parsed.host, kindHint ?? 'video'),
      url,
      context: null,
      streamKey,
      sourceHost: parsed.host,
    }
  }

  #reuseObservedAffinity(
    context: RouteIdentity | null,
    outputRole: { readonly role: 'primary' | 'backup' } | null,
  ): context is RouteIdentity {
    return (
      context?.kind === 'video' &&
      !this.#requestedRepresentations.has(context.representation) &&
      !!this.session.get().affinity &&
      outputRole?.role !== 'backup' &&
      !this.settings.get().fixedHost
    )
  }

  #applyNormal(
    url: string,
    parsed: NonNullable<ReturnType<typeof parseMediaUrl>>,
    kindHint: MediaKind | null,
    streamKey: string | null,
    demand?: PlaybackDemand,
    requestBytes: number | null = null,
    timingBasis?: TimingBasis,
    ranges: RequestRanges = {},
  ): AppliedRouteDecision {
    const match = this.vault.match(url)
    const context = match.status === 'matched' ? match.context : null
    const kind = context?.kind ?? kindHint ?? null
    if (streamKey && this.#hostLocked(streamKey))
      return this.#applyHostLocked(url, parsed, context, streamKey, kind, ranges)
    const playbackDemand =
      demand ?? this.#demandFor(context?.representation ?? null, kind ?? 'video')
    let decision = context
      ? this.#currentPlan(context.representation)
      : streamKey
        ? this.#streamPlans.get(streamKey)
        : null
    const outputRole = context ? this.vault.outputRole(context.representation, url) : null
    // Playurl preplans every quality before any route has proved successful.
    // On first use, prefer the now-observed video affinity, not that cold plan.
    // Explicit player backups and already-requested group recovery stay local.
    if (this.#reuseObservedAffinity(context, outputRole)) {
      decision = this.#choose(context, playbackDemand, 'representation', null)
    }
    if (
      context &&
      outputRole?.role === 'backup' &&
      (!decision || outputRole.decisionId === decision.id) &&
      decision?.host !== parsed.host &&
      !this.settings.get().fixedHost &&
      !this.#hardRestriction(parsed.host, kind)
    ) {
      const catalogIndex = TRUSTED_CATALOG.indexOf(parsed.host as (typeof TRUSTED_CATALOG)[number])
      const native = this.vault
        .candidates(
          context.representation,
          this.#unlockedNative.get(context.representation) ?? new Set(),
        )
        .native.find(
          (candidate) =>
            candidate.host === parsed.host &&
            this.vault.resolve(candidate.handle, context) === parsed.url.href,
        )
      const candidate =
        catalogIndex >= 0
          ? {
              type: 'catalog-generated' as const,
              host: parsed.host,
              kind: context.kind,
            }
          : native
      if (candidate) {
        decision = this.#planPlayerFallback(candidate)
      }
    }
    if (
      context &&
      decision &&
      decision.action !== 'block' &&
      this.#decisionAllowed(decision, context, kind)
    ) {
      decision = this.#choose(
        context,
        playbackDemand,
        'request',
        null,
        url,
        decision,
        requestBytes,
        timingBasis,
        ranges,
      )
    }
    if (
      !decision ||
      decision.action === 'block' ||
      !this.#decisionAllowed(decision, context, kind)
    ) {
      if (context)
        decision = this.#choose(
          context,
          playbackDemand,
          'request',
          null,
          url,
          undefined,
          requestBytes,
          timingBasis,
          ranges,
        )
      else if (!this.settings.get().fixedHost && !this.#hardRestriction(parsed.host, kind)) {
        decision = this.#pass('unattributed-original-no-preflight', parsed.host, kind ?? 'video')
      } else decision = this.#catalogOnly(playbackDemand, parsed.host, kind)
    }
    let applied = this.#materialize(url, decision, context)
    if (
      decision.action === 'rewrite' &&
      decision.candidate.type === 'catalog-generated' &&
      applied === null
    ) {
      const restriction = this.#hardRestriction(parsed.host, kind)
      decision = restriction
        ? this.#block(restriction, parsed.host)
        : this.#pass('catalog-host-not-replaceable', parsed.host, kind ?? 'video')
      applied = restriction ? null : url
    }
    const finalHost = applied === url ? parsed.host : applied ? parseMediaUrl(applied)?.host : null
    const finalRestriction = finalHost ? this.#hardRestriction(finalHost, kind) : null
    if (finalHost && finalRestriction) {
      decision = this.#block(finalRestriction, finalHost)
      applied = null
    }
    this.#saveAppliedPlan(decision, context, streamKey)
    const sourceHost = context
      ? (parseMediaUrl(this.vault.rootUrl(context.representation) ?? url)?.host ?? parsed.host)
      : parsed.host
    if (applied && context) this.vault.registerAlias(context.representation, applied)
    const result = appliedRoute(
      decision,
      applied,
      context,
      streamKey,
      sourceHost,
      match,
      outputRole,
    )
    return this.#mediaRangeResult(result, !!ranges.mediaRange, ranges.mpdRevision)
  }

  #lockedCurrent(request: RequestContext): boolean {
    const { representation, lockedEntry, targetHost, kind } = request
    const identity = representation && this.vault.identity(representation)
    const state = this.session.get()
    if (
      !identity ||
      !lockedEntry ||
      !kind ||
      identity.kind !== kind ||
      request.generation !== state.generation ||
      request.epoch !== state.epoch ||
      request.attributionSource !== 'exact' ||
      request.attributionStatus !== 'matched' ||
      !this.#sameNetwork(request) ||
      request.authorityRevision !== identity.authorityRevision ||
      request.routePolicyRevision !== this.#policyRevision ||
      this.settings.get().disabled ||
      this.session.get().disabled ||
      this.#hardRestriction(targetHost, kind) ||
      this.vault.isInvalid(identity.representation, targetHost)
    )
      return false
    const url = this.vault.resolve(lockedEntry.handle, identity)
    const entry = url && this.vault.exactEntry(identity, url)
    if (
      !url ||
      !entry ||
      entry.role !== lockedEntry.role ||
      entry.handle !== lockedEntry.handle ||
      parseMediaUrl(url)?.host !== targetHost ||
      this.#incompatible(url, targetHost) ||
      !this.#hostLocked(mediaIdentity(url))
    )
      return false
    return (
      request.routeRevision === (this.#planRevisions.get(identity.representation) ?? 0) &&
      (kind !== 'video' || this.#ownership.selection?.revision === request.selectionRevision) &&
      (entry.role === 'backup' ||
        this.#plans.get(identity.representation)?.id === request.decisionId)
    )
  }

  #applyHostLocked(
    url: string,
    parsed: NonNullable<ReturnType<typeof parseMediaUrl>>,
    context: RouteIdentity | null,
    streamKey: string,
    kind: MediaKind | null,
    ranges: RequestRanges,
  ): AppliedRouteDecision {
    const original = context ? (this.vault.rootUrl(context.representation) ?? url) : url
    const originalHost = parseMediaUrl(original)?.host ?? parsed.host
    const hard =
      this.#hardRestriction(originalHost, kind) ??
      (this.#incompatible(original, originalHost) ||
      (context && this.vault.isInvalid(context.representation, originalHost))
        ? 'host-lock'
        : null)
    // The lock forbids another generated target. An exact website request can
    // still deliver its own selected original or independently listed backup.
    if (
      context &&
      !this.#incompatible(url, parsed.host) &&
      !this.vault.isInvalid(context.representation, parsed.host) &&
      !this.#hardRestriction(parsed.host, kind)
    ) {
      const entry = this.vault.exactEntry(context, parsed.url.href)
      const current = this.#currentPlan(context.representation)
      const plan =
        entry?.role === 'primary' && !hard && (!current || current.action === 'block')
          ? this.plan(
              context.representation,
              this.#demandFor(context.representation, context.kind),
              'representation',
            )
          : current
      const primary =
        entry?.role === 'primary' &&
        plan?.action === 'pass' &&
        plan.target.type === 'selected-original' &&
        plan.target.candidate.handle === entry.handle &&
        plan.host === parsed.host &&
        this.#decisionAllowed(plan, context, kind)
      if (entry && (primary || (entry.role === 'backup' && parsed.host !== originalHost))) {
        const decision = primary ? plan : this.#pass('locked-backup', parsed.host, context.kind)
        this.#remember(decision.id)
        return this.#mediaRangeResult(
          {
            decision,
            url,
            context,
            streamKey,
            sourceHost: parsed.host,
            lockedEntry: entry,
            attributionStatus: 'matched',
            attributionSource: 'exact',
          },
          !!ranges.mediaRange,
          ranges.mpdRevision,
        )
      }
    }
    const decision = hard
      ? this.#block(hard, originalHost)
      : this.#pass('host-locked', originalHost, kind ?? 'video')
    this.#remember(decision.id)
    return { decision, url: hard ? null : original, context, streamKey, sourceHost: originalHost }
  }

  #applyCatalogOnly(
    url: string,
    parsed: NonNullable<ReturnType<typeof parseMediaUrl>>,
    kindHint: MediaKind | null,
    demand?: PlaybackDemand,
    requestBytes: number | null = null,
    timingBasis?: TimingBasis,
    ranges: RequestRanges = {},
  ): AppliedRouteDecision {
    const match = this.vault.match(url),
      context = match.status === 'matched' ? match.context : null
    const root = context ? this.#catalogSource(context, url) : null
    const sourceHost = parseMediaUrl(root ?? url)?.host ?? parsed.host
    const streamKey = mediaIdentity(url)
    const outputRole = context ? this.vault.outputRole(context.representation, url) : null
    const blocked = (
      reason: 'catalog-unreplaceable' | 'catalog-unavailable',
    ): AppliedRouteDecision =>
      appliedRoute(
        this.#block(reason, parsed.host),
        null,
        context,
        streamKey,
        sourceHost,
        match,
        outputRole,
      )
    const exactPcdn = parsed.kind === 'pcdn' && match.source === 'exact' && !!context
    if (
      !catalogRequestEligible({
        kind: parsed.kind,
        replaceable: parsed.replaceable,
        exactPcdn,
        hasContext: !!context,
        hasSource: !!root,
      })
    ) {
      return blocked('catalog-unreplaceable')
    }
    const kind = context?.kind ?? kindHint
    const playbackDemand =
      demand ?? this.#demandFor(context?.representation ?? null, kind ?? 'video')
    let decision = context
      ? this.#currentPlan(context.representation)
      : streamKey
        ? this.#streamPlans.get(streamKey)
        : null
    if (this.#reuseObservedAffinity(context, outputRole)) {
      decision = this.#choose(context, playbackDemand, 'representation', null, url)
    }
    if (
      context &&
      outputRole?.role === 'backup' &&
      (!decision || outputRole.decisionId === decision.id) &&
      outputRole.catalogGenerated &&
      isCatalogHost(parsed.host) &&
      !this.settings.get().fixedHost &&
      !this.#hardRestriction(parsed.host, kind) &&
      !this.#incompatible(url, parsed.host)
    ) {
      const candidate = {
        type: 'catalog-generated' as const,
        host: parsed.host,
        kind: context.kind,
      }
      decision = this.#planPlayerFallback(candidate)
    }
    const allowed = (candidate: RouteDecision | null | undefined): boolean =>
      !!candidate &&
      candidate.action === 'rewrite' &&
      candidate.candidate.type === 'catalog-generated' &&
      isCatalogHost(candidate.host) &&
      !this.#hardRestriction(candidate.host, kind) &&
      !this.#incompatible(url, candidate.host) &&
      (!context || !this.vault.isInvalid(context.representation, candidate.host))
    if (context && allowed(decision))
      decision = this.#choose(
        context,
        playbackDemand,
        'request',
        null,
        url,
        decision!,
        requestBytes,
        timingBasis,
        ranges,
      )
    if (!allowed(decision)) {
      decision = context
        ? this.#choose(
            context,
            playbackDemand,
            'request',
            null,
            url,
            undefined,
            requestBytes,
            timingBasis,
            ranges,
          )
        : this.#catalogOnly(playbackDemand, parsed.host, kind, url)
    }
    if (!decision || decision.action !== 'rewrite' || !allowed(decision)) {
      if (context) this.#checkIsolation(context)
      return blocked('catalog-unavailable')
    }
    const target = replaceUrlHost(url, decision.host)
    const parsedTarget = target ? parseMediaUrl(target) : null
    if (
      !target ||
      parsedTarget?.kind !== 'normal' ||
      parsedTarget?.host !== decision.host ||
      this.#hardRestriction(decision.host, kind) ||
      this.#incompatible(url, decision.host)
    )
      return blocked('catalog-unavailable')
    this.#saveAppliedPlan(decision, context, streamKey)
    if (context) this.vault.registerAlias(context.representation, target)
    const result = appliedRoute(decision, target, context, streamKey, sourceHost, match, outputRole)
    return this.#mediaRangeResult(result, !!ranges.mediaRange, ranges.mpdRevision)
  }

  previewCatalogOutput(urls: readonly string[], kind: MediaKind) {
    const fixed = this.settings.get().fixedHost
    const hosts = fixed && isCatalogHost(fixed) ? [fixed] : TRUSTED_CATALOG
    for (const source of urls) {
      const parsed = parseMediaUrl(source)
      if (
        !parsed?.replaceable ||
        parsed.url.protocol !== 'https:' ||
        parsed.url.username ||
        parsed.url.password ||
        parsed.url.port
      )
        continue
      const outputs = hosts.flatMap((host) => {
        if (this.#hardRestriction(host, kind) || this.#incompatible(source, host)) return []
        const output = replaceUrlHost(source, host)
        return output && parseMediaUrl(output)?.kind === 'normal' ? [output] : []
      })
      const [primary, ...backups] = outputs.slice(0, 6)
      if (primary) return { primary, backups }
    }
    return null
  }

  opaqueOutput(
    representation: RepresentationId,
    original: string,
    originals: readonly string[],
    source: 'trusted-api' | 'page-hint',
  ): { primary: string; backups: readonly string[] } {
    const context = this.vault.identity(representation)
    if (!context) return { primary: '', backups: [] }
    if (this.isCatalogOnly()) return { primary: '', backups: [] }
    const { primary, backups } = opaquePlayerOutput(
      this.#policyReader(),
      representation,
      context,
      originals,
    )
    if (primary) {
      const host = parseMediaUrl(primary)!.host
      const decision = this.#pass(
        primary === original ? 'opaque-original' : 'opaque-original-backup',
        host,
        context.kind,
      )
      this.#remember(decision.id)
      this.#emit({ type: 'route-planned', at: this.clock.now(), decision })
      this.vault.registerOutput(representation, original, primary, backups, decision.id, source)
    }
    return { primary, backups }
  }

  playerOutput(
    representation: RepresentationId,
    original: string,
    decision: RouteDecision,
    originals: readonly string[],
    source: 'trusted-api' | 'page-hint' = 'trusted-api',
    recordOutput = true,
  ): { primary: string; backups: readonly string[] } {
    const context = this.vault.identity(representation)
    if (!context) return { primary: '', backups: [] }
    const policy = this.#policyReader()
    const allowed = (url: string): boolean => outputAllowed(policy, representation, context, url)
    if (this.isCatalogOnly()) {
      const sourceUrl = this.#catalogSource(context, original)
      const output = catalogPlayerOutput(sourceUrl, decision, allowed, (url, host) =>
        this.#incompatible(url, host),
      )
      if (!output || !sourceUrl) return { primary: '', backups: [] }
      const { primary, backups } = output
      this.vault.registerAlias(representation, primary)
      for (const backup of backups) this.vault.registerAlias(representation, backup)
      if (recordOutput)
        this.vault.registerOutput(
          representation,
          sourceUrl,
          primary,
          backups,
          decision.id,
          source,
          true,
        )
      return { primary, backups: Object.freeze(backups) }
    }
    const output = normalPlayerOutput(
      representation,
      original,
      decision,
      originals,
      policy,
      allowed,
      () => this.#materialize(original, decision, context),
    )
    if (!output) return { primary: '', backups: [] }
    const { primary, backups } = output
    this.vault.registerAlias(representation, primary)
    for (const url of backups) this.vault.registerAlias(representation, url)
    if (recordOutput)
      this.vault.registerOutput(representation, original, primary, backups, decision.id, source)
    // Alias and output indexes are bounded. Prune a cap-skipped Native backup
    // before the page can retain it across a later switch to Catalog-only mode.
    return this.isBilibiliMedia(primary)
      ? { primary, backups: backups.filter((url) => this.isBilibiliMedia(url)) }
      : { primary: '', backups: [] }
  }

  proposeChallenge(
    representation: RepresentationId,
    preferNative: boolean,
    excludedHosts: ReadonlySet<string> = new Set(),
    catalogCursor = 0,
    priority?: ChallengePriority,
  ): ChallengeProposal | null {
    const revision = this.#policyRevision
    const context = this.vault.identity(representation)
    const root =
      context && this.isCatalogOnly()
        ? this.#catalogSource(context)
        : this.vault.rootUrl(representation)
    const rootKey = root ? mediaIdentity(root) : null
    if (
      !context ||
      !root ||
      this.session.get().disabled ||
      this.settings.get().disabled ||
      this.settings.get().fixedHost ||
      this.#hostLocked(rootKey)
    )
      return null
    const native =
      this.isCatalogOnly() || priority?.allowNative === false
        ? []
        : this.vault
            .candidates(representation, this.#unlockedNative.get(representation) ?? new Set())
            .native.filter((candidate) => candidate.activelyExplorable)
    const candidates = challengerCandidates(context.kind, native, preferNative, catalogCursor)
    const now = this.clock.now(),
      currentHost = this.session.get().affinity?.host
    const avoided = this.#mediaRanges[context.kind].avoided(context, this.#circuitTick())
    const legal = candidates.filter((candidate) => {
      if (
        candidate.host === currentHost ||
        excludedHosts.has(candidate.host) ||
        avoided?.has(candidate.host)
      )
        return false
      if (this.#hardRestriction(candidate.host, candidate.kind)) return false
      if (this.vault.isInvalid(context.representation, candidate.host)) return false
      if (candidate.type === 'catalog-generated' && this.#incompatible(root, candidate.host))
        return false
      return true
    })
    const prioritized = priority
      ? legal.find((candidate) => {
          const row = this.evidence.get(candidate.host, candidate.kind),
            control = this.evidence.control(candidate.host, candidate.kind)
          return (
            !!row &&
            row.circuitUntil > 0 &&
            row.circuitUntil <= now &&
            control.synchronized &&
            control.until === row.circuitUntil &&
            !!control.stamp &&
            !priority.claims.some(
              (claim) =>
                claim.host === candidate.host &&
                claim.kind === candidate.kind &&
                sameCircuitStamp(claim.stamp, control.stamp),
            )
          )
        })
      : null
    const selected =
      prioritized ??
      legal.find((candidate) => {
        const attemptKey = `${context.representation}:${candidate.host}`
        if (now - (this.#challengeAttempts.get(attemptKey) ?? 0) < 6 * 60 * 60_000) return false
        const evidence = this.evidence.get(candidate.host, candidate.kind)
        return !evidence || !evidence.updatedAt || now - evidence.updatedAt >= 6 * 60 * 60 * 1000
      })
    if (!selected) return null
    // Claims take precedence. A previous probe in this round cannot be probed
    // again, but its newly saved capacity can already satisfy the standby need.
    if (!prioritized && context.kind === 'video') {
      const plan =
        this.#planIdentities.get(representation) === context
          ? this.#plans.get(representation)
          : null
      const primary = plan && plan.action !== 'block' ? plan.host : currentHost
      if (
        primary &&
        this.#healthRanking(context).some(
          (row) =>
            row.eligible &&
            row.candidate.host !== primary &&
            row.candidate.host !== currentHost &&
            !avoided?.has(row.candidate.host) &&
            adequateCapacity(row),
        )
      )
        return null
    }
    const url =
      selected.type === 'catalog-generated'
        ? replaceUrlHost(root, selected.host)
        : this.vault.resolve(selected.handle, context)
    if (!url || (selected.type === 'catalog-generated' && parseMediaUrl(url)?.kind !== 'normal'))
      return null
    const proposal: ChallengeProposal = Object.freeze({
      context,
      candidate: selected,
      url,
      streamKey: rootKey,
      priorityStamp: prioritized ? this.evidence.control(selected.host, selected.kind).stamp : null,
    })
    const proof = { revision, root, allowNative: priority?.allowNative !== false }
    if (!this.#challengeCurrent(proposal, proof)) return null
    if (prioritized && !proposal.priorityStamp) return null
    this.#challengeProposals.set(proposal, proof)
    return proposal
  }

  #challengeCurrent(
    proposal: ChallengeProposal,
    proof: { readonly revision: number; readonly root: string; readonly allowNative: boolean },
  ): boolean {
    const { context, candidate } = proposal,
      state = this.session.get(),
      settings = this.settings.get(),
      root = this.isCatalogOnly()
        ? this.#catalogSource(context)
        : this.vault.rootUrl(context.representation)
    if (
      state.disabled ||
      settings.disabled ||
      settings.fixedHost ||
      context.generation !== state.generation ||
      context.epoch !== state.epoch ||
      !this.vault.isCurrentIdentity(context) ||
      proof.revision !== this.#policyRevision ||
      !root ||
      root !== proof.root ||
      mediaIdentity(root) !== proposal.streamKey ||
      this.#hostLocked(proposal.streamKey) ||
      candidate.kind !== context.kind ||
      candidate.host === state.affinity?.host ||
      this.#mediaRanges[context.kind].avoided(context, this.#circuitTick())?.has(candidate.host) ||
      this.#hardRestriction(candidate.host, candidate.kind) ||
      this.vault.isInvalid(context.representation, candidate.host)
    )
      return false
    const legal =
      candidate.type === 'catalog-generated'
        ? !this.#incompatible(root, candidate.host) &&
          replaceUrlHost(root, candidate.host) === proposal.url &&
          parseMediaUrl(proposal.url)?.kind === 'normal'
        : proof.allowNative &&
          !this.isCatalogOnly() &&
          this.vault
            .candidates(
              context.representation,
              this.#unlockedNative.get(context.representation) ?? new Set(),
            )
            .native.some(
              (route) =>
                route.handle === candidate.handle &&
                route.host === candidate.host &&
                route.activelyExplorable,
            ) &&
          this.vault.resolve(candidate.handle, context) === proposal.url
    const priorityCurrent = this.#challengePriorityCurrent(proposal)
    const latest = this.session.get(),
      latestSettings = this.settings.get()
    return (
      legal &&
      priorityCurrent &&
      !latest.disabled &&
      !latestSettings.disabled &&
      !latestSettings.fixedHost &&
      latest.generation === context.generation &&
      latest.epoch === context.epoch &&
      candidate.host !== latest.affinity?.host &&
      proof.revision === this.#policyRevision &&
      this.vault.isCurrentIdentity(context)
    )
  }

  #challengePriorityCurrent(proposal: ChallengeProposal): boolean {
    if (!proposal.priorityStamp) return true
    const control = this.evidence.control(proposal.candidate.host, proposal.candidate.kind)
    return (
      control.synchronized &&
      control.until > 0 &&
      control.until <= this.clock.now() &&
      sameCircuitStamp(control.stamp, proposal.priorityStamp)
    )
  }

  commitChallenge(proposal: ChallengeProposal, priorityClaimed = false): CommittedChallenge | null {
    const proof = this.#challengeProposals.get(proposal)
    if (!proof || !this.#challengeCurrent(proposal, proof)) return null
    const { context, candidate } = proposal,
      now = this.clock.now()
    if (proposal.priorityStamp) {
      if (!priorityClaimed || !this.#challengePriorityCurrent(proposal)) return null
    } else {
      const row = this.evidence.get(candidate.host, candidate.kind)
      if (
        now - (this.#challengeAttempts.get(`${context.representation}:${candidate.host}`) ?? 0) <
          6 * 60 * 60_000 ||
        (row?.updatedAt && now - row.updatedAt < 6 * 60 * 60_000)
      )
        return null
    }
    if (!this.#challengeCurrent(proposal, proof)) return null
    this.#challengeProposals.delete(proposal)
    const decision: RouteDecision = {
      action: 'rewrite',
      id: this.#nextId(),
      reason: 'safe-challenger',
      routeType: candidate.type,
      host: candidate.host,
      candidate,
      ranking: Object.freeze([]),
    }
    const attemptKey = `${context.representation}:${candidate.host}`
    this.#challengeAttempts.set(attemptKey, now)
    this.#remember(decision.id)
    this.#emit({ type: 'route-planned', at: now, decision })
    const applied: CommittedChallenge = Object.freeze({
      decision,
      url: proposal.url,
      context,
      streamKey: proposal.streamKey,
      sourceHost: parseMediaUrl(proof.root)?.host ?? null,
      isCurrent: () => this.#challengeCurrent(proposal, proof) && this.#sameNetwork(applied),
      releaseUnsent: () => {
        // Priority revalidation remains spent for its circuit revision.
        if (
          !proposal.priorityStamp &&
          this.#challengeAttempts.get(attemptKey) === now &&
          applied.isCurrent()
        )
          this.#challengeAttempts.delete(attemptKey)
      },
    })
    this.#measurementId(applied, 'challenge')
    return applied.isCurrent() ? applied : null
  }

  async recordChallenge(
    applied: AppliedRouteDecision,
    bytes: number,
    elapsedMs: number,
    ttfbMs: number | null,
    outcome: 'success' | 'failure',
    failureKind: FailureKind | null,
    workCurrent: () => boolean = () => true,
    measurement?: Pick<TransportObservation, 'timingBasis' | 'speedEligible'> & {
      readonly startedTick?: number | null
    },
  ): Promise<boolean> {
    const context = applied.context
    if (!context || applied.decision.action !== 'rewrite') return false
    if (this.isCatalogOnly() && applied.decision.routeType !== 'catalog-generated') return false
    const valid = (): boolean =>
      this.#measurementCurrent(
        context,
        workCurrent,
        () => applied.decision.routeType === 'catalog-generated',
      ) && this.#sameNetwork(applied)
    if (!valid()) return false
    if (failureKind === 'native-invalid' && applied.decision.routeType === 'native-signed') {
      this.vault.invalidate(context.representation, applied.decision.host)
      return false
    }
    // Active measurement cannot establish a playback circuit. A failed candidate
    // is skipped by the bounded attempt ledger; only player Transport can punish a host.
    if (outcome === 'failure') return false
    const saved = await this.evidence.commit(
      applied.decision.host,
      context.kind,
      {
        requestId: this.#measurementId(applied, 'challenge'),
        ...(measurement?.timingBasis ? { timingBasis: measurement.timingBasis } : {}),
        at: this.clock.now(),
        source: 'challenge',
        outcome,
        throughputMbps:
          measurement?.speedEligible !== false && bytes >= 64 * 1024 && elapsedMs > 0
            ? (bytes * 8) / elapsedMs / 1000
            : null,
        ttfbMs,
        failureKind,
        ...(sampleTiming(bytes, elapsedMs, ttfbMs) ?? {}),
      },
      applied,
      valid,
    )
    if (saved.status === 'unconfirmed') throw saved.error ?? Error('Evidence write unconfirmed')
    if (saved.status !== 'committed' || !this.#sameNetwork(applied)) return false
    const started = measurement?.startedTick
    if (
      context.kind === 'video' &&
      started != null &&
      measurement?.timingBasis === 'probe-reader' &&
      measurement.speedEligible === true &&
      bytes >= 64 * 1024 &&
      Number.isSafeInteger(bytes) &&
      elapsedMs > 0 &&
      Number.isFinite(elapsedMs)
    ) {
      const now = this.#circuitTick()
      if (
        now !== null &&
        this.#acceptedVideo?.representation === context.representation &&
        this.#acceptedVideo.authorityRevision === context.authorityRevision &&
        !this.networkProtected('video') &&
        valid()
      )
        this.#slow.revalidate(applied.decision.host, started, now)
    }
    if (
      context.kind === 'video' &&
      valid() &&
      applied.decision.host &&
      this.#plans.get(context.representation)?.host === applied.decision.host
    )
      this.#lastVideoEvidence = {
        host: applied.decision.host!,
        requestId: this.#measurementId(applied, 'challenge'),
        identity: context,
        source: 'current-probe',
      }
    return true
  }

  #measurementCurrent(
    context: RouteIdentity,
    workCurrent: () => boolean,
    isCatalogSource: () => boolean,
  ): boolean {
    return (
      workCurrent() &&
      context.generation === this.session.get().generation &&
      context.epoch === this.session.get().epoch &&
      !this.session.get().disabled &&
      this.vault.isCurrentIdentity(context) &&
      (!this.isCatalogOnly() || isCatalogSource())
    )
  }

  #capacityEvidence(host: string, kind: MediaKind) {
    const row = this.evidence.get(host, kind),
      since = this.#connection.capacityCutoff(kind)
    if (!row || since === undefined) return row
    return { ...row, samples: row.samples.filter((sample) => sample.at > since) }
  }

  noteConnectivity(online: boolean): void {
    if (!online) this.#seek = null
    this.#connection.noteConnectivity(online)
    if (!online) for (const kind of ['video', 'audio'] as const) this.networkStalled(kind)
  }
  networkProtected(kind: MediaKind): boolean {
    const outage = this.#connection.current(kind)
    return !!outage && this.vault.isCurrentIdentity(outage.identity)
  }
  networkRestored(kind: MediaKind): boolean {
    const identity = this.#connection.restored(kind)
    return (
      !!identity &&
      this.vault.isCurrentIdentity(identity) &&
      this.#requested.get(kind)?.representation === identity.representation
    )
  }
  networkStalled(kind: MediaKind): void {
    const pending = this.#connection.waiting(kind, this.#circuitTick())
    if (pending) this.#protect(pending.identity)
  }
  retryConnection(): void {
    const tick = this.#circuitTick()
    if (tick !== null) this.#connection.retry(tick)
  }
  startupDisconnected(context: RouteIdentity): void {
    if (this.#startupExhausted.has(context.representation)) this.#protect(context)
  }
  #protect(identity: RouteIdentity): void {
    const tick = this.#circuitTick()
    if (
      tick === null ||
      this.session.get().disabled ||
      this.settings.get().disabled ||
      !this.vault.isCurrentIdentity(identity)
    )
      return
    this.#connection.protect(identity, tick, this.#ownership.dispatchSequence, this.clock.now())
    if (identity.kind === 'video') {
      const pending = this.#requested.get('video')
      const move = pending?.decisionId && this.#moves.get(pending.decisionId)
      if (pending && move) {
        delete move.outer
        this.dispatchRejected(pending)
      }
      this.#retryPermits.clear()
      this.#retryEvidence.reset()
      this.#pendingXhrTimeouts.clear()
      this.#resetCapacity()
    }
  }

  // Probe-only admission. Normal player requests always go through the full restrictions.
  #probeChoices(context: RouteIdentity) {
    const kind = context.kind,
      rep = context.representation
    const source = this.isCatalogOnly() ? this.#catalogSource(context) : this.vault.rootUrl(rep)
    const parsed = source && parseMediaUrl(source)
    if (
      !source ||
      !parsed ||
      !parsed.replaceable ||
      this.vault.source(rep) !== 'trusted-api' ||
      this.#hostLocked(mediaIdentity(source)) ||
      !this.vault.isCurrentIdentity(context)
    )
      return []
    const policy = this.#policyReader()
    const pool = [
      ...startupCandidates({
        clock: this.clock,
        evidence: this.evidence,
        context,
        parsed,
        source,
        catalogCursor: 0,
        limit: TRUSTED_CATALOG.length + 2,
        policy: {
          ...policy,
          hardRestriction: (host, k) => {
            const reason = policy.hardRestriction(host, k)
            return reason === 'circuit-open' ? null : reason
          },
        },
      }),
    ]
    const native = this.vault.candidates(rep, policy.unlockedNative(rep)).native
    const permitted = pool
      .filter((c) => directProbeUrl(c.url, c.host))
      .filter(
        (c) =>
          c.type !== 'native-signed' ||
          native.some(
            (n) =>
              n.activelyExplorable &&
              n.host === c.host &&
              this.vault.resolve(n.handle, context) === c.url,
          ),
      )
    const open = permitted.filter((c) => !this.#hardRestriction(c.host, kind))
    if (open.length) return open
    // No legal ordinary route may be bypassed, even if it isn't actively explorable.
    const normal = this.#choose(
      context,
      this.#demandFor(rep, kind),
      'request',
      null,
      source,
      undefined,
      null,
      undefined,
      { preview: true },
    )
    if (normal.action !== 'block') return []
    const now = this.clock.now(),
      peers = this.evidence.list(kind)
    return permitted.filter((c) => {
      const row = this.evidence.get(c.host, kind),
        control = this.evidence.control(c.host, kind)
      return (
        row &&
        control.synchronized &&
        control.stamp &&
        this.#hardRestriction(c.host, kind) === 'circuit-open' &&
        lastNetworkFailure(row, now) !== null &&
        (correlatedFailure(row, peers, now) || this.#connection.current(kind)?.offline)
      )
    })
  }

  #checkIsolation(context: RouteIdentity): void {
    if (this.networkProtected(context.kind)) return
    if (
      !this.evidence
        .list(context.kind)
        .some((row) => lastNetworkFailure(row, this.clock.now()) !== null)
    )
      return
    const choices = this.#probeChoices(context)
    if (
      choices.length &&
      choices.every((c) => this.#hardRestriction(c.host, context.kind) === 'circuit-open')
    )
      this.#protect(context)
  }
  networkProbe(): NetworkProbe | null {
    const tick = this.#circuitTick()
    for (const [kind, outage] of this.#connection.outages()) {
      if (this.#connection.delay(outage, tick) !== 0) continue
      const context = outage.identity,
        revision = this.#policyRevision
      const choices = this.#probeChoices(context)
      const selected = choices[outage.attempts % choices.length]
      if (!selected) continue
      const { host, url } = selected,
        isolated = this.#hardRestriction(host, kind) === 'circuit-open'
      const stamp = isolated ? this.evidence.control(host, kind).stamp : null
      if (isolated && !stamp) continue
      const current = () =>
        this.#connection.current(kind) === outage &&
        outage.identity === context &&
        !this.session.get().disabled &&
        !this.settings.get().disabled &&
        this.vault.isCurrentIdentity(context) &&
        revision === this.#policyRevision
      const eligible = () =>
        current() &&
        this.#probeChoices(context).some(
          (c) => c.host === host && c.url === url && c.type === selected.type,
        ) &&
        current()
      if (!eligible()) continue
      const attempt = ++outage.attempts
      outage.expedited = false
      let used = false
      const isCurrent = () =>
        outage.attempts === attempt &&
        eligible() &&
        (stamp
          ? sameCircuitStamp(stamp, this.evidence.control(host, kind).stamp)
          : !this.#hardRestriction(host, kind)) &&
        current()
      return Object.freeze({
        host,
        url,
        isCurrent,
        accept: async (valid: () => boolean) => {
          if (used) return false
          used = true
          if (!valid() || !isCurrent()) return false
          if (stamp) {
            const result = await this.evidence.tryReconnect?.(
              host,
              kind,
              stamp,
              () => valid() && isCurrent(),
            )
            if (result?.status !== 'committed') return false
          }
          if (
            !valid() ||
            outage.attempts !== attempt ||
            !eligible() ||
            this.#hardRestriction(host, kind) ||
            !current()
          )
            return false
          const source = this.isCatalogOnly()
            ? this.#catalogSource(context)
            : this.vault.rootUrl(context.representation)
          if (!source || !current()) return false
          const decision = this.commitStartupChoice(source, selected, 'connection-restored')
          if (
            !decision ||
            !current() ||
            !this.#decisionAllowed(decision, context, kind) ||
            this.#plans.get(context.representation) !== decision
          )
            return false
          this.#connection.restore(context, this.#ownership.dispatchSequence)
          return true
        },
      })
    }
    return null
  }

  async observe(observation: TransportObservation): Promise<void> {
    const receipt = this.#ownership.beginObservation(observation)
    if (!receipt) return
    const seek = this.#seek?.trial?.request === receipt ? this.#seek : null
    this.#stepCircuits()
    const terminalTick = this.#circuitTick()
    let credit: { host: string; kind: MediaKind; valid: () => boolean } | null = null
    let releaseFailure: (() => void) | null = null
    let confirmed = true
    try {
      const valid = (): boolean =>
        this.#sameNetwork(receipt) &&
        observation.generation === this.session.get().generation &&
        observation.epoch === this.session.get().epoch &&
        !this.session.get().disabled &&
        (observation.request?.authorityRevision == null ||
          !observation.representation ||
          this.vault.identity(observation.representation)?.authorityRevision ===
            observation.request.authorityRevision) &&
        this.#sameNetwork(receipt)
      if (observation.request?.lockedEntry) {
        const owner = this.#ownership.owner(observation.request)
        if (
          !owner?.lockedEntry ||
          !this.#acceptedLocked.has(owner) ||
          !valid() ||
          !this.#lockedCurrent(owner)
        )
          return
        if (owner.lockedEntry.role === 'backup') {
          // Independent website delivery grants a speed sample only. No failure,
          // recovery, circuit credit, retry, selection or affinity effects.
          if (
            (!owner.mediaRangeEligible && !owner.mpdRange?.temporary) ||
            !seekTrialMatches(owner, observation) ||
            !seekTrialDelivered(owner, observation)
          )
            return
          const result = classifyTransportResult(observation)
          if (
            result.type !== 'success' ||
            result.sample.ttfbMs === null ||
            !circuitCreditEligible(observation, result.sample)
          )
            return
          // A website-selected backup cannot clear a due revalidation.
          const canLearn = () =>
            valid() &&
            this.#lockedCurrent(owner) &&
            !this.evidence.get(result.host, result.kind)?.circuitUntil
          if (!canLearn()) return
          const saved = await this.evidence.commit(
            result.host,
            result.kind,
            result.sample,
            receipt,
            canLearn,
          )
          if (saved.status === 'unconfirmed')
            throw saved.error ?? Error('Evidence write unconfirmed')
          return
        }
      }
      const catalogObserved = (): boolean =>
        catalogObservationAllowed(this.isCatalogOnly(), observation)
      const controlsCurrent = (): boolean =>
        valid() &&
        this.#controlCurrent(observation) &&
        (observation.request
          ? observation.request.routePolicyRevision === this.#policyRevision
          : !!observation.decisionId &&
            this.#decisionPolicies.get(observation.decisionId) === this.#policyRevision)
      if (
        controlsCurrent() &&
        this.isCatalogOnly() &&
        observation.routeType === 'catalog-generated' &&
        isCatalogHost(observation.targetHost) &&
        observation.finalHost &&
        observation.finalHost !== observation.targetHost &&
        observation.streamKey
      )
        this.#markIncompatibleKey(observation.streamKey, observation.targetHost)
      if (!valid() || !catalogObserved()) return
      if (controlsCurrent() && observation.kind && observation.request) {
        const fallback = this.#fallbacks.get(observation.kind)
        if (
          fallback?.requestId === observation.request.requestId &&
          fallback.stage === 'entered-hook'
        ) {
          this.#fallbacks.set(observation.kind, {
            ...fallback,
            stage: observation.status > 0 ? 'response-observed' : 'request-failed',
            responseHost: observation.finalHost,
            outcome: observation.outcome,
            status: observation.status,
          })
        }
      }
      const key = observation.kind ?? 'unknown'
      if (!observation.request || !this.#ownership.has(observation.request) || controlsCurrent()) {
        this.#latest.set(key, transportSnapshot(observation))
      }
      const result = classifyTransportResult(observation)
      if (result.type === 'ignore') return
      if (result.type === 'request-rejected') return
      const trial = seek?.trial
      if (
        trial &&
        (!trial.accepted ||
          !trial.request ||
          !seekTrialMatches(trial.request, observation) ||
          (result.type === 'success' && !seekTrialDelivered(trial.request, observation)))
      )
        return
      const trialCurrent = () =>
        !!seek && !!trial?.request && valid() && this.#trialCurrent(seek, trial.request)
      // A provisional player list authorizes delivery only. Never turn its failed,
      // revoked or superseded trial into fault, retry or recovery evidence.
      const mpdTrial = observation.request?.mpdRange?.temporary === true
      if (mpdTrial && (result.type !== 'success' || !trialCurrent())) return
      const canReport = () => (seek ? trialCurrent() : controlsCurrent())
      if (result.type === 'catalog-resource-missing') {
        if (!canReport()) return
        this.#markIncompatibleKey(observation.streamKey!, observation.targetHost)
        if (seek) return
        if (observation.representation && observation.kind)
          this.recover(
            observation.representation,
            this.#demandFor(observation.representation, observation.kind),
            'verified-failure',
            observation.targetHost,
            observation.request?.expectedBytes ?? null,
            observation.request?.timingBasis,
          )
        return
      }
      if (result.type === 'catalog-forbidden') {
        if (!canReport()) return
        this.#markIncompatibleKey(observation.streamKey!, observation.targetHost)
        if (seek) return
        this.#hostLockedStreams.add(observation.streamKey!)
        if (observation.representation && this.#hostLocked(observation.streamKey))
          this.#plans.delete(observation.representation)
        if (observation.kind === 'video' && observation.representation)
          this.recoverStartup(
            observation.representation,
            this.#demandFor(observation.representation, 'video'),
            observation.targetHost,
            [],
          )
        return
      }
      const representation = observation.representation
      if (result.type === 'native-invalid') {
        if (!canReport()) return
        this.vault.invalidate(representation!, result.host)
        if (seek) return
        const demand = this.#demandFor(representation, result.kind)
        this.recover(
          representation!,
          demand,
          'verified-failure',
          result.host,
          observation.request?.expectedBytes ?? null,
          observation.request?.timingBasis,
        )
        return
      }
      const owner = observation.request && this.#ownership.owner(observation.request)
      const sequence = owner?.dispatchSequence
      const context = representation && this.vault.identity(representation)
      const { host, kind, sample } = result
      const connection = this.#connection
      const expired = () => connection.expired(kind, sequence)
      const direct = host === observation.targetHost && observation.trustedTerminal !== false
      const pending = connection.waiting(kind, terminalTick)
      if (result.type === 'success' && expired()) return
      if (result.type === 'failure') {
        if (
          networkFailure(sample.failureKind) &&
          (!direct ||
            expired() ||
            (sample.failureKind === 'timeout' &&
              observation.timingBasis === 'xhr-terminal' &&
              ((kind === 'video' && !observation.nativeXhrTimeout) ||
                sequence === undefined ||
                terminalTick === null)))
        )
          return
        if (
          observation.nativeXhrTimeout === true &&
          observation.status === 0 &&
          result.kind === 'video' &&
          result.sample.failureKind === 'timeout' &&
          result.host === observation.targetHost &&
          terminalTick !== null &&
          canReport()
        )
          this.#notePendingXhrTimeout(observation, receipt, result.host, terminalTick)
        releaseFailure = this.#circuits.failure(result.host, result.kind)
        if (networkFailure(sample.failureKind)) {
          if (!context || !canReport()) return
          if (this.networkProtected(kind)) return
          if (pending && pending.host === host) return
          const demand = this.#demandFor(context.representation, kind)
          if (
            !connection.online ||
            this.settings.get().fixedHost ||
            pending ||
            this.#choose(
              context,
              demand,
              'verified-failure',
              host,
              undefined,
              undefined,
              null,
              undefined,
              { preview: true },
            ).action === 'block'
          ) {
            if (controlsCurrent()) this.#protect(context)
            return
          }
          if (!canReport()) return
          const revision = this.#policyRevision
          if (terminalTick !== null)
            connection.defer({
              identity: context,
              host,
              started: terminalTick,
              through: this.#ownership.dispatchSequence,
              receipt,
              sample,
              valid: () =>
                valid() &&
                catalogObserved() &&
                revision === this.#policyRevision &&
                this.vault.isCurrentIdentity(context),
            })
          // The trial never displaced the working plan. Await the next independent delivery.
          if (seek) return
          this.recover(
            context.representation,
            demand,
            'verified-failure',
            host,
            observation.request?.expectedBytes ?? null,
            observation.request?.timingBasis,
          )
          return
        }
        if (pending?.host === host) connection.discard(pending)
      }
      const delivered =
        result.type === 'success' &&
        direct &&
        observation.status >= 200 &&
        observation.status < 300 &&
        sequence !== undefined &&
        observation.responseUrlMatchesRequest !== false &&
        observation.speedEligible !== false &&
        observation.bytes > 0 &&
        observation.elapsedMs > 0
      const qualifies = delivered && circuitCreditEligible(observation, sample)
      const outage = connection.current(kind)
      if (
        outage &&
        result.type === 'success' &&
        (sequence === undefined || sequence <= outage.through)
      )
        return
      if (delivered && pending && host === pending.host && sequence > pending.through)
        connection.discard(pending)
      const deliveredTrial =
        seek && qualifies && sample.ttfbMs !== null && trialCurrent() ? seek : null
      if (mpdTrial && !deliveredTrial) return
      const saved = await this.evidence.commit(
        result.host,
        result.kind,
        result.sample,
        receipt,
        () =>
          valid() &&
          catalogObserved() &&
          (!mpdTrial ||
            (!!seek && !!trial?.request && this.#trialCurrent(seek, trial.request, true))) &&
          (result.type === 'failure' ||
            (!expired() &&
              (!outage || (connection.current(kind) === outage && controlsCurrent())))),
      )
      confirmed = saved.status === 'committed'
      this.#circuits.persisted(result.host, result.kind, confirmed)
      if (saved.status === 'unconfirmed') throw saved.error ?? Error('Evidence write unconfirmed')
      if (
        deliveredTrial &&
        confirmed &&
        valid() &&
        !expired() &&
        !outage &&
        catalogObserved() &&
        (!mpdTrial ||
          this.#capacityEvidence(host, kind)?.samples.some(
            (entry) =>
              entry.requestId === sample.requestId &&
              entry.at === sample.at &&
              entry.source === 'transport' &&
              entry.outcome === 'success',
          ))
      )
        this.#commitSeek(deliveredTrial, observation)
      if (mpdTrial) {
        if (controlsCurrent() && catalogObserved())
          this.#confirmObservedTransport(observation, representation)
        return
      }
      if (delivered && context && controlsCurrent() && !expired()) {
        if (
          outage &&
          connection.current(kind) === outage &&
          sequence > outage.through &&
          confirmed
        ) {
          connection.restore(context, this.#ownership.dispatchSequence)
        }
        if (qualifies && confirmed && !this.networkProtected(kind)) {
          connection.capacityConfirmed(kind)
          if (!outage) this.#recordSlowTransfer(observation, sample, terminalTick)
          if (
            pending &&
            pending.host !== host &&
            sequence > pending.through &&
            connection.waiting(kind, this.#circuitTick()) === pending
          ) {
            const committed = await this.evidence.commit(
              pending.host,
              kind,
              pending.sample,
              pending.receipt,
              () =>
                controlsCurrent() &&
                catalogObserved() &&
                !this.#hardRestriction(pending.host, kind) &&
                connection.waiting(kind, this.#circuitTick()) === pending,
            )
            connection.discard(pending)
            if (committed.status === 'unconfirmed')
              throw committed.error ?? Error('Evidence write unconfirmed')
          }
        }
      }
      if (
        result.type === 'success' &&
        confirmed &&
        !outage &&
        !this.networkProtected(kind) &&
        circuitCreditEligible(observation, result.sample)
      )
        credit = {
          host: result.host,
          kind: result.kind,
          valid: () => controlsCurrent() && catalogObserved(),
        }
      if (
        result.type === 'success' &&
        result.kind === 'video' &&
        observation.representation &&
        controlsCurrent()
      ) {
        const identity = this.vault.identity(observation.representation)
        if (identity)
          this.#lastVideoEvidence = {
            host: result.host,
            requestId: result.sample.requestId,
            identity,
            source: 'current-transport',
          }
      }
      if (!controlsCurrent() || !catalogObserved()) return
      if (result.type === 'success') {
        const request = observation.request
        if (
          request &&
          !this.#retryEvidence.isSuppressed(request.requestId) &&
          retryTransportEligible(request, observation) &&
          this.evidence
            .get(observation.targetHost, 'video')
            ?.samples.some(
              (sample) =>
                sample.requestId === request.requestId &&
                sample.at === observation.completedAt &&
                sample.outcome === 'success' &&
                sample.source === 'transport',
            )
        ) {
          this.#retryEvidence.record(request, observation, () => this.clock.now())
        }
        this.#confirmObservedTransport(observation, representation)
        return
      }
      if (representation) {
        const demand = this.#demandFor(representation, observation.kind!)
        this.recover(
          representation,
          demand,
          'verified-failure',
          result.host,
          observation.request?.expectedBytes ?? null,
          observation.request?.timingBasis,
        )
      }
    } finally {
      if (seek && this.#seek === seek) this.#seek = null
      this.#pendingXhrTimeouts.delete(receipt)
      releaseFailure?.()
      this.#stepCircuits()
      const tick = this.#circuitTick()
      const fresh =
        tick !== null &&
        terminalTick !== null &&
        tick >= terminalTick &&
        tick - terminalTick <= CIRCUIT_SUCCESS_GAP_MS
      const kind = this.#circuits.finish(
        receipt,
        !!credit && fresh && credit.valid(),
        confirmed,
        credit ? this.evidence.control(credit.host, credit.kind) : null,
        tick,
        () => this.ids.next('observation'),
      )
      if (kind) await this.#settleCircuit(kind)
    }
  }

  #notePendingXhrTimeout(
    observation: TransportObservation,
    receipt: object,
    host: string,
    startedTick: number,
  ): void {
    const request = observation.request
    const owner = request ? this.#ownership.owner(request) : null
    if (
      !owner?.representation ||
      owner.kind !== 'video' ||
      owner.timingBasis !== 'xhr-terminal' ||
      owner.attributionStatus !== 'matched' ||
      owner.targetHost !== host ||
      owner.representation !== observation.representation ||
      owner.selectionRevision === undefined
    )
      return
    const identity = this.vault.identity(owner.representation)
    if (
      !identity ||
      identity.authorityRevision !== owner.authorityRevision ||
      owner.routePolicyRevision !== this.#policyRevision ||
      this.#ownership.selection?.revision !== owner.selectionRevision
    )
      return
    this.#pendingXhrTimeouts.note(receipt, {
      identity,
      host,
      selectionRevision: owner.selectionRevision,
      policyRevision: owner.routePolicyRevision,
      startedTick,
    })
  }

  #pendingXhrTimeoutHosts(context: RouteIdentity): ReadonlySet<string> {
    return this.#pendingXhrTimeouts.avoided(
      context,
      this.#circuitTick(),
      (pending) =>
        pending.policyRevision === this.#policyRevision &&
        pending.selectionRevision === this.#ownership.selection?.revision &&
        this.vault.isCurrentIdentity(pending.identity),
    )
  }

  #circuitTick(): number | null {
    return readMonotonic(() => this.clock.monotonicNow?.() ?? null)
  }
  #stepCircuits(): void {
    this.#circuits.step(this.clock.now(), this.#circuitTick(), (host, kind) =>
      this.evidence.control(host, kind),
    )
  }
  async #settleCircuit(kind: MediaKind): Promise<void> {
    const proof = this.#circuits.proposal(kind, this.#circuitTick())
    if (!proof) return
    const { host } = proof
    const result = await this.evidence.tryDowngrade(
      host,
      kind,
      proof.period.stamp,
      this.ids.next('commit'),
      () => {
        this.#stepCircuits()
        return (
          this.#circuits.ready(
            proof,
            this.evidence.control(host, kind),
            this.clock.now(),
            this.#circuitTick(),
          ) && this.#circuitOwnerCurrent(proof.request)
        )
      },
    )
    this.#circuits.submitted(proof, result, this.#circuitTick(), () => this.ids.next('observation'))
  }
  #circuitOwnerCurrent(request: RequestContext): boolean {
    const state = this.session.get(),
      revision = this.#policyRevision
    const representation = request.representation
    if (!representation || !request.kind || state.disabled || this.settings.get().disabled)
      return false
    const identity = this.vault.identity(representation),
      plan = this.#plans.get(representation)
    const current = this.#requested.get(request.kind)
    const allowed =
      request.generation === state.generation &&
      request.epoch === state.epoch &&
      request.routePolicyRevision === revision &&
      !!identity &&
      this.vault.isCurrentIdentity(identity) &&
      request.authorityRevision === identity.authorityRevision &&
      !this.vault.isInvalid(representation, request.targetHost) &&
      !this.#hardRestriction(request.targetHost, request.kind) &&
      plan?.id === request.decisionId &&
      plan.host === request.targetHost &&
      request.routeRevision === this.#planRevisions.get(representation) &&
      current?.representation === representation &&
      current.targetHost === request.targetHost &&
      (request.kind !== 'video' ||
        this.#ownership.selection?.revision === request.selectionRevision)
    return (
      allowed &&
      revision === this.#policyRevision &&
      this.session.get().generation === state.generation &&
      this.session.get().epoch === state.epoch &&
      !this.session.get().disabled &&
      !this.settings.get().disabled &&
      this.vault.identity(representation)?.authorityRevision === identity?.authorityRevision
    )
  }

  #confirmObservedTransport(
    observation: TransportObservation,
    representation: RepresentationId | null,
  ): void {
    if (
      !observation.request?.mpdRange?.temporary &&
      representation &&
      this.vault.hosts(representation).includes(observation.finalHost!)
    ) {
      this.unlockNative(representation, observation.finalHost!)
    }
    if (observation.kind === 'video') {
      const active = this.session.get().representation
      if (
        representation &&
        (representation !== active ||
          (this.#ownership.selection?.representation === representation &&
            this.#ownership.selection.phase === 'pending'))
      ) {
        const key =
          observation.request?.requestId ??
          String(observation.decisionId) + ':' + observation.completedAt
        if (this.#ownership.success(representation, key)) {
          this.session.setRepresentation(representation)
          this.#ownership.confirm(representation)
        }
      } else {
        this.#ownership.clearSuccesses()
      }
      if (
        representation &&
        this.session.get().representation === representation &&
        (!this.#ownership.selection || this.#ownership.selection.phase === 'confirmed') &&
        observation.decisionId
      ) {
        this.session.setAffinity({
          type: observation.routeType,
          host: observation.finalHost!,
          confirmedAt: observation.completedAt,
          decisionId: observation.decisionId,
          representation,
        })
      }
    }
    this.#emit({ type: 'route-confirmed', at: observation.completedAt, observation })
  }

  snapshot(): RouteSnapshot {
    for (let attempt = 0; attempt < 2; attempt++) {
      const before = this.session.get()
      const revision = this.#policyRevision
      const snapshot = this.#snapshot(before)
      const after = this.session.get()
      if (
        before.generation === after.generation &&
        before.epoch === after.epoch &&
        revision === this.#policyRevision
      )
        return snapshot
    }
    return EMPTY_ROUTE_SNAPSHOT
  }

  #snapshot(session: ReturnType<RouteSessionPort['get']>): RouteSnapshot {
    const pending = this.#ownership.selection?.phase === 'pending',
      activeRepresentation = this.#ownership.selection?.representation ?? session.representation,
      active = activeRepresentation ? this.#plans.get(activeRepresentation) : null,
      representation =
        !pending && session.representation ? this.vault.groupSummary(session.representation) : null,
      currentCapacity = this.#capacity(session, active)
    const circuits = Object.freeze(
      this.evidence
        .list()
        .filter((row) => row.circuitLevel > 0 || row.circuitUntil > this.clock.now())
        .map((row) =>
          this.#circuits.snapshot(
            row.host,
            row.kind,
            this.evidence.control(row.host, row.kind),
            this.clock.now(),
            this.#circuitTick(),
          ),
        ),
    )
    const selection = this.#ownership.selection
    const owner = this.#acceptedVideo
    const tick = this.#circuitTick()
    const stable =
      tick !== null &&
      owner?.representation &&
      owner.representation === activeRepresentation &&
      !this.settings.get().fixedHost &&
      this.#slowOwnerCurrent(owner.representation, owner.targetHost, 'record')
        ? this.#slow.state(tick)
        : null
    return Object.freeze({
      mediaRanges: Object.freeze(
        Object.values(this.#mediaRanges)
          .map((ranges) =>
            ranges.status(tick, !!this.settings.get().fixedHost, (identity) =>
              this.vault.isCurrentIdentity(identity),
            ),
          )
          .filter((row) => row !== null),
      ),
      stability: stable
        ? Object.freeze({
            samples: stable.samples,
            cooldownSeconds: stable.cooldownSeconds,
            emergencyUsed: stable.emergencyUsed,
            observing: stable.observing,
            pressured: stable.pressured,
          })
        : null,
      connection: this.#connection.status(this.#circuitTick()),
      insufficient: !!session.representation && this.slowChallengeNeeded(session.representation),
      currentCapacity,
      circuits,
      selection: selectionSummary(
        selection,
        selection?.phase === 'pending' ? this.#ownership.sampleCount : 0,
      ),
      activePlan: activePlanSummary(active),
      affinity: session.affinity,
      latest: Object.freeze(Object.fromEntries(this.#latest)),
      requested: Object.freeze(Object.fromEntries(this.#requested)),
      attribution:
        !pending && session.representation
          ? 'confirmed'
          : this.#ownership.tentativeRepresentation
            ? 'awaiting-second-video-transfer'
            : 'awaiting-matched-video',
      representation,
      fallback: Object.freeze(Object.fromEntries(this.#fallbacks)),
    })
  }

  #capacity(
    session: ReturnType<RouteSessionPort['get']>,
    plan: RouteDecision | null | undefined,
  ): CurrentRouteCapacity | null {
    const representation = session.representation
    if (
      !representation ||
      !plan ||
      plan.action === 'block' ||
      !plan.host ||
      (this.#ownership.selection &&
        (this.#ownership.selection.representation !== representation ||
          this.#ownership.selection.phase !== 'confirmed'))
    )
      return null
    const identity = this.#planIdentities.get(representation),
      revision = this.#policyRevision
    if (!identity || identity.kind !== 'video') return null
    // Read the owned plan directly: #currentPlan performs control-state cleanup.
    const current = () => {
      const settings = this.settings.get(),
        vaultCurrent = this.vault.isCurrentIdentity(identity),
        state = this.session.get()
      return (
        !settings.disabled &&
        !state.disabled &&
        vaultCurrent &&
        state.generation === session.generation &&
        state.epoch === session.epoch &&
        identity.generation === state.generation &&
        identity.epoch === state.epoch &&
        state.representation === representation &&
        this.#policyRevision === revision &&
        this.#planIdentities.get(representation) === identity &&
        this.#plans.get(representation) === plan
      )
    }
    if (!current() || !this.#decisionAllowed(plan, identity, 'video')) return null
    const evidence = this.#capacityEvidence(plan.host, 'video'),
      now = this.clock.now()
    const metrics = evidenceMetrics(evidence, now, this.#requested.get('video')?.timingBasis)
    const requestBytes = this.#requested.get('video')?.expectedBytes ?? null
    const budget = this.completionBudget(
      representation,
      requestBytes,
      this.#requested.get('video')?.timingBasis,
    )
    const { estimatedCompletionMs, predictionReason, safeMbps, speeds, sampleStatus } =
      capacityNumbers(evidence, metrics, now, budget, requestBytes)
    // External reads may reenter and replace the plan, policy or content identity.
    if (!this.#decisionAllowed(plan, identity, 'video') || !current()) return null
    return Object.freeze({
      generation: session.generation,
      epoch: session.epoch,
      representation,
      decisionId: plan.id,
      host: plan.host,
      routeType: plan.routeType,
      safeMbps,
      capacityConfidence: metrics.capacityConfidence,
      freshSpeedCount: metrics.freshSpeedCount,
      newestSpeedAt: metrics.newestSpeedAt,
      safePayloadMbps: metrics.safePayloadMbps,
      estimatedCompletionMs,
      predictionReason,
      sampleStatus,
      evidenceOrigin:
        safeMbps === null
          ? null
          : this.#lastVideoEvidence &&
              this.#lastVideoEvidence.host === plan.host &&
              this.#lastVideoEvidence.identity.representation === representation &&
              this.#lastVideoEvidence.identity === identity &&
              speeds.some(
                (sample) =>
                  sample.requestId === this.#lastVideoEvidence!.requestId &&
                  now - sample.at <= EVIDENCE_TTL_MS,
              )
            ? this.#lastVideoEvidence.source
            : 'historical-cache',
    })
  }

  #trackFallback(representation: RepresentationId, kind: MediaKind, decision: RouteDecision): void {
    const identity = this.vault.identity(representation)
    if (!decision.host || !identity || identity.kind !== kind) return
    const actionId = recoveryActionId(`recovery-${++this.#recoverySerial}`)
    this.#fallbacks.set(
      kind,
      Object.freeze({
        actionId,
        representation,
        decisionId: decision.id,
        plannedHost: decision.host,
        routeType: decision.routeType,
        stage: 'planned',
        requestId: null,
        responseHost: null,
        outcome: null,
        status: null,
      }),
    )
    this.#emit({
      type: 'recovery',
      at: this.clock.now(),
      action: { action: 'route-fallback', id: actionId, kind, identity, decision },
    })
  }

  #resetSupply(): void {
    this.#supplyOwners = new WeakSet()
    this.#supply = []
  }

  bufferSupply(facts: RoutePlaybackFacts): BufferSupply | null {
    const video = this.#requested.get('video'),
      audio = this.#requested.get('audio')
    const playback = this.#playbackFacts,
      samples = this.#supply
    if (
      !video?.representation ||
      !audio?.representation ||
      !playback ||
      samples.length < 3 ||
      video.representation !== facts.representation ||
      video.selectionRevision !== facts.selectionRevision ||
      video.authorityRevision !== facts.authorityRevision ||
      video.routePolicyRevision !== facts.routePolicyRevision ||
      video.generation !== facts.generation ||
      video.epoch !== facts.epoch ||
      playback.sampledTick !== facts.sampledTick ||
      playback.playbackRevision !== facts.playbackRevision ||
      playback.playbackRate !== facts.playbackRate
    )
      return null
    const rep = video.representation,
      track = audio.representation
    const videoBps = this.vault.groupSummary(rep)?.bandwidth
    const audioBps = this.vault.groupSummary(track)?.bandwidth
    if (
      !videoBps ||
      !audioBps ||
      videoBps <= 0 ||
      audioBps <= 0 ||
      !Number.isFinite(videoBps + audioBps)
    )
      return null
    const tick = this.#circuitTick()
    if (tick === null) return null
    const fresh = samples.filter((row) => row.tick <= tick && tick - row.tick <= 60_000)
    if (fresh.length < 3) return null
    const current = () => {
      if (
        !this.#slowOwnerCurrent(rep, video.targetHost, 'record') ||
        !this.#circuitOwnerCurrent(audio) ||
        this.networkProtected('audio') ||
        this.vault.groupSummary(rep)?.bandwidth !== videoBps ||
        this.vault.groupSummary(track)?.bandwidth !== audioBps
      )
        return false
      const now = this.#circuitTick()
      return (
        now !== null &&
        now >= tick &&
        now - fresh[0]!.tick <= 60_000 &&
        this.#sameNetwork(video) &&
        this.#sameNetwork(audio) &&
        this.#requested.get('video') === video &&
        this.#requested.get('audio') === audio &&
        this.#playbackFacts === playback &&
        this.#supply === samples
      )
    }
    return current()
      ? Object.freeze({
          bitrateBps: videoBps + audioBps,
          samplesMbps: Object.freeze(fresh.map((row) => row.mbps)),
          current,
        })
      : null
  }

  #recordSlowTransfer(
    observation: TransportObservation,
    sample: EvidenceSample,
    terminalTick: number | null,
  ): void {
    const request = observation.request && this.#ownership.owner(observation.request)
    if (
      !request?.representation ||
      request.kind !== 'video' ||
      request.targetHost !== observation.finalHost ||
      request.targetHost !== observation.targetHost ||
      observation.responseUrlMatchesRequest !== true ||
      observation.timingBasis === 'probe-reader' ||
      observation.speedEligible === false ||
      sample.throughputMbps === null ||
      terminalTick === null ||
      !this.#slowOwnerCurrent(request.representation, request.targetHost, 'record')
    )
      return
    const demand = this.#demandFor(request.representation, 'video')
    if (
      this.#acceptedVideo?.routeRevision === request.routeRevision &&
      this.#acceptedVideo?.decisionId === request.decisionId
    ) {
      this.#slow.record(request, sample.throughputMbps / demand.requiredMbps, terminalTick)
      if (
        this.#supplyOwners.delete(request) &&
        request.attributionStatus === 'matched' &&
        observation.speedEligible === true &&
        observation.timingBasis === request.timingBasis &&
        (request.timingBasis === 'fetch-consumer' ||
          (request.timingBasis === 'xhr-terminal' &&
            observation.trustedTerminal &&
            observation.circuitVerified)) &&
        !this.#supply.some((row) => row.id === request.requestId)
      ) {
        this.#supply = [
          ...this.#supply,
          { id: request.requestId, tick: terminalTick, mbps: sample.throughputMbps },
        ]
          .sort((a, b) => a.tick - b.tick)
          .slice(-6)
      }
    }
  }

  #slowOwnerCurrent(
    representation: RepresentationId,
    host: string,
    action: 'record' | 'challenge' | 'switch',
  ): boolean {
    const facts = this.#playbackFacts,
      request = this.#requested.get('video')
    if (
      !facts ||
      !request ||
      facts.representation !== representation ||
      request.representation !== representation ||
      request.targetHost !== host ||
      this.#ownership.selection?.phase !== 'confirmed' ||
      this.#ownership.selection.revision !== facts.selectionRevision ||
      this.networkProtected('video') ||
      !this.#circuitOwnerCurrent(request)
    )
      return false
    // Reading restrictions or the clock can reenter playback and revoke a slow streak.
    const tick = this.#circuitTick()
    return (
      tick !== null &&
      tick >= facts.sampledTick &&
      tick - facts.sampledTick <= 2000 &&
      this.#playbackFacts === facts &&
      this.#requested.get('video') === request &&
      this.#plans.get(representation)?.id === request.decisionId &&
      facts.playbackRate === this.#effectiveRate &&
      (action === 'record' || this.#slow.sustained(tick))
    )
  }

  slowChallengeNeeded(representation: RepresentationId): boolean {
    if (!this.#slow.sustained(this.#circuitTick()) || this.settings.get().fixedHost) return false
    const plan = this.#plans.get(representation),
      context = this.#planIdentities.get(representation)
    if (
      !context ||
      !plan?.host ||
      plan.action === 'block' ||
      !this.#slowOwnerCurrent(representation, plan.host, 'challenge')
    )
      return false
    const ranking = this.#healthRanking(context)
    return (
      ranking.some(
        (row) => row.eligible && row.candidate.host === plan.host && recentCapacity(row),
      ) &&
      !ranking.some((row) => row.eligible && adequateCapacity(row)) &&
      this.#plans.get(representation) === plan &&
      this.#slowOwnerCurrent(representation, plan.host, 'challenge')
    )
  }

  #healthRanking(context: RouteIdentity): readonly RouteRankingEntry[] {
    const input = this.#selectionPool(context, this.settings.get().catalogOverrides)
    if (!input) return []
    return rankRoutes(
      {
        ...input,
        demand: this.#demandFor(context.representation, 'video'),
        fixedHost: null,
        current: null,
        boundary: 'request',
        failedHost: null,
      },
      this.clock.now(),
    )
  }

  #selectionPool(
    context: RouteIdentity,
    overrides: Readonly<Record<string, boolean>>,
    sourceUrl?: string,
  ): Pick<RankRoutesInput, 'candidates' | 'evidenceFor' | 'restrictions'> | null {
    const { disabledCatalogHosts, defaultUnavailableHosts } = catalogRestrictions(overrides)
    const restriction = this.restrictions.snapshot(context.kind)
    const unlocked = this.#unlockedNative.get(context.representation) ?? new Set<string>()
    const routes = this.vault.candidates(context.representation, unlocked)
    const root = this.isCatalogOnly()
      ? (this.#catalogSource(context, sourceUrl) ?? '')
      : (sourceUrl ?? this.vault.rootUrl(context.representation) ?? '')
    if (this.isCatalogOnly() && !root) return null
    const candidates = selectionCandidates(context, root, routes, this.#policyReader())
    return {
      candidates,
      evidenceFor: (host, kind) => this.#capacityEvidence(host, kind),
      restrictions: {
        disabledCatalogHosts,
        defaultUnavailableHosts,
        blackHosts: restriction.blackHosts,
        deadHosts: restriction.deadHosts,
        hostLocked: new Set(),
      },
    }
  }

  #choose(
    context: RouteIdentity,
    demand: PlaybackDemand,
    boundary:
      | 'startup'
      | 'new-epoch'
      | 'representation'
      | 'request'
      | 'verified-failure'
      | 'watchdog'
      | 'user-setting',
    failedHost: string | null,
    sourceUrl?: string,
    reuse?: RouteDecision,
    requestBytes: number | null = null,
    timingBasis?: TimingBasis,
    { preview = false, mediaRange = null, mpdRevision }: RequestRanges & { preview?: boolean } = {},
  ): RouteDecision {
    const settings = this.settings.get()
    const pool = this.#selectionPool(context, settings.catalogOverrides, sourceUrl)
    if (!pool) return this.#block('catalog-unreplaceable', null)
    const current = reuse ?? (preview ? undefined : this.#currentPlan(context.representation)),
      affinity = this.session.get().affinity
    const currentRoute =
      boundary === 'representation' && context.kind === 'video' && affinity
        ? { type: affinity.type, host: affinity.host }
        : current && current.action !== 'block' && current.host
          ? { type: current.routeType, host: current.host }
          : context.kind === 'video' && affinity
            ? { type: affinity.type, host: affinity.host }
            : null
    const input: RankRoutesInput = {
      completionBudget: this.completionBudget(
        context.representation,
        requestBytes,
        timingBasis,
      ) ?? {
        requestBytes,
        ...(timingBasis ? { timingBasis } : {}),
        playableBufferSec: null,
        sampledAt: this.clock.now(),
      },
      ...pool,
      demand,
      fixedHost: settings.fixedHost,
      current: currentRoute,
      boundary,
      failedHost,
    }
    const ranking = rankRoutes(input, this.clock.now())
    const auto =
      boundary === 'request' && context.kind === 'video' && !settings.fixedHost && !preview
    const tick = auto ? this.#circuitTick() : null
    const ranges =
      mediaRange && !settings.fixedHost && !this.networkProtected(context.kind)
        ? this.#mediaRanges[context.kind].avoided(context, auto ? tick : this.#circuitTick())
        : null
    const pending =
      auto && sourceUrl && timingBasis === 'xhr-terminal' && this.#pendingXhrTimeouts.size
        ? this.#pendingXhrTimeoutHosts(context)
        : null
    const waiting = auto ? this.#connection.waiting('video', tick) : undefined
    const avoided =
      waiting?.identity === context ? new Set([...(pending ?? []), waiting.host]) : pending
    const allowed = reuse && this.#decisionAllowed(reuse, context, demand.kind) ? reuse : null
    const active =
      allowed && ranking.find((row) => row.eligible && row.candidate.host === allowed.host)
    const last = this.#acceptedVideo
    let improvement: RouteDecision | null = null
    if (
      allowed &&
      active &&
      ranges?.has(active.candidate.host) &&
      !avoided?.has(active.candidate.host) &&
      sourceUrl
    ) {
      if (
        context.kind === 'audio' &&
        mediaRange &&
        !ranking.some(
          (row) => row.eligible && !ranges.has(row.candidate.host) && adequateCapacity(row),
        ) &&
        this.#mediaRanges.audio.keepRetry(
          context,
          active.candidate.host,
          mediaRange,
          this.#circuitTick(),
          this.#playbackFacts,
          this.#requested.get('audio'),
        )
      )
        return allowed
      const alternative = this.#rangeAlternative(
        context,
        sourceUrl,
        input,
        ranking,
        ranges,
        avoided,
        active.candidate.host,
      )
      if (alternative) improvement = alternative
      else if (ranking.some((row) => row.eligible && !ranges.has(row.candidate.host)))
        return allowed
    }
    if (
      !improvement &&
      auto &&
      allowed &&
      active &&
      !avoided?.has(active.candidate.host) &&
      last?.representation === context.representation &&
      last.authorityRevision === context.authorityRevision &&
      last.routePolicyRevision === this.#policyRevision
    ) {
      // Retain any already-selected recovery/player route. Never optimize a preview or XHR open.
      if (
        last.decisionId !== allowed.id ||
        !sourceUrl ||
        !timingBasis ||
        timingBasis === 'probe-reader' ||
        tick === null ||
        this.networkProtected('video')
      )
        return allowed
      if ((mediaRange || mpdRevision) && this.#seek?.intent && !this.#seek.trial?.request) {
        const trial = this.#seekAlternative(
          this.#seek,
          context,
          sourceUrl,
          input,
          ranking,
          avoided,
          mpdRevision ? this.#mediaRanges.video.avoided(context, tick) : ranges,
          allowed,
          tick,
        )
        // The selected host is local to this one request until the body is delivered.
        if (trial) return trial
      }
      if (
        mpdRevision &&
        !this.#seek?.intent &&
        !this.#seek?.trial?.request &&
        !this.#slow.cooldownMs(tick)
      ) {
        const backup = this.#playerBackup(
          context,
          sourceUrl,
          mpdRevision,
          input,
          ranking,
          avoided,
          allowed,
          last,
          tick,
        )
        if (backup) return backup
      }
      improvement = this.#capacityAlternative(
        context,
        sourceUrl,
        input,
        ranking,
        avoided,
        ranges,
        active,
        allowed,
        last,
        tick,
      )
      if (!improvement) return allowed
    }
    const reusable =
      allowed && retainedRoute(input, ranking)?.candidate.host === allowed.host ? allowed : null
    if (
      !improvement &&
      reusable &&
      !avoided?.has(reusable.host ?? '') &&
      !ranges?.has(reusable.host ?? '')
    )
      return reusable
    const id = improvement?.id ?? (preview ? decisionId('output-preview') : this.#nextId())
    const ordinary = improvement ?? reusable ?? chooseRoute(input, this.clock, id, ranking)
    let decision = ordinary
    if (!improvement && sourceUrl && ordinary.action !== 'block' && ordinary.host) {
      if (avoided?.has(ordinary.host)) {
        // A confirmed or pending transport fault takes precedence over a Range preference.
        const remaining = ranking.filter((row) => !avoided.has(row.candidate.host))
        const preferred = ranges
          ? remaining.filter((row) => !ranges.has(row.candidate.host))
          : remaining
        decision =
          this.#chooseAlternative(context, sourceUrl, input, preferred, id, reuse) ??
          (preferred !== remaining
            ? this.#chooseAlternative(context, sourceUrl, input, remaining, id, reuse)
            : null) ??
          ordinary
      } else if (ranges?.has(ordinary.host) && !active) {
        decision =
          this.#rangeAlternative(
            context,
            sourceUrl,
            input,
            ranking,
            ranges,
            avoided,
            ordinary.host,
          ) ?? ordinary
      }
    }
    if (preview || decision === reuse) return decision
    this.session.noteDecision(decision.id)
    this.#remember(decision.id)
    this.#emit({ type: 'route-planned', at: this.clock.now(), decision })
    return decision
  }

  offerSeekRoute(intent: SeekRouteIntent | null): void {
    this.#seek = null
    const origin = this.#acceptedVideo
    if (!intent || (intent.rate !== 1 && intent.rate !== 2) || !origin?.representation) return
    const identity = this.vault.identity(origin.representation)
    const previous = this.#plans.get(origin.representation)
    if (
      !identity ||
      !previous ||
      previous.id !== origin.decisionId ||
      previous.host !== origin.targetHost ||
      this.#ownership.selection?.phase !== 'confirmed' ||
      this.#ownership.selection.revision !== origin.selectionRevision ||
      this.session.get().representation !== origin.representation ||
      !this.#sameNetwork(origin)
    )
      return
    const mpdRevision = this.vault.mpdRevision(identity)
    if (
      mpdRevision
        ? !this.#mpdOrigin(origin, mpdRevision)
        : this.vault.source(identity.representation) !== 'trusted-api'
    )
      return
    this.#seek = { intent, identity, previous, origin, mpdRevision }
  }

  #seekCurrent(seek: SeekOpportunity, delivered = false): boolean {
    if (this.#seek !== seek || seek.checking) return false
    seek.checking = true
    try {
      const { origin, identity, previous } = seek
      return (
        (!seek.intent ||
          (delivered && seek.intent.owned ? seek.intent.owned() : seek.intent.current())) &&
        this.#connection.online &&
        !this.networkProtected('video') &&
        !this.settings.get().fixedHost &&
        this.recoveryEligible(origin) &&
        this.#sameNetwork(origin) &&
        this.session.get().representation === identity.representation &&
        this.vault.identity(identity.representation) === identity &&
        (seek.mpdRevision === null || this.vault.mpdRevision(identity) === seek.mpdRevision) &&
        this.#plans.get(identity.representation) === previous &&
        this.#planRevisions.get(identity.representation) === origin.routeRevision &&
        this.#ownership.selection?.phase === 'confirmed' &&
        this.#ownership.selection.revision === origin.selectionRevision &&
        this.#seek === seek
      )
    } catch {
      return false
    } finally {
      seek.checking = false
    }
  }

  #trialCurrent(seek: SeekOpportunity, owner: RequestContext, delivered = false): boolean {
    const trial = seek.trial
    const tick = this.#circuitTick()
    return (
      tick !== null &&
      trial?.request === owner &&
      owner.kind === 'video' &&
      (seek.mpdRevision === null
        ? owner.mediaRangeEligible === true
        : owner.mpdRange?.revision === seek.mpdRevision &&
          owner.mpdRange.temporary &&
          owner.attributionSource === 'exact') &&
      owner.attributionStatus === 'matched' &&
      owner.representation === seek.identity.representation &&
      owner.authorityRevision === seek.identity.authorityRevision &&
      owner.routePolicyRevision === this.#policyRevision &&
      owner.selectionRevision === seek.origin.selectionRevision &&
      owner.routeRevision === trial.revision &&
      owner.targetHost === trial.decision.host &&
      owner.decisionId === trial.decision.id &&
      !this.#slow.cooldownMs(tick) &&
      !this.#slow.returning(owner.targetHost, tick) &&
      !this.#mediaRanges.video.avoided(seek.identity, tick)?.has(owner.targetHost) &&
      !this.vault.isInvalid(owner.representation, owner.targetHost) &&
      this.#decisionAllowed(trial.decision, seek.identity, 'video') &&
      this.#seekCurrent(seek, delivered) &&
      (seek.mpdRevision === null || this.#mpdTrialCurrent(seek.identity, trial))
    )
  }

  #commitSeek(seek: SeekOpportunity, observation: TransportObservation): void {
    const trial = seek.trial
    const owner = trial?.request
    const tick = this.#circuitTick()
    if (!owner || !trial.accepted || tick === null || !this.#trialCurrent(seek, owner, true)) return
    const { identity, origin } = seek
    if (!seek.intent) {
      // A saved website backup is only a measurement. It never owns the plan.
      if (this.#backupBudget?.identity === identity && this.#backupBudget.host === owner.targetHost)
        this.#backupBudget.remaining = seek.backupRemaining ?? 0
      return
    }
    const comparison = this.#seekComparison(seek, owner.expectedBytes, owner.timingBasis)
    if (
      !comparison ||
      seekRouteCompletion({
        ...comparison,
        candidate: this.#capacityEvidence(owner.targetHost, 'video'),
      }) === null ||
      !this.#trialCurrent(seek, owner, true)
    )
      return
    const decision = { ...trial.decision, reason: 'seek-confirmed' }
    this.#seek = null
    this.#plans.set(identity.representation, decision)
    this.#planRevisions.set(identity.representation, trial.revision)
    this.#acceptedVideo = owner
    this.#supplyOwners.add(owner)
    this.#mediaRanges.video.accepted(owner, identity, false)
    this.#slow.started(owner, origin)
    this.#slow.switched(origin.targetHost, tick, false)
    this.#latest.set('video', transportSnapshot(observation))
    this.session.noteDecision(decision.id)
    this.#emit({ type: 'route-planned', at: observation.completedAt, decision })
  }

  #seekComparison(
    seek: SeekOpportunity,
    requestBytes: number | null | undefined,
    timingBasis: TimingBasis | undefined,
  ) {
    const demand = observedPlaybackDemand(
      'video',
      this.vault.groupSummary(seek.identity.representation)?.bandwidth,
      seek.intent?.rate ?? this.#effectiveRate,
    )
    return (
      demand && {
        now: this.clock.now(),
        requestBytes: requestBytes ?? null,
        timingBasis,
        requiredMbps: demand.requiredMbps,
        current: this.#capacityEvidence(seek.origin.targetHost, 'video'),
      }
    )
  }

  #mpdOrigin(origin: RequestContext, revision: number): boolean {
    return (
      origin.attributionStatus === 'matched' &&
      origin.attributionSource === 'exact' &&
      origin.authorityRevision === revision
    )
  }

  #mpdTrialCurrent(context: RouteIdentity, trial: SeekTrial): boolean {
    const original = trial.mpdSource && this.vault.resolve(trial.mpdSource, context)
    if (!original || !this.vault.mpdEntry(context, original)) return false
    const decision = trial.decision
    const candidate =
      decision.action === 'rewrite'
        ? decision.candidate
        : decision.target.type === 'selected-original'
          ? decision.target.candidate
          : null
    return !!candidate && this.#mpdCandidate(context, candidate, original)
  }

  #mpdCandidate(context: RouteIdentity, candidate: RouteCandidate, source: string): boolean {
    if (candidate.type === 'catalog-generated') {
      const equivalent = isCatalogHost(candidate.host) && replaceUrlHost(source, candidate.host)
      if (!equivalent) return false
      const match = this.vault.match(equivalent)
      // A generated host may not borrow an exact URL or alias from another representation.
      return match.source === 'path-hint' || match.source === 'none' || match.context === context
    }
    const exact = candidate.handle && this.vault.resolve(candidate.handle, context)
    return !!exact && !!this.vault.mpdEntry(context, exact)
  }

  #backupAllowance(
    seek: SeekOpportunity,
    host: string,
    requestBytes: number | null | undefined,
    basis: TimingBasis | undefined,
  ): number {
    const comparison = this.#seekComparison(seek, requestBytes, basis)
    if (!comparison || (this.#effectiveRate !== 1 && this.#effectiveRate !== 2)) return 0
    const facts = this.#playbackFacts
    const budget = this.completionBudget(seek.identity.representation, requestBytes ?? null, basis)
    return missingBackupTransfers(
      { ...comparison, candidate: this.#capacityEvidence(host, 'video') },
      facts?.stablePlayback === true &&
        this.#playbackFacts === facts &&
        facts.playbackRate === this.#effectiveRate &&
        (budget?.playableBufferSec ?? 0) >= 12,
    )
  }

  #playerBackup(
    identity: RouteIdentity,
    source: string,
    mpdRevision: number,
    input: RankRoutesInput,
    ranking: readonly RouteRankingEntry[],
    avoided: ReadonlySet<string> | null,
    previous: RouteDecision,
    origin: RequestContext,
    tick: number,
  ): RouteDecision | null {
    const parsed = parseMediaUrl(source)
    const basis = input.completionBudget?.timingBasis
    const entry = parsed && this.vault.mpdEntry(identity, parsed.url.href)
    if (
      !parsed ||
      !basis ||
      !this.#mpdOrigin(origin, mpdRevision) ||
      entry?.role !== 'backup' ||
      (this.#effectiveRate !== 1 && this.#effectiveRate !== 2)
    )
      return null
    const host = parsed.host
    const budget = this.#backupBudget
    const ranges = this.#mediaRanges.video.avoided(identity, tick)
    if (
      host === origin.targetHost ||
      avoided?.has(host) ||
      ranges?.has(host) ||
      ranges?.has(origin.targetHost) ||
      this.#slow.returning(host, tick) ||
      (budget &&
        (budget.identity !== identity ||
          budget.host !== host ||
          budget.basis !== basis ||
          !budget.remaining))
    )
      return null

    const prior = this.#seek
    const seek = { intent: null, mpdRevision, identity, previous, origin }
    const missing = this.#backupAllowance(seek, host, input.completionBudget?.requestBytes, basis)
    if (!missing) return null
    // Preserve only a backup URL that the player explicitly requested.
    const choices = ranking.filter(
      ({ candidate, eligible }) =>
        eligible &&
        candidate.host === host &&
        this.#mpdCandidate(identity, candidate, source) &&
        (candidate.type === 'catalog-generated' ||
          (candidate.handle && this.vault.resolve(candidate.handle, identity) === parsed.url.href)),
    )
    if (!choices.length) return null
    const choice = this.#chooseAlternative(identity, source, input, choices, this.#nextId())
    if (
      !choice ||
      choice.action === 'block' ||
      this.#materialize(source, choice, identity) !== parsed.url.href ||
      this.#seek !== prior
    )
      return null
    const decision = { ...choice, reason: 'mpd-backup', ranking }
    const request: SeekOpportunity = {
      ...seek,
      trial: { decision, revision: ++this.#routeSerial, mpdSource: entry.handle },
      backupRemaining: Math.min(budget?.remaining ?? 2, missing) - 1,
    }
    this.#seek = request
    if (this.#seekCurrent(request)) return decision
    if (this.#seek === request) this.#seek = null
    return null
  }

  #seekAlternative(
    seek: SeekOpportunity,
    context: RouteIdentity,
    source: string,
    input: RankRoutesInput,
    ranking: readonly RouteRankingEntry[],
    avoided: ReadonlySet<string> | null,
    ranges: ReadonlySet<string> | null,
    previous: RouteDecision,
    tick: number,
  ): RouteDecision | null {
    const from = seek.origin.targetHost
    const original = seek.mpdRevision && parseMediaUrl(source)?.url.href
    const entry = original && this.vault.mpdEntry(context, original)
    if (
      context !== seek.identity ||
      (seek.mpdRevision !== null && !entry) ||
      previous !== seek.previous ||
      this.#slow.cooldownMs(tick) ||
      ranges?.has(from) ||
      !this.#seekCurrent(seek)
    )
      return null
    const comparison = this.#seekComparison(
      seek,
      input.completionBudget?.requestBytes,
      input.completionBudget?.timingBasis,
    )
    const compare = comparison && prepareSeekComparison(comparison)
    if (!compare) return null
    const choices = ranking.flatMap((row) => {
      const host = row.candidate.host
      if (
        !row.eligible ||
        host === from ||
        avoided?.has(host) ||
        ranges?.has(host) ||
        this.#slow.returning(host, tick)
      )
        return []
      const ms = compare(this.#capacityEvidence(host, 'video'))
      return ms === null || (entry && !this.#mpdCandidate(context, row.candidate, source))
        ? []
        : [{ row, ms }]
    })
    if (!choices.length) return null
    choices.sort((a, b) => a.ms - b.ms || a.row.candidateOrder - b.row.candidateOrder)
    const choice = this.#chooseAlternative(
      context,
      source,
      input,
      choices.map(({ row }) => row),
      this.#nextId(),
    )
    if (!choice || choice.action === 'block' || !this.#seekCurrent(seek) || seek.trial?.request)
      return null
    const decision = { ...choice, reason: 'seek-trial', ranking }
    seek.trial = {
      decision,
      revision: ++this.#routeSerial,
      ...(entry && { mpdSource: entry.handle }),
    }
    return decision
  }

  #rangeAlternative(
    context: RouteIdentity,
    source: string,
    input: RankRoutesInput,
    ranking: readonly RouteRankingEntry[],
    ranges: ReadonlySet<string>,
    avoided: ReadonlySet<string> | null,
    from: string,
  ): RouteDecision | null {
    const candidates = ranking.filter(
      (row) =>
        row.eligible &&
        !avoided?.has(row.candidate.host) &&
        !ranges.has(row.candidate.host) &&
        (context.kind === 'audio' || !recentCapacity(row) || adequateCapacity(row)),
    )
    if (!candidates.length) return null
    const previous = this.#plans.get(context.representation)
    const target = this.#chooseAlternative(context, source, input, candidates, this.#nextId())
    if (!target || target.action === 'block') return null
    const decision = { ...target, reason: 'range-alternative', ranking }
    this.#rangeMoves.set(decision.id, {
      identity: context,
      previous,
      decision,
      revision: ++this.#routeSerial,
      from,
    })
    while (this.#rangeMoves.size > 32)
      this.#rangeMoves.delete(this.#rangeMoves.keys().next().value!)
    return decision
  }

  #capacityAlternative(
    context: RouteIdentity,
    source: string,
    input: RankRoutesInput,
    ranking: readonly RouteRankingEntry[],
    avoided: ReadonlySet<string> | null,
    ranges: ReadonlySet<string> | null,
    active: RouteRankingEntry,
    previous: RouteDecision,
    owner: RequestContext,
    tick: number,
  ): RouteDecision | null {
    const facts = this.#playbackFacts
    const state = this.#slow.state(tick)
    const current = () =>
      this.#slowOwnerCurrent(context.representation, owner.targetHost, 'switch') &&
      this.#acceptedVideo === owner &&
      this.#playbackFacts === facts &&
      this.#plans.get(context.representation) === previous &&
      this.vault.isCurrentIdentity(context)
    if (!facts || !state || adequateCapacity(active) || !current()) return null
    // Try all ordinary improvements, then an emergency return, before relaxing Range avoidance.
    for (const tier of ['ordinary', 'return', 'range', 'range-return'] as const) {
      const rangeReturn = tier === 'range' || tier === 'range-return'
      const returning = tier === 'return' || tier === 'range-return'
      if (tier !== 'ordinary' && !state.urgent) break
      if (rangeReturn && !ranges) break
      const candidates = ranking.filter((row) => {
        if (
          !row.eligible ||
          row.candidate.host === owner.targetHost ||
          avoided?.has(row.candidate.host) ||
          !!ranges?.has(row.candidate.host) !== rangeReturn ||
          (rangeReturn && !adequateCapacity(row))
        )
          return false
        const departure = this.#slow.returning(row.candidate.host, tick)
        return (
          !!departure === returning &&
          capacityMove(active, row, state, returning, !!departure?.revalidated) !== null
        )
      })
      if (!candidates.length) continue
      const better = this.#chooseAlternative(context, source, input, candidates, this.#nextId())
      if (!better || better.action === 'block') continue
      if (!current()) return null
      const decision = { ...better, reason: 'slow-alternative', ranking }
      this.#moves.set(decision.id, {
        decision,
        previous,
        owner,
        identity: context,
        facts,
        revision: ++this.#routeSerial,
        rangeReturn,
        emergency: rangeReturn || returning || state.cooling,
      })
      while (this.#moves.size > 32) this.#moves.delete(this.#moves.keys().next().value!)
      return decision
    }
    return null
  }

  #chooseAlternative(
    context: RouteIdentity,
    url: string,
    input: RankRoutesInput,
    ranking: readonly RouteRankingEntry[],
    id: DecisionId,
    reuse?: RouteDecision,
  ): RouteDecision | null {
    let remaining = ranking
    while (remaining.length) {
      const choice = chooseRoute(input, this.clock, id, remaining)
      if (choice.action === 'block') return null
      if (this.#decisionAllowed(choice, context, context.kind)) {
        const output = this.#materialize(url, choice, context)
        const parsed = output ? parseMediaUrl(output) : null
        if (
          parsed?.kind === 'normal' &&
          parsed.host === choice.host &&
          (choice.routeType !== 'catalog-generated' || !this.#incompatible(url, parsed.host))
        )
          return reuse &&
            reuse.host === choice.host &&
            reuse.routeType === choice.routeType &&
            this.#decisionAllowed(reuse, context, context.kind) &&
            this.#materialize(url, reuse, context) === output
            ? reuse
            : choice
      }
      const candidate =
        choice.action === 'rewrite'
          ? choice.candidate
          : choice.target.type === 'selected-original'
            ? choice.target.candidate
            : null
      if (!candidate) return null
      remaining = remaining.filter((row) => row.candidate !== candidate)
    }
    return null
  }

  #catalogOnly(
    demand: PlaybackDemand,
    originalHost: string,
    knownKind: MediaKind | null,
    sourceUrl?: string,
  ): RouteDecision {
    const settings = this.settings.get(),
      restriction = this.#restrictionSnapshot(knownKind)
    const candidates: CatalogCandidate[] = catalogCandidates(demand.kind).filter(
      (candidate) => !sourceUrl || !this.#incompatible(sourceUrl, candidate.host),
    )
    const id = this.#nextId()
    const decision = chooseRoute(
      {
        candidates,
        evidenceFor: (host, kind) => this.#capacityEvidence(host, kind),
        restrictions: {
          ...catalogRestrictions(settings.catalogOverrides),
          blackHosts: restriction.blackHosts,
          deadHosts: restriction.deadHosts,
          hostLocked: new Set(),
        },
        demand,
        fixedHost: settings.fixedHost,
        current: this.session.get().affinity,
        boundary: 'request',
        failedHost: null,
      },
      this.clock,
      id,
    )
    if (decision.action === 'block') {
      if (this.isCatalogOnly()) return this.#block('catalog-unavailable', originalHost)
      const forbidden = this.#hardRestriction(originalHost, knownKind)
      return forbidden
        ? this.#block(forbidden, originalHost)
        : this.#pass('catalog-unavailable', originalHost, demand.kind)
    }
    return decision
  }

  #materialize(
    original: string,
    decision: RouteDecision,
    context: RouteIdentity | null,
  ): string | null {
    return materializeRoute(original, decision, context, this.vault, (choice, identity, kind) =>
      this.#decisionAllowed(choice, identity, kind),
    )
  }

  #pass(reason: string, host: string | null, _kind: MediaKind): RouteDecision {
    return {
      action: 'pass',
      target: { type: 'request' },
      id: this.#nextId(),
      reason: reason.slice(0, 64),
      routeType: 'root-original',
      host,
      ranking: Object.freeze([]),
    }
  }

  #block(
    reason:
      | 'catalog-disabled'
      | 'default-unavailable'
      | 'host-lock'
      | 'black'
      | 'dead'
      | 'circuit-open'
      | 'catalog-unavailable'
      | 'catalog-unreplaceable'
      | 'catalog-only-non-get',
    host: string | null,
  ): RouteDecision {
    return {
      action: 'block',
      id: this.#nextId(),
      reason,
      routeType: 'root-original',
      host,
      ranking: Object.freeze([]),
    }
  }

  #restrictionSnapshot(kind: MediaKind | null): ReturnType<RouteRestrictionsPort['snapshot']> {
    return restrictionSnapshot(this.restrictions, kind)
  }

  #hardRestriction(host: string, kind: MediaKind | null): HardRestriction | null {
    return restrictedHost(
      {
        clock: this.clock,
        settings: this.settings,
        restrictions: this.restrictions,
        evidence: this.evidence,
      },
      host,
      kind,
    )
  }

  #catalogSource(context: RouteIdentity, requested?: string): string | null {
    return catalogSource(this.vault, context, requested)
  }

  #decisionAllowed(
    decision: RouteDecision,
    context: RouteIdentity | null,
    kind: MediaKind | null,
  ): boolean {
    return canUseDecision(this.#policyReader(), decision, context, kind)
  }

  #policyReader(): RoutingPolicyReader {
    return {
      vault: this.vault,
      isCatalogOnly: () => this.isCatalogOnly(),
      hostLocked: (key) => this.#hostLocked(key),
      hardRestriction: (host, kind) => this.#hardRestriction(host, kind),
      catalogSource: (context, requested) => this.#catalogSource(context, requested),
      incompatible: (url, host) => this.#incompatible(url, host),
      unlockedNative: (representation) => this.#unlockedNative.get(representation) ?? new Set(),
    }
  }

  #currentPlan(representation: RepresentationId): RouteDecision | undefined {
    const current = this.vault.identity(representation),
      prior = this.#planIdentities.get(representation)
    if (prior && prior !== current) {
      if (this.#acceptedVideo?.representation === representation) this.#resetCapacity()
      this.#plans.delete(representation)
      this.#planIdentities.delete(representation)
      this.#unlockedNative.delete(representation)
      this.#requestedRepresentations.delete(representation)
      this.#ownership.forgetRepresentation(representation)
      for (const [kind, fallback] of this.#fallbacks)
        if (fallback.representation === representation) this.#fallbacks.delete(kind)
      for (const key of this.#challengeAttempts.keys())
        if (key.startsWith(`${representation}:`)) this.#challengeAttempts.delete(key)
      const affinity = this.session.get().affinity
      if (affinity?.representation === representation && affinity.type !== 'catalog-generated')
        this.session.setAffinity(null)
    }
    return this.#plans.get(representation)
  }

  #planPlayerFallback(candidate: CatalogCandidate | NativeCandidate): RouteDecision {
    const decision: RouteDecision = {
      action: 'rewrite',
      id: this.#nextId(),
      reason: 'player-fallback',
      routeType: candidate.type,
      host: candidate.host,
      candidate,
      ranking: [],
    }
    this.session.noteDecision(decision.id)
    this.#emit({ type: 'route-planned', at: this.clock.now(), decision })
    return decision
  }

  #saveAppliedPlan(
    decision: RouteDecision,
    context: RouteIdentity | null,
    streamKey: string | null,
  ): void {
    this.#remember(decision.id)
    // Only requestStarted can reserve a capacity proposal. A callback may already have superseded it.
    if (temporaryRoute(decision.reason)) return
    if (context) {
      this.#savePlan(context.representation, decision)
      this.#requestedRepresentations.add(context.representation)
    } else if (streamKey) {
      this.#streamPlans.set(streamKey, decision)
      while (this.#streamPlans.size > 192)
        this.#streamPlans.delete(this.#streamPlans.keys().next().value as string)
    }
  }

  #savePlan(representation: RepresentationId, decision: RouteDecision): void {
    this.#currentPlan(representation)
    const identity = this.vault.identity(representation)
    if (!identity) return
    if (this.#plans.get(representation) !== decision)
      this.#planRevisions.set(representation, ++this.#routeSerial)
    this.#plans.set(representation, decision)
    this.#planIdentities.set(representation, identity)
    if (decision.action === 'block') this.#checkIsolation(identity)
  }

  #nextId(): DecisionId {
    return decisionId(`decision-${++this.#serial}`)
  }
  #incompatible(url: string, host: string): boolean {
    const key = mediaIdentity(url)
    return !!key && (this.#startupIncompatible.get(key)?.has(host) ?? false)
  }
  #markIncompatible(url: string, host: string): void {
    const key = mediaIdentity(url)
    if (!key) return
    this.#markIncompatibleKey(key, host)
  }
  #markIncompatibleKey(key: string, host: string): void {
    const hosts = this.#startupIncompatible.get(key) ?? new Set<string>()
    hosts.add(host)
    this.#startupIncompatible.set(key, hosts)
    while (this.#startupIncompatible.size > 256)
      this.#startupIncompatible.delete(this.#startupIncompatible.keys().next().value as string)
  }
  #remember(id: DecisionId): void {
    this.#decisionPolicies.set(id, this.#policyRevision)
    while (this.#decisionPolicies.size > 256)
      this.#decisionPolicies.delete(this.#decisionPolicies.keys().next().value as DecisionId)
  }
  #emit(event: DomainEvent): void {
    for (const listener of this.#listeners) listener(event)
  }
  #measurementId(work: object, kind: 'startup' | 'challenge'): string {
    let id = this.#measurementIds.get(work)
    if (!id) {
      this.#networkWork?.add(work)
      id = this.ids.next(kind)
      this.#measurementIds.set(work, id)
    }
    return id
  }
}
