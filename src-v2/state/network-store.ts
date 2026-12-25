import { EVIDENCE_TTL_MS, MAX_EVIDENCE_SAMPLES, sampleTiming } from '../domain/evidence.ts'
import type { EvidenceSample, RouteEvidence } from '../domain/evidence-model.ts'
import { timingBasis } from '../domain/measurement-time.ts'
import type { StoragePort } from '../platform/storage-port.ts'

export const NETWORK_KEY = 'bilicdn.v2.network'
const GROUP_LIMIT = 4
interface Row extends Pick<RouteEvidence, 'host' | 'kind' | 'samples'> {
  // A legacy tab can clear and recreate a host without knowing about this key.
  readonly recordId: string | null
}
interface Group {
  readonly id: string
  readonly rows: readonly Row[]
}
interface StoredNetwork {
  readonly schema: 1
  readonly enabled: boolean
  // Changes only on explicit settings changes or learning resets, never on a sample.
  readonly generation: number
  readonly groups: readonly Group[]
}

const groupId = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-f]{64}$/.test(value)
const identifier = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-zA-Z0-9:_-]{1,64}$/.test(value)
export const networkHost = (host: unknown): host is string =>
  typeof host === 'string' && host.length <= 253 && /^[a-z0-9.-]+\.[a-z]{2,63}$/.test(host)
const field = (value: unknown, key: string): unknown => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
  return Object.getOwnPropertyDescriptor(value, key)?.value
}
const within = (n: unknown, max: number): n is number =>
  typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= max

function performanceSample(value: unknown, now: number): EvidenceSample | null {
  const requestId = field(value, 'requestId'),
    at = field(value, 'at'),
    source = field(value, 'source'),
    speed = field(value, 'throughputMbps'),
    wait = field(value, 'ttfbMs')
  if (
    !identifier(requestId) ||
    !within(at, now) ||
    now - at > EVIDENCE_TTL_MS ||
    field(value, 'outcome') !== 'success' ||
    (source !== 'transport' && source !== 'challenge')
  )
    return null
  const throughputMbps = within(speed, 100_000) && speed > 0 ? speed : null
  const ttfbMs = within(wait, 120_000) ? wait : null
  if (throughputMbps === null && ttfbMs === null) return null
  const basis = timingBasis(field(value, 'timingBasis'))
  return Object.freeze({
    requestId,
    at,
    source,
    outcome: 'success',
    throughputMbps,
    ttfbMs,
    failureKind: null,
    ...(sampleTiming(field(value, 'bytes'), field(value, 'elapsedMs'), ttfbMs) ?? {}),
    ...(basis ? { timingBasis: basis } : {}),
  })
}

function parse(value: unknown, now: number): StoredNetwork | null {
  if (value === null) return { schema: 1, enabled: true, generation: 0, groups: [] }
  const enabled = field(value, 'enabled'),
    generation = field(value, 'generation'),
    rawGroups = field(value, 'groups')
  if (
    field(value, 'schema') !== 1 ||
    typeof enabled !== 'boolean' ||
    !within(generation, Number.MAX_SAFE_INTEGER) ||
    !Number.isSafeInteger(generation) ||
    !Array.isArray(rawGroups) ||
    rawGroups.length > GROUP_LIMIT
  )
    return null
  const groups: Group[] = []
  for (const raw of rawGroups) {
    const id = field(raw, 'id'),
      entries = field(raw, 'rows')
    if (!groupId(id) || groups.some((group) => group.id === id) || !Array.isArray(entries)) continue
    const rows: Row[] = []
    for (const row of entries.slice(0, 96)) {
      const host = field(row, 'host'),
        kind = field(row, 'kind'),
        rawSamples = field(row, 'samples')
      const recordId = field(row, 'recordId')
      if (
        !networkHost(host) ||
        (recordId !== null && !identifier(recordId)) ||
        (kind !== 'video' && kind !== 'audio') ||
        !Array.isArray(rawSamples)
      )
        continue
      const samples = rawSamples
        .slice(-MAX_EVIDENCE_SAMPLES)
        .map((sample) => performanceSample(sample, now))
        .filter((sample): sample is EvidenceSample => sample !== null)
      if (samples.length) rows.push({ host, kind, samples, recordId })
    }
    if (rows.length) groups.push({ id, rows })
  }
  return { schema: 1, enabled, generation, groups }
}

export class NetworkStore {
  #data: StoredNetwork | null = null
  #active: string | null = null
  #revision = 0
  #disposed = false
  #listeners = new Set<(enabled: boolean) => void>()
  #revisions = new Set<() => void>()
  #stop: () => void

