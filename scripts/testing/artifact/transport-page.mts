import assert from 'node:assert/strict'
import { type Artifact, type ArtifactPage, type ModelXhr } from './fixture.mts'

export const evidence = 'bilicdn.v2.routeEvidence'
export const first = 'upos-sz-mirroraliov.bilivideo.com'
export const alternative = 'upos-sz-mirrorali.bilivideo.com'
export const api = 'https://api.bilibili.com/x/player/playurl?cid=100001'
export const range = 'bytes=65536-131071'
// Pin the fixture's allowed routes independently of the installed script's defaults.
const otherCatalogHosts = [
  'upos-sz-mirrorcosov',
  'upos-sz-mirroralib',
  'upos-sz-mirrorali02',
  'upos-sz-mirrorbos',
  'upos-tf-all-tx',
  'upos-sz-mirrorcos',
  'upos-sz-mirrorhwov',
  'upos-sz-mirrorhw',
  'upos-hz-mirroraliov',
  'cn-hk-eq-01-03',
  'cn-hk-eq-01-05',
  'cn-hk-eq-01-01',
]
export function catalogOverrides(allowed: readonly string[]): Record<string, boolean> {
  const hosts = [first, alternative, ...otherCatalogHosts.map((host) => host + '.bilivideo.com')]
  return Object.fromEntries(hosts.map((host) => [host, allowed.includes(host)]))
}
export function setup(page: ArtifactPage, artifact: Artifact, fixed = true) {
  const url = page.mediaUrl('video', first)
  page.remoteSettings({
    considerNativeSources: false,
    fixedHost: fixed ? first : null,
    catalogOverrides: catalogOverrides([first, alternative]),
  })
  page.manualXhr = true
  page.fetchHandler = async (request) => {
    if (request.url === api)
      return Response.json({
        code: 0,
        data: {
          dash: {
            video: [
              {
                id: 80,
                height: 720,
                codecid: 7,
                codecs: 'avc1.640028',
                bandwidth: 4_000_000,
                base_url: url,
                backup_url: [page.mediaUrl('video', alternative)],
              },
            ],
            audio: [],
          },
        },
      })
    const response = new Response('origin failure', { status: 503 })
    Object.defineProperty(response, 'url', { value: request.url })
    return response
  }
  page.start(artifact)
  return url
}
export async function acceptManifest(page: ArtifactPage, url: string, fixed = true) {
  const website = page.window.fetch as typeof fetch
  const response = await website(api)
  const payload = (await response.json()) as {
    data: { dash: { video: { base_url: string; backup_url: string[] }[] } }
  }
  assert.equal(
    payload.data.dash.video[0]?.base_url,
    url,
    'website obtained A as its primary from playurl',
  )
  const backups = payload.data.dash.video[0]?.backup_url
  if (fixed) assert.deepEqual(backups, [], 'strict mode must not give the player alternate hosts')
  else
    assert.ok(
      backups?.includes(page.mediaUrl('video', alternative)),
      'Auto offers B as a legal backup',
    )
}
export function openMedia(xhr: ModelXhr, url: string, timeout: number) {
  xhr.open('GET', url)
  xhr.setRequestHeader('Range', range)
  xhr.timeout = timeout
}
export type StoredEvidence = {
  records: Record<string, { samples: { outcome: string; failureKind: string | null }[] }>
}
