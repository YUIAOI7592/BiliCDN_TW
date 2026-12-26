import { challengeOnce } from '../../support/challenge.ts'
import { CatalogSettingsStore } from '../../support/catalog-settings.ts'
import { createRuntimeIds } from '../../../src-v2/platform/runtime-ids.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { type TestContext } from 'node:test'
import { decisionId, requestId } from '../../../src-v2/domain/model.ts'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { SignedRouteVault } from '../../../src-v2/state/signed-route-vault.ts'
import { RestrictionStore } from '../../../src-v2/state/restriction-store.ts'
import { EvidenceStore } from '../../../src-v2/state/evidence-store.ts'
import { SessionStore } from '../../../src-v2/state/session-store.ts'
import { RouteCoordinator } from '../../../src-v2/application/routing/route-coordinator.ts'
import { FakeStorage } from '../../support/storage.ts'
import { testScope } from '../../support/scope.ts'
import { dash, fixture, media } from './routing-fixture.ts'
import {
  createStallEvidenceResources,
  createStartupVaultResources,
} from './application-resources.ts'

async function startupFixture(t: TestContext) {
  const scope = testScope(t),
    now = 2_000_000_000_000
  const block3 = createStartupVaultResources()
  const { startupVault, startupGeneration, startupSession } = block3
  startupVault.reset(startupGeneration.generation, startupGeneration.epoch)
  const startupRoot = 'https://upos-sz-mirrorali.bilivideo.com/upgcxcode/startup/video.m4s?k=1'
  const startupRep = startupVault.register({
    generation: startupGeneration.generation,
    epoch: startupGeneration.epoch,
    kind: 'video',
    key: 'startup:80',
    height: 1080,
    codec: 'av1',
    bandwidth: 3_000_000,
    urls: [startupRoot],
    source: 'trusted-api',
  })
  const block2 = createStallEvidenceResources(now, scope)
  const { stallSettings, stallRestrictions, stallEvidence } = block2
  await stallSettings.update({ considerNativeSources: true })
  const stallRoutes = new RouteCoordinator(
    { now: () => block2.stallNow, monotonicNow: () => block2.stallNow },
    startupSession,
    stallSettings,
    stallRestrictions,
    stallEvidence,
    startupVault,
    createRuntimeIds(),
  )
  return {
    stallEvidence,
    get stallNow() {
      return block2.stallNow
    },
    stallRestrictions,
    stallRoutes,
    startupSession,
    startupGeneration,
    startupRep,
    startupRoot,
    startupVault,
  }
}

