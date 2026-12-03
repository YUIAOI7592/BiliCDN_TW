import assert from 'node:assert/strict'
import { setImmediate } from 'node:timers/promises'
import { ArtifactPage, type Artifact, type ArtifactCase } from './fixture.mts'

// Both API requests describe the same representation. Only their completion order differs.
const root = 'https://upos-hz-mirrorakam.akamaized.net/upgcxcode/preview/30080.m4s'
const backupHost = 'upos-sz-mirrorali.bilivideo.com'
const backup = root.replace(new URL(root).hostname, backupHost)
const api = 'https://api.bilibili.com/x/player/playurl?cid=7'
const payload = () => ({
  code: 0,
  data: {
    dash: {
      video: [
        {
          id: 80,
          height: 720,
          codecs: 'avc1.640028',
          bandwidth: 4_000_000,
          base_url: root,
          backup_url: [backup],
        },
      ],
      audio: [],
    },
  },
})

async function checkRole(artifact: Artifact, considerNativeSources: boolean): Promise<void> {
  const page = new ArtifactPage()
  try {
    let releaseOlder!: () => void
    const held = new Promise<void>((resolve) => {
      releaseOlder = resolve
    })
    let arrived!: () => void
    const firstDispatched = new Promise<void>((resolve) => {
      arrived = resolve
    })
    let calls = 0
    const destinations: string[] = []
    page.fetchHandler = async (request) => {
      if (request.url === api) {
        if (++calls === 1) {
          arrived()
          await held
        }
        return Response.json(payload())
      }
      destinations.push(request.url)
      const response = new Response(new Uint8Array(65_536), {
        status: 206,
        headers: { 'Content-Length': '65536', 'Content-Range': 'bytes 0-65535/65536' },
      })
      Object.defineProperty(response, 'url', { value: request.url })
      return response
    }
    await page.start(artifact)
    await page.remoteSettings({ considerNativeSources })
    const websiteFetch = page.window.fetch as typeof fetch
    const older = websiteFetch(api)
    await firstDispatched
    const accepted = (await (await websiteFetch(api)).json()) as ReturnType<typeof payload>
    const advertised = accepted.data.dash.video[0]!
    assert.notEqual(advertised.base_url, backup)
    assert.ok(advertised.backup_url.includes(backup), 'newer output offered B as a backup')
    await page.remoteSettings({ fixedHost: backupHost })
    releaseOlder()
    const preview = (await (await older).json()) as ReturnType<typeof payload>
    assert.equal(
      preview.data.dash.video[0]!.base_url,
      backup,
      'the late response selected the exact B URL as its preview primary',
    )
    await (await websiteFetch(backup, { headers: { Range: 'bytes=0-65535' } })).arrayBuffer()
    await setImmediate()
    assert.deepEqual(destinations, [backup])
    assert.match(page.details(), /播放器取得的備用網址/)
  } finally {
    await page.close()
  }
}

export const roleCases: ArtifactCase[] = [true, false].map((native) => ({
  name: `F6 same-CID preview preserves the advertised backup (Native=${native})`,
  run: (artifact) => checkRole(artifact, native),
}))