  constructor(
    private readonly storage: StoragePort,
    private readonly now: () => number,
  ) {
    this.#refresh()
    this.#stop = storage.listen(NETWORK_KEY, (_, remote) => {
      if (remote) this.#refresh()
    })
  }

  available(): boolean {
    return (
      !this.#disposed && !!this.storage.readResult && this.storage.sharedLockAvailable?.() === true
    )
  }

  enabled(): boolean {
    return !this.#disposed && this.#data?.enabled === true
  }

  readEnabled(): boolean | null {
    return this.#refresh()?.enabled ?? null
  }

  revision(): number {
    return this.#revision
  }

  #invalidate(): void {
    this.#revision++
    for (const listen of this.#revisions) {
      try {
        listen()
      } catch {
        /* Independent readers. */
      }
    }
  }

  select(group: string | null): boolean {
    const active = this.enabled() && groupId(group) && this.available() ? group : null
    if (this.#active !== active) {
      this.#active = active
      this.#invalidate()
    }
    return this.#active === group
  }

  subscribe(listener: (enabled: boolean) => void): () => void {
    this.#listeners.add(listener)
    return () => this.#listeners.delete(listener)
  }

  subscribeRevision(listener: () => void): () => void {
    this.#revisions.add(listener)
    return () => this.#revisions.delete(listener)
  }

  #refresh(): StoredNetwork | null {
    if (this.#disposed) return null
    let data: StoredNetwork | null = null
    try {
      const result = this.storage.readResult?.<unknown>(NETWORK_KEY, null)
      if (result?.ok) data = parse(result.value, this.now())
    } catch {
      /* An unavailable preference must not start a new lookup. */
    }
    const previous = this.#data,
      changed = previous?.enabled !== data?.enabled
    this.#data = data
    if (changed || previous?.generation !== data?.generation) {
      if (changed) this.#active = null
      this.#invalidate()
    }
    if (changed)
      for (const listen of this.#listeners) {
        try {
          listen(this.enabled())
        } catch {
          /* Independent readers. */
        }
      }
    return this.#data
  }

  #save(data: StoredNetwork): boolean {
    try {
      this.storage.set(NETWORK_KEY, data)
    } catch {
      /* A throwing write can still have committed. */
    }
    const read = this.#refresh()
    return !!read && read.generation === data.generation && read.enabled === data.enabled
  }

  async setEnabled(enabled: boolean): Promise<boolean> {
    try {
      return await this.storage.withLock('routeEvidence', () => {
        const latest = this.#refresh()
        if (!latest) return false
        if (latest.enabled === enabled) return true
        return this.#save({ ...latest, enabled, generation: latest.generation + 1 })
      })
    } catch {
      return false
    }
  }

  grouped(): boolean {
    return this.#active !== null
  }

  #rows(): readonly Row[] {
    return this.#data?.groups.find((group) => group.id === this.#active)?.rows ?? []
  }

  project(row: RouteEvidence): RouteEvidence {
    if (!this.#active) return row
    const group = this.#rows().find(
      (item) =>
        item.host === row.host &&
        item.kind === row.kind &&
        item.recordId === (row.circuitControl?.recordId ?? null),
    )
    const failures = row.samples
      .filter((sample) => sample.outcome === 'failure')
      .map((s) => (s.ttfbMs === null ? s : Object.freeze({ ...s, ttfbMs: null })))
    const samples = [...failures, ...(group?.samples ?? [])]
      .sort((a, b) => a.at - b.at)
      .slice(-MAX_EVIDENCE_SAMPLES)
    return Object.freeze({ ...row, samples: Object.freeze(samples) })
  }

  // Called only inside EvidenceStore's routeEvidence critical section. Never write
  // cached groups back after a delayed preference notification or a lost lock.
  recordLocked(row: RouteEvidence, sample: EvidenceSample, revision: number): boolean {
    const { host, kind } = row,
      recordId = row.circuitControl?.recordId ?? null
    const latest = this.#refresh(),
      id = this.#active
    if (!id || !networkHost(host) || !latest?.enabled || revision !== this.#revision) return false
    const clean = performanceSample(sample, this.now())
    if (!clean) return false
    const previous = this.#rows().find((row) => row.kind === kind && row.host === host)
    const prior = previous?.recordId === recordId ? previous.samples : []
    const samples = [...prior.filter((s) => s.requestId !== clean.requestId), clean]
      .sort((a, b) => a.at - b.at)
      .slice(-MAX_EVIDENCE_SAMPLES)
    const rows = [
      { host, kind, samples, recordId },
      ...this.#rows().filter((row) => row !== previous),
    ]
    const groups = [
      {
        id,
        rows: [
          ...rows.filter((r) => r.kind === 'video').slice(0, 64),
          ...rows.filter((r) => r.kind === 'audio').slice(0, 32),
        ],
      },
      ...latest.groups.filter((g) => g.id !== id),
    ].slice(0, GROUP_LIMIT)
    if (!this.#save({ ...latest, groups }) || revision !== this.#revision) return false
    return !!this.#rows()
      .find((row) => row.kind === kind && row.host === host && row.recordId === recordId)
      ?.samples.some(
        (s) =>
          s.requestId === clean.requestId &&
          s.at === clean.at &&
          s.throughputMbps === clean.throughputMbps &&
          s.ttfbMs === clean.ttfbMs,
      )
  }

  clearLocked(): boolean {
    const latest = this.#refresh()
    if (!latest) return false
    if (!latest.groups.length && !latest.generation) return true
    return (
      this.#save({ ...latest, groups: [], generation: latest.generation + 1 }) &&
      !this.#data?.groups.length
    )
  }

  dispose(): void {
    this.#disposed = true
    this.#stop()
    this.#listeners.clear()
    this.#revisions.clear()
    this.#active = null
    this.#data = null
  }
}
