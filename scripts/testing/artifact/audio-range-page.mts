import assert from 'node:assert/strict'
import { ArtifactPage, type Artifact, type ModelXhr } from './fixture.mts'
import { alternative, api, catalogOverrides, evidence, first } from './transport-page.mts'

export const total = 13_449_406
export const small = 'bytes=500000-545436'
export const large = 'bytes=500000-579999'
const nativeA = 'upos-hz-mirrorakam.akamaized.net'
const nativeB = 'upos-other.akamaized.net'
export type Mode = 'Native' | 'Catalog'
type RangeFixture = Awaited<ReturnType<typeof configure>>
interface Sample {
  outcome: string
  throughputMbps: number | null
  failureKind: string | null
}

export function samples(page: ArtifactPage, host: string, kind = 'audio'): readonly Sample[] {
  const stored = page.memory.get(evidence) as
    { records: Record<string, { samples: Sample[] }> } | undefined
  return stored?.records[kind + ':' + host]?.samples ?? []
}

async function configure(page: ArtifactPage, artifact: Artifact, mode: Mode, backup: boolean) {
  const catalog = mode === 'Catalog'
  const a = catalog ? first : nativeA,
    b = catalog ? alternative : nativeB
  const original = page.mediaUrl('audio', nativeA)
  const nativeBackup = page.mediaUrl('audio', nativeB) + '?fixture=authorized-backup'
  type Entries = { base_url: string; backup_url: string[] }[]
  const manifest = page.manifest() as { audio: Entries; video: Entries }
  manifest.audio[0]!.base_url = original
  manifest.audio[0]!.backup_url = backup ? [nativeBackup] : []
  manifest.video[0]!.base_url = page.mediaUrl('video', nativeA)
  manifest.video[0]!.backup_url = backup ? [page.mediaUrl('video', nativeB)] : []
  page.remoteSettings({
    considerNativeSources: !catalog,
    earlyRetryEnabled: false,
    catalogOverrides: catalogOverrides(catalog ? (backup ? [first, alternative] : [first]) : []),
  })
  page.manualXhr = true
  const unexpectedFetch: string[] = []
  page.fetchHandler = async (request) => {
    if (request.url !== api) unexpectedFetch.push(request.url)
    assert.equal(request.url, api, 'only the website playurl request may use native Fetch')
    return Response.json({ code: 0, data: { dash: manifest } })
  }
  let tick = 1000
  ;(page.window.performance as { now: () => number }).now = () => tick
  const rawOpen = page.xhr().open,
    rawSend = page.xhr().send
  page.start(artifact)
  assert.notEqual(page.xhr().open, rawOpen)
  assert.notEqual(page.xhr().send, rawSend)
  const website = page.window.fetch as typeof fetch
  const payload = (await (await website(api)).json()) as { data: { dash: typeof manifest } }
  const offered = payload.data.dash.audio[0]!
  const primary = page.mediaUrl('audio', a)
  const secondary = catalog ? page.mediaUrl('audio', b) : nativeBackup
  assert.equal(offered.base_url, primary)
  if (backup)
    assert.ok(
      offered.backup_url.includes(secondary),
      'a second legal audio URL was offered before the failure',
    )
  return {
    a,
    b,
    primary,
    secondary,
    video: payload.data.dash.video[0]!.base_url,
    unexpectedFetch,
    setTick: (value: number) => {
      tick = value
    },
  }
}
export function send(
  xhr: ModelXhr,
  url: string,
  range: string | null,
  timeout: number,
  ifRange?: string,
) {
  xhr.open('GET', url)
  if (range !== null) xhr.setRequestHeader('Range', range)
  if (ifRange) xhr.setRequestHeader('If-Range', ifRange)
  xhr.timeout = timeout
  xhr.send()
}
export async function withAudio(
  artifact: Artifact,
  mode: Mode,
  check: (page: ArtifactPage, f: RangeFixture) => Promise<void>,
  backup = true,
) {
  const page = new ArtifactPage()
  try {
    const fixture = await configure(page, artifact, mode, backup)
    await check(page, fixture)
    assert.deepEqual(
      fixture.unexpectedFetch,
      [],
      'the product must not start another network request',
    )
  } finally {
    await page.close()
  }
}
