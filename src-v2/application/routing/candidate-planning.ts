import { TRUSTED_CATALOG } from '../../domain/catalog.ts'
import { catalogCandidates } from '../../domain/route-policy.ts'
import { evidenceMetrics } from '../../domain/evidence.ts'
import { recentCapacity } from '../../domain/route-capacity.ts'
import { mediaIdentity, parseMediaUrl, replaceUrlHost } from '../../domain/url-policy.ts'
import { type Clock, type MediaKind } from '../../domain/model.ts'
import {
  type RouteCandidate,
  type RouteIdentity,
  type RouteType,
} from '../../domain/route-model.ts'
import { type VaultCandidates } from '../../state/vault-contracts.ts'
import { type StartupCandidate } from './route-contracts.ts'
import { type RoutingEvidenceReader, type RoutingPolicyReader } from './routing-ports.ts'
export interface StartupAssemblyInput {
  readonly clock: Clock
  readonly evidence: RoutingEvidenceReader
  readonly policy: RoutingPolicyReader
  readonly context: RouteIdentity
  readonly parsed: NonNullable<ReturnType<typeof parseMediaUrl>>
  readonly source: string
  readonly catalogCursor: number
  readonly limit?: number
}

// Yield each admitted candidate before reading the next one. The coordinator
// assigns its work ID at the original point, without moving the ID ledger here.
export function* startupCandidates(input: StartupAssemblyInput): Generator<StartupCandidate> {
  const { clock, evidence, policy, context, parsed, source, catalogCursor } = input
  const candidates: StartupCandidate[] = []
  const limit = Math.min(TRUSTED_CATALOG.length + 2, Math.max(1, input.limit ?? 3))
  const add = (
    host: string,
    type: RouteType,
    candidateUrl: string,
    original: boolean,
  ): StartupCandidate | null => {
    if (
      candidates.length >= limit ||
      candidates.some((candidate) => candidate.host === host) ||
      policy.hardRestriction(host, context.kind) ||
      policy.vault.isInvalid(context.representation, host)
    )
      return null
    const checked = parseMediaUrl(candidateUrl)
    if (!checked || checked.kind !== 'normal' || checked.host !== host) return null
    if (policy.incompatible(candidateUrl, host)) return null
    const prior = evidence.get(host, context.kind)
    const metrics = evidenceMetrics(prior, clock.now())
    const cachedSafeMbps =
      type === 'catalog-generated' && recentCapacity(metrics) ? metrics.safeThroughputMbps : null
    return { host, type, url: candidateUrl, original, cachedSafeMbps, context }
  }
  if (!policy.isCatalogOnly()) {
    const originalOnly = policy.hostLocked(mediaIdentity(source))
    if (originalOnly && parsed.url.href !== policy.vault.rootUrl(context.representation)) return
    const original = add(parsed.host, 'root-original', parsed.url.href, true)
    if (original) {
      yield original
      candidates.push(original)
    }
    if (originalOnly) return
    const native = policy.vault.candidates(
      context.representation,
      policy.unlockedNative(context.representation),
    ).native
    for (const route of native) {
      const exact = policy.vault.resolve(route.handle, context)
      if (exact && route.host !== parsed.host) {
        const candidate = add(route.host, 'native-signed', exact, false)
        if (candidate) {
          yield candidate
          candidates.push(candidate)
          break
        }
      }
    }
  }
  const catalog = TRUSTED_CATALOG.filter((host) => !policy.hardRestriction(host, context.kind))
  for (let offset = 0; offset < catalog.length && candidates.length < limit; offset++) {
    const host = catalog[(catalogCursor + offset) % catalog.length]
    if (!host) continue
    const generated = replaceUrlHost(source, host)
    if (!generated) continue
    const candidate = add(host, 'catalog-generated', generated, false)
    if (candidate) {
      yield candidate
      candidates.push(candidate)
    }
  }
}

export function selectionCandidates(
  context: RouteIdentity,
  root: string,
  routes: VaultCandidates,
  policy: RoutingPolicyReader,
): RouteCandidate[] {
  const { vault } = policy
  if (policy.hostLocked(mediaIdentity(root))) {
    // Vault candidates can start with a backup when the original host is invalid.
    const primary = routes.root
    if (
      !primary?.handle ||
      vault.resolve(primary.handle, context) !== root ||
      policy.incompatible(root, primary.host)
    )
      return []
    return [primary]
  }
  const catalog = catalogCandidates(context.kind).filter(
    (candidate) =>
      !vault.isInvalid(context.representation, candidate.host) &&
      !policy.incompatible(root, candidate.host),
  )
  return policy.isCatalogOnly()
    ? catalog
    : [...(routes.root ? [routes.root] : []), ...routes.native, ...catalog]
}

export function challengerCandidates(
  kind: MediaKind,
  native: VaultCandidates['native'],
  preferNative: boolean,
  catalogCursor: number,
) {
  const catalog = catalogCandidates(kind)
  const rotated = [
    ...catalog.slice(catalogCursor % catalog.length),
    ...catalog.slice(0, catalogCursor % catalog.length),
  ]
  return preferNative ? [...native, ...rotated] : [...rotated, ...native]
}