async function checkCatalogHostSignedBackupCompetesAsItsOwnExactNativeURL(
  t: TestContext,
): Promise<void> {
  const base = await startupFixture(t)

  assert.ok(base.startupRep, 'startup behavior requires its registered representation')
  {
    const exactCatalogBackup = `https://${TRUSTED_CATALOG[0]}/upgcxcode/startup/video.m4s?k=backup-exact`
    base.startupVault.register({
      generation: base.startupGeneration.generation,
      epoch: base.startupGeneration.epoch,
      kind: 'video',
      key: 'startup:80',
      height: 1080,
      codec: 'av1',
      bandwidth: 3_000_000,
      urls: [exactCatalogBackup],
      source: 'trusted-api',
    })
    const signedBackup = base.stallRoutes
      .startupOptions(base.startupRoot)
      ?.candidates.find((candidate) => candidate.host === TRUSTED_CATALOG[0])
    assert.strictEqual(
      signedBackup?.type,
      'native-signed',
      'Catalog-host signed backup competes as its own exact Native URL',
    )
    assert.strictEqual(
      signedBackup?.url,
      exactCatalogBackup,
      'signed backup retains its original query instead of synthesizing a URL',
    )
    assert.ok(signedBackup)
    for (const status of [404, 410]) {
      base.stallRoutes.noteStartupProbeResult(signedBackup, status)
      const stillSigned = base.stallRoutes
        .startupOptions(base.startupRoot)
        ?.candidates.find((candidate) => candidate.url === exactCatalogBackup)
      assert.equal(
        stillSigned?.type,
        'native-signed',
        `Native ${status} leaves the signed route eligible`,
      )
    }
    const incompatibleCatalog = base.stallRoutes
      .startupOptions(base.startupRoot)
      ?.candidates.find((candidate) => candidate.type === 'catalog-generated')
    assert.ok(incompatibleCatalog, 'startup behavior requires a Catalog candidate')
    {
      base.stallRoutes.noteStartupProbeResult(incompatibleCatalog, 403)
      const remaining = base.stallRoutes.startupOptions(base.startupRoot)
      assert.ok(remaining && remaining.candidates.length > 0, 'other startup candidates remain')
      assert.ok(
        !remaining.candidates.some((candidate) => candidate.host === incompatibleCatalog.host),
        'Catalog 403 excludes only this stream-host pairing from startup fallback',
      )
      await base.stallEvidence.record(incompatibleCatalog.host, 'video', {
        requestId: 'prior-fast-stream',
        at: base.stallNow,
        source: 'transport',
        outcome: 'success',
        throughputMbps: 100,
        ttfbMs: 10,
        failureKind: null,
      })
      const laterChoice = base.stallRoutes.plan(
        base.startupRep,
        { kind: 'video', requiredMbps: 8, highDemand: false },
        'new-epoch',
      )
      assert.ok(laterChoice.host, 'a different legal route is still selected')
      assert.ok(
        laterChoice.host !== incompatibleCatalog.host,
        'this-stream 403 remains ineligible at a later route ranking boundary despite global speed evidence',
      )
    }
    const unmatchedStartup = base.stallRoutes.apply(
      'https://upos-sz-mirrorali.bilivideo.com/upgcxcode/startup/unmatched.m4s?k=1',
    )
    assert.strictEqual(
      unmatchedStartup.decision.action,
      'pass',
      'unattributed first media request never blindly rewrites to first Catalog',
    )
    const initial = base.stallRoutes.apply(base.startupRoot)
    const fallback = base.stallRoutes.recoverStartup(
      base.startupRep,
      { kind: 'video', requiredMbps: 8, highDemand: false },
      initial.decision.host ?? '',
      [],
    )
    assert.ok(
      fallback && fallback.host !== initial.decision.host,
      'unconfirmed startup stall commits a different legal host',
    )
    assert.strictEqual(
      base.stallRoutes.apply(base.startupRoot).decision.host,
      fallback?.host,
      'next startup request uses committed fallback',
    )
    const firstFairProbe = challengeOnce(base.stallRoutes, base.startupRep, false)
    const secondFairProbe = challengeOnce(base.stallRoutes, base.startupRep, false)
    assert.ok(
      firstFairProbe &&
        secondFairProbe &&
        firstFairProbe.decision.host !== secondFairProbe.decision.host,
      'failed or unmeasured challenger is not selected again in the same round',
    )
    await base.stallRoutes.recordChallenge(firstFairProbe, 0, 100, 50, 'failure', null)
    assert.strictEqual(
      base.startupSession.get().affinity,
      null,
      'active probe failure does not change playback affinity',
    )
    const plannedFallback = base.stallRoutes.snapshot().fallback.video
    assert.strictEqual(
      plannedFallback?.stage,
      'planned',
      'fallback plan is not reported as a sent request',
    )
    const nextFallback = base.stallRoutes.apply(base.startupRoot)
    assert.ok(
      nextFallback.url && nextFallback.decision.host === fallback?.host,
      'fallback remains legal for the next request',
    )
    const fallbackRequest = {
      routePolicyRevision: base.stallRoutes.policyRevision(),
      requestId: requestId('fallback-next'),
      generation: base.startupGeneration.generation,
      epoch: base.startupGeneration.epoch,
      decisionId: nextFallback.decision.id,
      representation: base.startupRep,
      kind: 'video' as const,
      attributionStatus: 'matched' as const,
      attributionSource: 'exact' as const,
      routeType: nextFallback.decision.routeType,
      originalHost: 'upos-sz-mirrorali.bilivideo.com',
      targetHost: fallback!.host!,
      sourceHost: 'upos-sz-mirrorali.bilivideo.com',
      playurlHostChanged: false,
      playurlOutput: null,
      hostChanged: true,
      startedAt: base.stallNow,
    }
    base.stallRoutes.requestStarted({
      ...fallbackRequest,
      requestId: requestId('unrelated-same-host'),
      decisionId: decisionId('unrelated'),
    })
    assert.strictEqual(
      base.stallRoutes.snapshot().fallback.video?.stage,
      'planned',
      'a same-host request from another decision cannot impersonate the submitted fallback',
    )
    base.stallRoutes.requestStarted(fallbackRequest)
    assert.strictEqual(
      base.stallRoutes.snapshot().fallback.video?.stage,
      'entered-hook',
      'fallback entering the hook is distinct from observed completion',
    )
    await base.stallRoutes.observe({
      request: fallbackRequest,
      generation: base.startupGeneration.generation,
      epoch: base.startupGeneration.epoch,
      decisionId: fallbackRequest.decisionId,
      representation: base.startupRep,
      kind: 'video',
      routeType: nextFallback.decision.routeType,
      originalHost: fallbackRequest.originalHost,
      targetHost: fallbackRequest.targetHost,
      finalHost: fallbackRequest.targetHost,
      streamKey: nextFallback.streamKey,
      status: 206,
      bytes: 100_000,
      ttfbMs: 20,
      elapsedMs: 250,
      completedAt: base.stallNow + 250,
      outcome: 'success',
    })
    assert.strictEqual(
      base.stallRoutes.snapshot().fallback.video?.stage,
      'response-observed',
      'fallback is observed only after its own transport response',
    )
    for (const host of TRUSTED_CATALOG)
      await base.stallRestrictions.add({
        host,
        type: 'black',
        kind: 'all',
        reason: 'no-route',
        expireAt: base.stallNow + 60_000,
      })
    const noAlternate = base.stallRoutes.recover(
      base.startupRep,
      { kind: 'video', requiredMbps: 8, highDemand: false },
      'verified-failure',
      fallback!.host,
    )
    assert.strictEqual(
      noAlternate.action,
      'block',
      'all forbidden alternatives yield a blocked recovery decision',
    )
    assert.strictEqual(
      base.stallRoutes.snapshot().fallback.video,
      undefined,
      'no legal fallback clears an older submitted fallback instead of presenting it as current',
    )
  }
}

