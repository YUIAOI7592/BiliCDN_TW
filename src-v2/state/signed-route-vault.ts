import { TRUSTED_CATALOG } from '../domain/catalog.ts'
import { declaredFrameRate } from '../domain/frame-rate.ts'
import { parseMediaUrl, replaceUrlHost } from '../domain/url-policy.ts'
import { admitSources, MAX_EXACT_SOURCES } from '../domain/source-admission.ts'
import {
  representationId,
  signedRouteHandle,
  type EpochId,
  type GenerationId,
  type RepresentationId,
  type SignedRouteHandle,
  type DecisionId,
  type MediaKind,
} from '../domain/model.ts'
import { type RouteIdentity } from '../domain/route-model.ts'
import {
  type OutputRole,
  type RegisterRepresentationInput,
  type VaultCandidates,
  type VaultGroupSnapshot,
  type VaultMatch,
  type SignedRouteVaultPort,
} from './vault-contracts.ts'
const MAX_VIDEO_GROUPS = 128
const MAX_AUDIO_GROUPS = 64
const MAX_URLS_PER_GROUP = MAX_EXACT_SOURCES
const MAX_URL_CHARS = 1024 * 1024
const catalogSource = (raw: string, standardOnly: boolean): boolean => {
  const parsed = parseMediaUrl(raw)
  if (!parsed?.replaceable || (parsed.kind !== 'normal' && parsed.kind !== 'pcdn')) return false
  if (
    standardOnly &&
    (parsed.kind !== 'normal' ||
      parsed.url.protocol !== 'https:' ||
      parsed.url.username ||
      parsed.url.password ||
      parsed.url.port)
  )
    return false
  const generated = replaceUrlHost(parsed.url.href, TRUSTED_CATALOG[0])
  const target = generated ? parseMediaUrl(generated) : null
  return target?.kind === 'normal' && target.host === TRUSTED_CATALOG[0]
}

interface StoredRoute {
  readonly handle: SignedRouteHandle
  readonly host: string
  readonly url: string
  readonly order: number
  readonly activelyExplorable: boolean
  readonly selectable: boolean
}
interface Group {
  readonly mpdRevision?: number
  readonly frameRate?: number
  readonly identity: RouteIdentity
  readonly catalogHandle: SignedRouteHandle | null
  readonly height: number
  readonly codec: string
  readonly bandwidth: number
  readonly source: RegisterRepresentationInput['source']
  readonly routes: readonly StoredRoute[]
}
export class SignedRouteVault implements SignedRouteVaultPort {
  #generation: GenerationId | null = null
  #epoch: EpochId | null = null
  #groups = new Map<RepresentationId, Group>()
  #byKey = new Map<string, RepresentationId>()
  #byUrl = new Map<string, Set<RepresentationId>>()
  #aliases = new Map<string, Set<RepresentationId>>()
  #byPath = new Map<string, Set<RepresentationId>>()
  #handles = new Map<
    SignedRouteHandle,
    { readonly representation: RepresentationId; readonly url: string; totalBytes?: number }
  >()
  #invalid = new Map<RepresentationId, Set<string>>()
  // A collision discards roles. Keep only owners until a unique fresh output is recorded.
  #outputs = new Map<string, OutputRole | Set<RepresentationId>>()
  #urlChars = 0
  #serial = 0
  #handleSerial = 0
  #authoritySerial = 0

  reset(generation: GenerationId, epoch: EpochId): void {
    this.#generation = generation
    this.#outputs.clear()
    this.#epoch = epoch
    this.#groups.clear()
    this.#byKey.clear()
    this.#byUrl.clear()
    this.#aliases.clear()
    this.#byPath.clear()
    this.#handles.clear()
    this.#invalid.clear()
    this.#urlChars = 0
    this.#serial = 0
    this.#handleSerial = 0
    this.#authoritySerial = 0
  }

  registeredRepresentation(
    kind: MediaKind,
    key: string,
    codec: string,
    height: number,
  ): RepresentationId | null {
    return this.#byKey.get(`${kind}:${key}:${codec}:${height}`) ?? null
  }

