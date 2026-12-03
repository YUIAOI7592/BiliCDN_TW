import assert from 'node:assert/strict'
import { type Artifact, type ArtifactCase, ArtifactPage } from './fixture.mts'

const api = 'https://api.bilibili.com/x/player/wbi/playurl?cid=100001'
const website = { headers: { 'x-comparison-role': 'website' } }
const metaKey = 'bilicdn.v2.meta'

const onPage = async (check: (page: ArtifactPage) => Promise<void>) => {
  const page = new ArtifactPage()
  try {
    await check(page)
  } finally {
    await page.close()
  }
}

function entry(page: ArtifactPage, kind: 'audio' | 'video') {
  return {
    id: kind === 'video' ? 80 : 30280,
    codecid: kind === 'video' ? 7 : 0,
    height: kind === 'video' ? 720 : 0,
    bandwidth: kind === 'video' ? 128000 : 64000,
    base_url: page.mediaUrl(kind),
    backup_url: [page.mediaUrl(kind, page.hosts[1])],
  }
}

async function mpdLimit(artifact: Artifact) {
  await onPage(async (page) => {
    const source = entry(page, 'video')
    source.backup_url = ['', page.mediaUrl('video', page.hosts[1]), '']
    let sliceReads = 0
    Object.defineProperty(source.backup_url, 'slice', {
      get() {
        sliceReads++
        return () => []
      },
    })
    let fourthReads = 0
    Object.defineProperty(source.backup_url, 2, {
      get() {
        fourthReads++
        return page.mediaUrl('video', page.hosts[1])
      },
    })
    let fifthReads = 0
    Object.defineProperty(source.backup_url, 3, {
      get() {
        fifthReads++
        return page.mediaUrl('video')
      },
    })
    let mpdReads = 0
    page.core = {
      state: { initialized: true },
      getMpd: () => {
        mpdReads++
        return { video: [source], audio: [] }
      },
    }
    page.start(artifact)
    assert.ok(mpdReads >= 2, 'the monitor inspected and synchronized the SDK manifest')
    assert.equal(sliceReads, 0, 'the SDK array cannot supply the bounded copy operation')
    assert.ok(fourthReads > 0, 'the last eligible source position was inspected')
    assert.equal(fifthReads, 0, 'the MPD adapter must not touch the fifth original position')
  })
}

async function audioOwner(artifact: Artifact, transport: 'fetch' | 'xhr') {
  await onPage(async (page) => {
    const probes: string[] = []
    const sent: string[] = []
    page.core = {
      state: { initialized: true },
      getMpd: () => ({ video: [entry(page, 'video')], audio: [] }),
    }
    page.fetchHandler = async (request) => {
      if (request.url === api)
        return Response.json({
          code: 0,
          data: { dash: { video: [], audio: [entry(page, 'audio')] } },
        })
      if (request.headers.has('range')) probes.push(new URL(request.url).pathname)
      else sent.push(new URL(request.url).pathname)
      return new Response(null, { status: 204 })
    }
    page.start(artifact)
    const fetch = page.window.fetch as typeof globalThis.fetch
    assert.equal((await fetch(api)).status, 200)
    const send = async (kind: 'video' | 'audio') => {
      if (transport === 'fetch') await fetch(page.mediaUrl(kind))
      else {
        const xhr = page.xhr()
        xhr.open('GET', page.mediaUrl(kind))
        const done = new Promise<void>((resolve) =>
          xhr.addEventListener('loadend', () => resolve()),
        )
        xhr.send()
        await done
      }
    }
    await send('video')
    assert.equal(sent.length, 1)
    assert.equal(probes.length, 0, 'provisional video must pass without spending the audio budget')
    await send('audio')
    assert.equal(sent.length, 2)
    assert.ok(probes.length > 0 && probes.length <= 3)
    assert.ok(probes.every((path) => path.endsWith('30280.m4s')))
    const count = probes.length
    await send('audio')
    assert.equal(probes.length, count)
  })
}