async function checkACatalogURLCanBeCheckedForThisStream7(t: TestContext): Promise<void> {
  const now = 2_000_000_000_000,
    base = { scope: testScope(t), now, clock: { now: () => now } }

  const incompatibleSession = new SessionStore(),
    incompatibleState = incompatibleSession.beginGeneration(false)
  const incompatibleVault = new SignedRouteVault()
  incompatibleVault.reset(incompatibleState.generation, incompatibleState.epoch)
  const incompatibleRoot =
    'https://upos-sz-mirrorali.bilivideo.com/upgcxcode/incompatible/segment.m4s?sig=clip'
  const incompatibleRep = incompatibleVault.register({
    generation: incompatibleState.generation,
    epoch: incompatibleState.epoch,
    kind: 'video',
    key: 'incompatible:80',
    height: 1080,
    codec: 'av1',
    bandwidth: 2_000_000,
    urls: [incompatibleRoot],
    source: 'trusted-api',
  })
  const incompatibleRoutes = new RouteCoordinator(
    base.clock,
    incompatibleSession,
    base.scope.own(new CatalogSettingsStore(new FakeStorage(), () => base.now)),
    base.scope.own(new RestrictionStore(new FakeStorage(), () => base.now)),
    base.scope.own(new EvidenceStore(new FakeStorage(), () => base.now)),
    incompatibleVault,
    createRuntimeIds(),
  )

  assert.ok(incompatibleRep, 'Catalog incompatibility behavior requires its representation')
  {
    const badCatalog = incompatibleRoutes
      .startupOptions(incompatibleRoot)
      ?.candidates.find((candidate) => candidate.type === 'catalog-generated')
    assert.ok(badCatalog, 'a Catalog URL can be checked for this stream')
    incompatibleRoutes.commitStartupChoice(
      incompatibleRoot,
      badCatalog ?? null,
      'startup-preflight',
    )
    const failed = incompatibleRoutes.apply(incompatibleRoot)
    assert.strictEqual(
      failed.decision.host,
      badCatalog?.host,
      'first media request uses the tested Catalog host',
    )
    await incompatibleRoutes.observe({
      generation: incompatibleState.generation,
      epoch: incompatibleState.epoch,
      decisionId: failed.decision.id,
      representation: incompatibleRep,
      kind: 'video',
      routeType: 'catalog-generated',
      originalHost: new URL(incompatibleRoot).host,
      targetHost: badCatalog!.host,
      finalHost: badCatalog!.host,
      streamKey: failed.streamKey,
      status: 403,
      bytes: 0,
      ttfbMs: 40,
      elapsedMs: 100,
      completedAt: base.now + 100,
      outcome: 'failure',
      responseUrlMatchesRequest: true,
    })
    const after403 = incompatibleRoutes.apply(incompatibleRoot)
    assert.ok(
      after403.url && after403.decision.host !== badCatalog?.host,
      'a per-stream Catalog 403 permits the next request to use a different legal host',
    )
    assert.strictEqual(
      after403.decision.host,
      incompatibleRoutes.snapshot().fallback.video?.plannedHost,
      'Catalog incompatibility fallback plan is actually used by the next request',
    )
  }
}