  register(input: RegisterRepresentationInput): RepresentationId | null {
    if (input.generation !== this.#generation || input.epoch !== this.#epoch) return null
    const key = `${input.kind}:${input.key}:${input.codec}:${input.height}`
    const priorId = this.#byKey.get(key),
      prior = priorId ? this.#groups.get(priorId) : undefined
    if (prior?.source === 'trusted-api' && input.source !== 'trusted-api') return priorId ?? null
    if (prior?.mpdRevision && (input.source === 'page-hint' || input.source === 'transport'))
      return priorId ?? null
    const admittedSources = admitSources(input.urls, input.source === 'trusted-api')
    const sharedExact = new Set<RepresentationId>()
    for (const route of admittedSources) {
      for (const rep of this.#byUrl.get(route.url) ?? []) {
        if (this.#groups.get(rep)?.identity.kind === input.kind) sharedExact.add(rep)
      }
    }
    if (input.source !== 'trusted-api') {
      const authoritative = [...sharedExact].filter(
        (rep) => this.#groups.get(rep)?.source === 'trusted-api',
      )
      if (authoritative.length)
        return authoritative.length === 1 ? (authoritative[0] ?? null) : null
    } else {
      // A trusted API URL takes exact-URL attribution away from provisional groups,
      // even when a page hint supplied a different representation key.
      for (const rep of sharedExact) {
        if (rep === priorId || this.#groups.get(rep)?.source === 'trusted-api') continue
        this.#dropGroup(rep)
      }
    }
    const admitted = admittedSources.map((route) => route.url)
    const refresh =
      !!prior &&
      input.source === 'trusted-api' &&
      prior.source === 'trusted-api' &&
      input.refreshTrustedSources === true
    const refreshed =
      refresh &&
      (admitted.length !== prior.routes.length ||
        admitted.some((url) => !prior.routes.some((route) => route.url === url)))
    const promoted = !!prior && input.source === 'trusted-api' && prior.source !== 'trusted-api'
    // Each observed video list is a bounded snapshot. Never accumulate old signatures
    // or grant a same-key page hint a place in the current player inventory.
    const playerVideo = input.source === 'player-mpd' && input.kind === 'video'
    if (
      playerVideo &&
      prior?.mpdRevision &&
      admittedSources[0]?.rawIndex === 0 &&
      prior.bandwidth === input.bandwidth &&
      prior.frameRate === declaredFrameRate(input.frameRate) &&
      admitted.length === prior.routes.length &&
      admitted.every((url, index) => prior.routes[index]?.url === url)
    )
      return priorId ?? null
    const replaced = promoted || refreshed || (playerVideo && !!prior)
    const cap = input.kind === 'video' ? MAX_VIDEO_GROUPS : MAX_AUDIO_GROUPS
    if (
      !prior &&
      [...this.#groups.values()].filter((group) => group.identity.kind === input.kind).length >= cap
    )
      return null
    const rep = priorId ?? representationId(`${input.kind}:group-${++this.#serial}`)
    if (replaced && priorId && prior) {
      this.#revokeGroupRoutes(priorId, prior)
      // A provisional URL's failure cannot invalidate a newly authoritative exact URL.
      if (!playerVideo) this.#invalid.delete(priorId)
    }
    const routes: StoredRoute[] = replaced
      ? []
      : refresh
        ? admitted.map((url, order) =>
            Object.freeze({ ...prior.routes.find((route) => route.url === url)!, order }),
          )
        : [...(prior?.routes ?? [])]
    for (const source of admittedSources) {
      if (this.#urlChars + source.url.length > MAX_URL_CHARS) continue
      if (routes.some((route) => route.url === source.url)) continue
      if (routes.length >= MAX_URLS_PER_GROUP) {
        this.registerAlias(rep, source.url)
        continue
      }
      const handle = signedRouteHandle(`route:${rep}:${++this.#handleSerial}`)
      routes.push(
        Object.freeze({
          handle,
          host: source.host,
          url: source.url,
          order: routes.length,
          activelyExplorable: source.activelyExplorable,
          selectable: source.selectable,
        }),
      )
      this.#handles.set(handle, { representation: rep, url: source.url })
      this.#index(this.#byUrl, source.url, rep)
      if (source.selectable) this.#index(this.#byPath, new URL(source.url).pathname, rep)
      this.#urlChars += source.url.length
    }
    if (!routes.length) {
      if (replaced) {
        this.#groups.delete(rep)
        this.#byKey.delete(key)
        this.#invalid.delete(rep)
      }
      return null
    }
    this.#byKey.set(key, rep)
    const identity: RouteIdentity =
      !replaced && prior
        ? prior.identity
        : Object.freeze({
            generation: input.generation,
            epoch: input.epoch,
            representation: rep,
            kind: input.kind,
            authorityRevision: ++this.#authoritySerial,
          })
    const mpd =
      playerVideo &&
      admittedSources[0]?.rawIndex === 0 &&
      admittedSources[0].url === routes[0]?.url &&
      routes[0]?.selectable &&
      Number.isSafeInteger(input.height) &&
      input.height > 0 &&
      ['avc', 'av1', 'hevc'].includes(input.codec)
    // The declared DASH primary can itself have been rejected. Select only
    // from admitted routes and retire the handle with this source snapshot.
    const opaqueDash =
      input.source === 'trusted-api' &&
      input.codec !== 'mp4' &&
      input.codec !== 'flv' &&
      parseMediaUrl(input.urls[0] ?? '')?.kind === 'unknown'
    this.#groups.set(
      rep,
      Object.freeze({
        identity,
        catalogHandle: routes.find((route) => catalogSource(route.url, opaqueDash))?.handle ?? null,
        ...(mpd ? { mpdRevision: identity.authorityRevision } : {}),
        height: input.height,
        codec: input.codec.slice(0, 48),
        bandwidth: input.bandwidth,
        ...(declaredFrameRate(input.frameRate) !== undefined
          ? { frameRate: declaredFrameRate(input.frameRate)! }
          : {}),
        source: prior?.source === 'trusted-api' ? prior.source : input.source,
        routes: Object.freeze(routes),
      }),
    )
    return rep
  }

  source(representation: RepresentationId): RegisterRepresentationInput['source'] | null {
    return this.#groups.get(representation)?.source ?? null
  }

  retainPlayerManifest(current?: ReadonlySet<RepresentationId>): void {
    for (const [rep, group] of this.#groups) {
      if (
        group.source !== 'player-mpd' ||
        group.identity.kind !== 'video' ||
        !group.routes.length ||
        current?.has(rep)
      )
        continue
      this.#revokeGroupRoutes(rep, group)
      // Keep the bounded representation slot and invalidations, not a reusable URL.
      const { mpdRevision: _retired, ...rest } = group
      this.#groups.set(
        rep,
        Object.freeze({
          ...rest,
          identity: Object.freeze({
            ...group.identity,
            authorityRevision: ++this.#authoritySerial,
          }),
          routes: Object.freeze([]),
          catalogHandle: null,
        }),
      )
    }
  }

  mpdRevision(identity: RouteIdentity): number | null {
    const group = this.#groups.get(identity.representation)
    return group?.identity === identity ? (group.mpdRevision ?? null) : null
  }

  mpdEntry(identity: RouteIdentity, url: string): ReturnType<SignedRouteVaultPort['mpdEntry']> {
    return this.mpdRevision(identity) ? this.exactEntry(identity, url) : null
  }

  exactEntry(identity: RouteIdentity, url: string): ReturnType<SignedRouteVaultPort['exactEntry']> {
    if (!this.isCurrentIdentity(identity) || this.#byUrl.get(url)?.size !== 1) return null
    if (!this.mpdRevision(identity) && this.source(identity.representation) !== 'trusted-api')
      return null
    const route = this.#groups.get(identity.representation)?.routes.find((row) => row.url === url)
    return route?.selectable
      ? Object.freeze({ handle: route.handle, role: route.order === 0 ? 'primary' : 'backup' })
      : null
  }

  isCurrentIdentity(identity: RouteIdentity): boolean {
    return (
      identity.generation === this.#generation &&
      identity.epoch === this.#epoch &&
      this.#groups.get(identity.representation)?.identity === identity
    )
  }

  #revokeGroupRoutes(representation: RepresentationId, group: Group): void {
    for (const route of group.routes) {
      this.#handles.delete(route.handle)
      this.#urlChars -= route.url.length
    }
    const remove = (index: Map<string, Set<RepresentationId>>, counted: boolean): void => {
      for (const [key, rows] of index) {
        if (!rows.delete(representation)) continue
        if (!rows.size) {
          index.delete(key)
          if (counted) this.#urlChars -= key.length
        }
      }
    }
    remove(this.#byUrl, false)
    remove(this.#byPath, false)
    remove(this.#aliases, true)
    for (const [url, row] of this.#outputs) {
      if (row instanceof Set) {
        if (!row.delete(representation) || row.size) continue
      } else if (row.representation !== representation) continue
      this.#outputs.delete(url)
      this.#urlChars -= url.length
    }
  }

  #dropGroup(representation: RepresentationId): void {
    const group = this.#groups.get(representation)
    if (!group) return
    this.#revokeGroupRoutes(representation, group)
    this.#groups.delete(representation)
    this.#invalid.delete(representation)
    for (const [key, rep] of this.#byKey) if (rep === representation) this.#byKey.delete(key)
  }

  contextForUrl(url: string): RouteIdentity | null {
    const match = this.match(url)
    return match.status === 'matched' ? match.context : null
  }

  match(url: string): VaultMatch {
    const parsed = parseMediaUrl(url)
    if (
      !parsed ||
      (parsed.kind !== 'normal' && parsed.kind !== 'unknown' && parsed.kind !== 'pcdn')
    )
      return { context: null, status: 'waiting-data', source: 'none' }
    for (const [index, source] of [
      [this.#byUrl, 'exact'],
      [this.#aliases, 'catalog-alias'],
      [this.#byPath, 'path-hint'],
    ] as const) {
      if ((parsed.kind === 'unknown' || parsed.kind === 'pcdn') && source !== 'exact') continue
      const reps = index.get(source === 'path-hint' ? parsed.url.pathname : parsed.url.href)
      if (!reps?.size) continue
      if (reps.size !== 1) return { context: null, status: 'ambiguous', source }
      const rep = [...reps][0],
        context = rep ? (this.#groups.get(rep)?.identity ?? null) : null
      return {
        context,
        status: source === 'path-hint' || parsed.kind === 'unknown' ? 'weak' : 'matched',
        source,
      }
    }
    return { context: null, status: 'waiting-data', source: 'none' }
  }

  registerAlias(rep: RepresentationId, url: string): void {
    const parsed = parseMediaUrl(url)
    if (
      !parsed ||
      parsed.kind !== 'normal' ||
      this.#aliases.size >= 1024 ||
      this.#urlChars + url.length > MAX_URL_CHARS
    )
      return
    if (!this.#aliases.has(parsed.url.href)) this.#urlChars += parsed.url.href.length
    this.#index(this.#aliases, parsed.url.href, rep)
    this.#index(this.#byPath, parsed.url.pathname, rep)
  }

  registerOutput(
    rep: RepresentationId,
    original: string,
    primary: string,
    backups: readonly string[],
    decisionId: DecisionId,
    source: 'trusted-api' | 'page-hint',
    catalogGenerated = false,
  ): void {
    const originalHost = parseMediaUrl(original)?.host ?? ''
    for (const [index, url] of [primary, ...backups].entries()) {
      const parsed = parseMediaUrl(url)
      if (!parsed) continue
      const key = parsed.url.href
      const prior = this.#outputs.get(key)
      if (!prior) {
        if (this.#outputs.size >= 1152 || this.#urlChars + key.length > MAX_URL_CHARS) continue
        this.#urlChars += key.length
      } else if (prior instanceof Set) {
        prior.add(rep)
        if (prior.size > 1) continue
      } else if (prior.representation !== rep) {
        this.#outputs.set(key, new Set([prior.representation, rep]))
        continue
      }
      this.#outputs.set(key, {
        representation: rep,
        role: index === 0 ? 'primary' : 'backup',
        hostChanged: !!originalHost && originalHost !== parsed.host,
        originalHost,
        outputHost: parsed.host,
        source,
        decisionId,
        catalogGenerated,
      })
    }
  }

  outputRole(rep: RepresentationId, url: string): Omit<OutputRole, 'representation'> | null {
    const parsed = parseMediaUrl(url),
      row = parsed ? this.#outputs.get(parsed.url.href) : null
    return row && !(row instanceof Set) && row.representation === rep
      ? {
          role: row.role,
          hostChanged: row.hostChanged,
          originalHost: row.originalHost,
          outputHost: row.outputHost,
          source: row.source,
          decisionId: row.decisionId,
          catalogGenerated: row.catalogGenerated,
        }
      : null
  }

  wasPlayerOutput(url: string): boolean {
    const parsed = parseMediaUrl(url)
    return !!parsed && this.#outputs.has(parsed.url.href)
  }

  #index(index: Map<string, Set<RepresentationId>>, key: string, rep: RepresentationId): void {
    const rows = index.get(key) ?? new Set<RepresentationId>()
    rows.add(rep)
    index.set(key, rows)
  }

  candidates(
    representation: RepresentationId,
    unlockedHosts: ReadonlySet<string>,
  ): VaultCandidates {
    const group = this.#groups.get(representation)
    if (!group) return { native: Object.freeze([]), root: null }
    const invalid = this.#invalid.get(representation) ?? new Set<string>()
    const native = group.routes
      .filter(
        (route) =>
          route.selectable &&
          !invalid.has(route.host) &&
          (route.activelyExplorable || unlockedHosts.has(route.host)),
      )
      .map((route) =>
        Object.freeze({
          type: 'native-signed' as const,
          host: route.host,
          kind: group.identity.kind,

          route: group.identity,
          handle: route.handle,
          activelyExplorable: route.activelyExplorable,
        }),
      )
    const first = group.routes.find((route) => route.selectable && !invalid.has(route.host))
    const root = first
      ? Object.freeze({
          type: 'root-original' as const,
          host: first.host,
          kind: group.identity.kind,

          route: group.identity,
          handle: first.handle,
        })
      : null
    return { native: Object.freeze(native), root }
  }

  identity(representation: RepresentationId): RouteIdentity | null {
    return this.#groups.get(representation)?.identity ?? null
  }

  hosts(representation: RepresentationId): readonly string[] {
    return Object.freeze(
      (this.#groups.get(representation)?.routes ?? []).map((route) => route.host),
    )
  }

  invalidate(representation: RepresentationId, host: string): void {
    const invalid = this.#invalid.get(representation) ?? new Set<string>()
    invalid.add(host.toLowerCase())
    this.#invalid.set(representation, invalid)
  }

  isInvalid(representation: RepresentationId, host: string): boolean {
    return this.#invalid.get(representation)?.has(host) ?? false
  }

  rootUrl(representation: RepresentationId): string | null {
    return this.#groups.get(representation)?.routes[0]?.url ?? null
  }

  catalogSourceHandle(representation: RepresentationId): SignedRouteHandle | null {
    return this.#groups.get(representation)?.catalogHandle ?? null
  }

  sourceURLs(representation: RepresentationId): readonly string[] {
    return Object.freeze((this.#groups.get(representation)?.routes ?? []).map((route) => route.url))
  }

  resolve(handle: SignedRouteHandle, identity: RouteIdentity): string | null {
    if (!this.isCurrentIdentity(identity)) return null
    const stored = this.#handles.get(handle)
    return stored?.representation === identity.representation ? stored.url : null
  }

  rangeSize(identity: RouteIdentity, handle: SignedRouteHandle): number | null {
    if (!this.resolve(handle, identity)) return null
    return this.#handles.get(handle)?.totalBytes ?? null
  }

  recordRangeSize(
    identity: RouteIdentity,
    handle: SignedRouteHandle,
    totalBytes: number | null,
  ): void {
    if (!this.resolve(handle, identity)) return
    const stored = this.#handles.get(handle)
    if (!stored) return
    if (totalBytes === null) delete stored.totalBytes
    else if (Number.isSafeInteger(totalBytes) && totalBytes > 0) stored.totalBytes = totalBytes
  }

  startupMediaKind(): import('../domain/model.ts').MediaKind | null {
    const groups = [...this.#groups.values()]
    const trusted = groups.filter((group) => group.source === 'trusted-api')
    if (trusted.some((group) => group.identity.kind === 'video')) return 'video'
    if (trusted.some((group) => group.identity.kind === 'audio')) return 'audio'
    return groups.some((group) => group.identity.kind === 'video' && group.routes.length)
      ? 'video'
      : null
  }

  groupSummary(representation: RepresentationId): VaultGroupSnapshot | null {
    const group = this.#groups.get(representation)
    return group
      ? Object.freeze({
          kind: group.identity.kind,
          height: group.height,
          codec: group.codec,
          bandwidth: group.bandwidth,
          ...(group.frameRate !== undefined ? { frameRate: group.frameRate } : {}),
          routeCount: group.routes.length,
        })
      : null
  }
}