async function healthVisibility(artifact: Artifact, hide: 'before-lock' | 'after-lock' | 'never') {
  await onPage(async (page) => {
    let hidden = false
    Object.defineProperty(Object.getPrototypeOf(page.document), 'hidden', {
      configurable: true,
      get: () => hidden,
    })
    let measurementLocks = 0
    const nav = page.window.navigator as {
      locks: { request: (name: string, task: () => unknown) => Promise<unknown> }
    }
    const original = nav.locks.request.bind(nav.locks)
    nav.locks.request = async (name, task) => {
      if (name !== 'bilicdn.v2.measurement') return await original(name, task)
      measurementLocks++
      if (hide === 'before-lock') hidden = true
      const result = await original(name, task)
      if (hide === 'after-lock') hidden = true
      return result
    }
    page.video.buffer = 80
    page.video.seeking = true
    page.start(artifact)
    const fetch = page.window.fetch as typeof globalThis.fetch
    const apiRead = fetch(api).then((response) => response.json())
    await page.clock.advance(100)
    await apiRead
    for (let sample = 0; sample < 2; sample++) {
      const mediaRead = fetch(page.mediaUrl('video'), website).then((response) =>
        response.arrayBuffer(),
      )
      await page.clock.advance(100)
      await mediaRead
    }
    assert.equal(measurementLocks, 0, 'the seek must leave the startup budget unused')
    page.video.seeking = false
    const baseline = page.observations.length
    for (let i = 0; i < 25; i++) {
      page.video.currentTime += 1
      page.video.frames += 30
      await page.clock.advance(1000)
    }
    assert.ok(
      measurementLocks > 0,
      'a qualified foreground tick must actually acquire a health lock',
    )
    const probeSends = page.observations
      .slice(baseline)
      .filter((row) => row.kind === 'dispatch' && row.value === 'probe')
    const cooldown = page.memory.get(metaKey) as { lastChallengeAt?: number } | undefined
    if (hide === 'never') assert.ok(probeSends.length > 0)
    else assert.equal(probeSends.length, 0, 'native visibility must be current before dispatch')
    if (hide === 'before-lock') assert.equal(cooldown?.lastChallengeAt ?? 0, 0)
    else assert.ok(cooldown?.lastChallengeAt, 'the foreground reservation consumed its cooldown')
  })
}

async function cancelStartup(artifact: Artifact) {
  await onPage(async (page) => {
    const probes: AbortSignal[] = []
    let websiteSends = 0
    page.fetchHandler = async (request) => {
      if (!request.headers.has('range')) {
        websiteSends++
        return new Response(null, { status: 204 })
      }
      probes.push(request.signal)
      return await new Promise<Response>((_resolve, reject) =>
        request.signal.addEventListener('abort', () => reject(request.signal.reason), {
          once: true,
        }),
      )
    }
    page.start(artifact)
    const fetch = page.window.fetch as typeof globalThis.fetch
    const wait = fetch(page.mediaUrl('video'), website)
    await page.clock.advance(0)
    assert.ok(probes.length > 0)
    const count = probes.length
    page.remoteSettings({ considerNativeSources: false })
    await page.clock.advance(0)
    await wait
    assert.ok(probes.every((signal) => signal.aborted))
    assert.match(page.openOverview(), /路線設定已變更，已取消起播測速/)
    await fetch(page.mediaUrl('video'), website)
    assert.equal(websiteSends, 2)
    assert.equal(probes.length, count)
  })
}

export const measurementCases: ArtifactCase[] = [
  { name: 'F3 MPD preserves four original source positions', run: mpdLimit },
  {
    name: 'F4 Fetch preserves trusted audio startup ownership',
    run: (artifact) => audioOwner(artifact, 'fetch'),
  },
  {
    name: 'F4 XHR preserves trusted audio startup ownership',
    run: (artifact) => audioOwner(artifact, 'xhr'),
  },
  {
    name: 'F5 hidden at measurement lock',
    run: (artifact) => healthVisibility(artifact, 'before-lock'),
  },
  {
    name: 'F5 hidden after measurement lock',
    run: (artifact) => healthVisibility(artifact, 'after-lock'),
  },
  {
    name: 'F5 visible measurement control',
    run: (artifact) => healthVisibility(artifact, 'never'),
  },
  { name: 'F7 Native setting cancels the startup lease once', run: cancelStartup },
]