test(
  'Catalog-host signed backup competes as its own exact Native URL [5]',
  { timeout: 5000 },
  async (t) => {
    await checkCatalogHostSignedBackupCompetesAsItsOwnExactNativeURL(t)
  },
)

test('a Catalog URL can be checked for this stream [7]', { timeout: 5000 }, async (t) => {
  await checkACatalogURLCanBeCheckedForThisStream7(t)
})

for (const boundary of ['generation', 'epoch', 'authority'] as const)
  test(`late startup Catalog status cannot exclude a resource after ${boundary} changes`, (t) => {
    const f = fixture(testScope(t))
    const url = media('startup-status-owner', 'v.m4s')
    assert.equal(f.adapter.transform(dash(url)).accepted, true)
    const stale = f.routes.startupOptions(url)?.candidates[0]
    assert.ok(stale && stale.type === 'catalog-generated')

    const fresh = dash(url)
    if (boundary === 'authority') {
      fresh.data.dash.video[0]!.backup_url.push(media('startup-status-owner', 'backup.m4s'))
    } else {
      const state = boundary === 'generation' ? f.session.beginGeneration() : f.session.beginEpoch()
      f.vault.reset(state.generation, state.epoch)
      f.routes.resetEpoch()
    }
    assert.equal(f.adapter.transform(fresh).accepted, true)
    assert.equal(f.vault.isCurrentIdentity(stale.context), false)
    for (const status of [403, 404, 410]) {
      f.routes.noteStartupProbeResult(stale, status)
      assert.ok(f.routes.startupOptions(url)?.candidates.some((row) => row.host === stale.host))
    }
  })

for (const status of [404, 410])
  test(`startup Catalog ${status} excludes a healthy challenge only for the missing resource`, (t) => {
    const f = fixture(testScope(t))
    const current = media('startup-challenge', 'current.m4s')
    const other = media('startup-challenge', 'other.m4s')
    const body = dash(current)
    body.data.dash.video.push({ ...body.data.dash.video[0]!, id: 120, base_url: other })
    assert.equal(f.adapter.transform(body).accepted, true)
    const candidate = f.routes.startupOptions(current)?.candidates[0]
    const otherContext = f.vault.contextForUrl(other)
    assert.ok(candidate && candidate.type === 'catalog-generated')
    assert.ok(otherContext)
    assert.notEqual(candidate.context.representation, otherContext.representation)
    const excluded = new Set<string>(TRUSTED_CATALOG.filter((host) => host !== candidate.host))
    const propose = (representation: typeof otherContext.representation) =>
      f.routes.proposeChallenge(representation, false, excluded)
    assert.equal(propose(candidate.context.representation)?.candidate.host, candidate.host)
    assert.equal(propose(otherContext.representation)?.candidate.host, candidate.host)

    f.routes.noteStartupProbeResult(candidate, status)
    assert.equal(propose(candidate.context.representation), null)
    assert.equal(propose(otherContext.representation)?.candidate.host, candidate.host)
  })
