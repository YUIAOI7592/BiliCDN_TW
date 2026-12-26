import { TRUSTED_CATALOG } from '../../domain/catalog.ts'
import { catalogCandidates } from '../../domain/route-policy.ts'
import { mediaIdentity, parseMediaUrl, replaceUrlHost } from '../../domain/url-policy.ts'
import { type MediaKind } from '../../domain/model.ts'
import {
  type RouteCandidate,
  type RouteIdentity,
  type RouteType,
} from '../../domain/route-model.ts'
import { type VaultCandidates } from '../../state/vault-contracts.ts'
import { type StartupSource } from './route-contracts.ts'
import { type RoutingPolicyReader } from './routing-ports.ts'

interface StartupAssemblyInput {
  readonly policy: RoutingPolicyReader
  readonly context: RouteIdentity
  readonly parsed: NonNullable<ReturnType<typeof parseMediaUrl>>
  readonly source: string
  readonly catalogCursor: number
}

// Admission is lazy. Only the final ranking needs throughput or a probe budget.
export function* startupCandidates(input: StartupAssemblyInput): Generator<StartupSource> {
  const { policy, context, parsed, source, catalogCursor } = input
  const seen = new Set<string>()
  const add = (
    host: string,
    type: RouteType,
    candidateUrl: string,
    original: boolean,
  ): StartupSource | null => {
    if (
      seen.has(host) ||
      policy.hardRestriction(host, context.kind) ||
      policy.vault.isInvalid(context.representation, host)
    )
      return null
    const checked = parseMediaUrl(candidateUrl)
    if (!checked || checked.kind !== 'normal' || checked.host !== host) return null
    if (policy.incompatible(candidateUrl, host)) return null
    seen.add(host)
    return { host, type, url: candidateUrl, original, context }
  }
  if (!policy.isCatalogOnly()) {
    const originalOnly = policy.hostLocked(mediaIdentity(source))
    if (originalOnly && parsed.url.href !== policy.vault.rootUrl(context.representation)) return
    const original = add(parsed.host, 'root-original', parsed.url.href, true)
    if (original) yield original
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
          break
        }
      }
    }
  }
  const catalog = TRUSTED_CATALOG.filter((host) => !policy.hardRestriction(host, context.kind))
  for (let offset = 0; offset < catalog.length; offset++) {
    const host = catalog[(catalogCursor + offset) % catalog.length]
    if (!host) continue
    const generated = replaceUrlHost(source, host)
    if (!generated) continue
    const candidate = add(host, 'catalog-generated', generated, false)
    if (candidate) yield candidate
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
