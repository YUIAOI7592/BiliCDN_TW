import assert from 'node:assert/strict'
import { ArtifactPage, PageEvent, PageNode, type ArtifactCase, type Artifact } from './fixture.mts'
import {
  acceptManifest,
  alternative,
  api,
  catalogOverrides,
  evidence,
  first,
  setup,
} from './transport-page.mts'

const network = 'bilicdn.v2.network'

async function onPage(check: (page: ArtifactPage) => Promise<void>) {
  const page = new ArtifactPage()
  try {
    await check(page)
  } finally {
    await page.close()
  }
}

function click(center: PageNode, text: string) {
  const button = center.querySelectorAll('button').find((node) => node.textContent === text)
  assert.ok(button, 'control center is missing ' + text)
  button.dispatchEvent(new PageEvent('click', { trusted: true }))
}

async function websiteRead(page: ArtifactPage, url: string) {
  const body = websiteRequest(page, url)
  await page.clock.advance(100)
  assert.ok((await body).byteLength)
}

function websiteRequest(page: ArtifactPage, url: string) {
  const fetch = page.window.fetch as typeof globalThis.fetch
  return fetch(url, { headers: { 'x-comparison-role': 'website' } }).then((response) =>
    response.arrayBuffer(),
  )
}

async function loadManifest(page: ArtifactPage, artifact: Artifact) {
  // Keep the monitor fallback inactive while testing the playurl path.
  page.video.seeking = true
  page.start(artifact)
  await page.clock.advance(0)
  assert.equal(page.zoneRequests.length, 0, 'installation alone must not start a lookup')
  await websiteRead(page, api)
  assert.equal(page.zoneRequests.length, 0, 'check the decision before media progress')
}

async function play(page: ArtifactPage) {
  await websiteRead(page, page.mediaUrl('video'))
  await websiteRead(page, page.mediaUrl('video'))
  await progressPlayback(page)
}

async function progressPlayback(page: ArtifactPage, ticks = 3) {
  page.video.seeking = false
  for (let tick = 0; tick < ticks; tick++) {
    page.video.currentTime += page.video.playbackRate
    page.video.frames += 30 * page.video.playbackRate
    await page.clock.advance(1000)
  }
  assert.equal(
    page.observations.filter(
      (row) => row.kind === 'dispatch' && row.value === 'probe' && row.host === 'api.bilibili.com',
    ).length,
    0,
  )
}

interface StoredTransfer {
  readonly source: string
  readonly outcome: string
  readonly timingBasis: string
  readonly elapsedMs: number
  readonly ttfbMs: number
}

function videoSamples(page: ArtifactPage, host: string): readonly StoredTransfer[] {
  const saved = page.memory.get(evidence) as {
    records: Record<string, { host: string; kind: string; samples: StoredTransfer[] }>
  }
  const row = saved.records['video:' + host]
  if (!row) return []
  assert.equal(row.host, host)
  assert.equal(row.kind, 'video')
  return row.samples
}

async function sharedHistory(artifact: Artifact, enabled?: boolean) {
  await onPage(async (page) => {
    const legacy =
      enabled === undefined
        ? undefined
        : {
            schema: 1,
            enabled,
            generation: 7,
            groups: [
              {
                id: 'a'.repeat(64),
                rows: [
                  {
                    host: page.hosts[0],
                    kind: 'video',
                    recordId: null,
                    samples: [
                      {
                        requestId: 'legacy-only',
                        source: 'transport',
                        outcome: 'success',
                        at: page.clock.now(),
                        throughputMbps: 9999,
                        ttfbMs: 1,
                      },
                    ],
                  },
                ],
              },
            ],
          }
    if (legacy) page.memory.set(network, structuredClone(legacy))
    await loadManifest(page, artifact)
    await play(page)
    assert.deepEqual(page.memory.get(network), legacy)
    assert.equal(
      videoSamples(page, page.hosts[0]!).length,
      2,
      'record only this page’s two transfers',
    )
    const center = page.openCenter()
    const checkCdn = () => {
      click(center, 'CDN')
      const inputs = center.querySelectorAll('input')
      assert.ok(inputs.length, 'the CDN controls must render')
      assert.ok(inputs.every((input) => input.getAttribute('aria-label') !== '依網路環境分組學習'))
    }
    checkCdn()
    for (const tool of ['還原預設', '清除紀錄']) {
      click(center, '維護工具')
      click(center, tool)
      click(center, '確認執行')
      await page.clock.advance(0)
      assert.match(center.querySelector('.tool-status')?.textContent ?? '', /^已/)
      checkCdn()
      assert.deepEqual(
        page.memory.get(network),
        legacy && tool === '清除紀錄'
          ? { schema: 1, enabled: false, generation: 8, groups: [] }
          : legacy,
      )
    }
    assert.equal(page.zoneRequests.length, 0)
  })
}

async function initializationFailure(artifact: Artifact) {
  await onPage(async (page) => {
    const initial = page.counts()
    const history = page.window.history as { pushState: unknown; replaceState: unknown }
    const { pushState, replaceState } = history
    const { fetch } = page.window
    const { open, send, abort } = page.xhr()
    let installed = false
    Object.defineProperty(history, 'replaceState', {
      get: () => replaceState,
      set() {
        installed =
          page.window.fetch !== fetch &&
          page.xhr().open !== open &&
          history.pushState !== pushState &&
          page.subscriptions.size > 0 &&
          !!page.window.bindings.get('online')?.length
        throw Error('site refused navigation hook')
      },
    })
    page.start(artifact)
    assert.equal(installed, true, 'the failure occurred after transport and network setup')
    await page.clock.advance(10000)
    assert.equal(history.pushState, pushState)
    assert.equal(history.replaceState, replaceState)
    assert.equal(page.window.fetch, fetch)
    assert.equal(page.xhr().open, open)
    assert.equal(page.xhr().send, send)
    assert.equal(page.xhr().abort, abort)
    assert.deepEqual(page.counts(), initial, 'cleanup must precede page destruction')
    assert.equal(page.zoneRequests.length, 0)
    assert.equal(page.memory.size, 0)
  })
}

const dragConditions = [
  ['held', 'wakes once after 100 ms when seeking before release'],
  ['release', 'wakes once after 100 ms when seeking on release'],
  ['late', 'wakes while dragging and stays quiet on a later release'],
  ['untrusted', 'rejects an untrusted seeking event'],
  ['buffered', 'wakes if still seeking inside the buffer'],
  ['settled', 'stays quiet after seeked'],
  ['old-xhr', 'wakes despite an XHR already in flight before seeking'],
  ['xhr', 'skips an XHR sent after seeking even when opened earlier'],
  ['fetch', 'skips even a Fetch that finishes before 100 ms'],
] as const
type SeekCondition = (typeof dragConditions)[number][0] | 'native' | 'disabled'

function progressBar(page: ArtifactPage) {
  const progress = new PageNode('DIV', page.nodes)
  progress.className = 'bpx-player-progress'
  page.region.append(progress)
  const pointer = (type: string) =>
    progress.dispatchEvent(
      Object.assign(new PageEvent(type, { trusted: true }), {
        pointerType: 'mouse',
        pointerId: 7,
        isPrimary: true,
      }),
    )
  return { progress, pointer }
}

async function seekKick(artifact: Artifact, rate: number, condition: SeekCondition) {
  await onPage(async (page) => {
    const { video, clock } = page
    const { progress, pointer } = progressBar(page)
    video.playbackRate = rate
    await loadManifest(page, artifact)
    await play(page)
    assert.equal(page.requests.size, 0)
    const events: { trusted: boolean; at: number }[] = []
    video.addEventListener('seeking', (event) => {
      events.push({ trusted: event.isTrusted, at: clock.relative() })
    })
    const xhr = condition === 'xhr' || condition === 'old-xhr' ? page.xhr() : null
    if (xhr) {
      page.manualXhr = true
      xhr.open('GET', page.mediaUrl('video'))
      if (condition === 'old-xhr') {
        xhr.send()
        await clock.advance(25)
        assert.equal(page.wire.length, 1)
      }
    }
    // The earlier XHR can run startup probes before the seek begins.
    const baseline = page.observations.length
    const gesture = condition !== 'native' && condition !== 'disabled'
    if (gesture) pointer('pointerdown')
    const onRelease = condition === 'release'
    const trusted = condition !== 'untrusted'
    const original = { trusted, at: clock.relative() + (onRelease ? 25 : 0) }
    const seek = () => {
      video.buffered.length = condition === 'buffered' ? 1 : 0
      video.currentTime = 240
      video.readyState = 1
      video.seeking = true
      video.dispatchEvent(new PageEvent('seeking', { trusted }))
    }
    // A site may commit its target in the control's own pointerup listener,
    // after document capture has already observed the release.
    if (onRelease) progress.addEventListener('pointerup', seek, { once: true })
    else seek()
    if (condition === 'xhr') xhr?.send()
    await clock.advance(25)
    assert.deepEqual(events, onRelease ? [] : [original])
    if (xhr) assert.equal(page.wire.length, 1)
    if (gesture && condition !== 'late') pointer('pointerup')
    if (condition === 'settled') {
      video.seeking = false
      video.dispatchEvent(new PageEvent('seeked', { trusted: true }))
    }
    if (condition === 'disabled') page.remoteSettings({ disabled: true })
    const shortFetch = condition === 'fetch'
    if (shortFetch) await clock.advance(40)
    const response = shortFetch ? websiteRequest(page, page.mediaUrl('video')) : null
    await clock.advance(original.at + 99 - clock.relative())
    if (response) assert.ok((await response).byteLength)
    assert.deepEqual(events, [original])
    await clock.advance(1)
    const wake = ['held', 'release', 'late', 'buffered', 'old-xhr', 'native'].includes(condition)
    const expected = wake ? [original, { trusted: false, at: original.at + 100 }] : [original]
    assert.deepEqual(events, expected)
    if (condition === 'late') await clock.advance(25)
    if (gesture) pointer('pointerup')
    if (xhr) {
      assert.equal(xhr.readyState, 1)
      xhr.complete('video')
      assert.equal(xhr.status, 206)
    }
    await clock.advance(1000)
    assert.deepEqual(events, expected)
    assert.equal(video.currentTime, 240)
    assert.equal(video.playbackRate, rate)
    assert.equal(page.wire.length, xhr ? 1 : 0)
    assert.deepEqual(
      page.observations
        .slice(baseline)
        .filter((row) =>
          ['seek', 'reload', 'pause', 'play', 'setRate', 'dispatch', 'abort'].includes(row.kind),
        )
        .map((row) => [row.kind, row.value]),
      shortFetch ? [['dispatch', 'website']] : [],
    )
  })
}

const seekBytes = 128 * 1024
const seekRange = (part: number) => 'bytes=' + part * seekBytes + '-' + ((part + 1) * seekBytes - 1)

function segmentWire(
  page: ArtifactPage,
  fast: string,
  result?: SeekResult,
  primaryMs = 350,
  rejectStartup = false,
) {
  const wire: { host: string; range: string | null; at: number }[] = []
  const cancelled: unknown[] = []
  const signals: AbortSignal[] = []
  let probes = 0
  const { clock } = page
  page.fetchHandler = async (request) => {
    const host = new URL(request.url).hostname
    const range = request.headers.get('range')
    if (!request.headers.has('x-comparison-role')) {
      probes++
      assert.match(range ?? '', /^bytes=0-\d+$/)
      const size = Number(range!.slice(8)) + 1
      assert.ok(size >= 65536 && size <= 1048576)
      await new Promise<void>((resolve) => clock.set(resolve, 5))
      const probe = new ReadableStream<Uint8Array>({
        start(controller) {
          clock.set(
            () => {
              controller.enqueue(new Uint8Array(size))
              controller.close()
            },
            host === first ? 10 : 80,
          )
        },
      })
      return Object.defineProperty(
        new Response(probe, {
          status: 206,
          headers: { 'Content-Range': 'bytes ' + range!.slice(6) + '/' + 32 * seekBytes },
        }),
        'url',
        { value: request.url },
      )
    }
    wire.push({ host, range, at: clock.relative() })
    signals.push(request.signal)
    assert.ok(request.url === page.mediaUrl('video', host))
    assert.equal(request.headers.get('x-comparison-role'), 'website')
    assert.equal(request.method, 'GET')
    assert.ok(range && range.startsWith('bytes='))
    await new Promise<void>((resolve) => clock.set(resolve, 5))
    if (rejectStartup && range === seekRange(9))
      return Object.defineProperty(new Response(null, { status: 403 }), 'url', {
        value: request.url,
      })
    let timer: number
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        timer = clock.set(
          () => {
            controller.enqueue(new Uint8Array(seekBytes))
            controller.close()
          },
          host === fast ? 45 : primaryMs - 5,
        )
      },
      cancel(reason) {
        cancelled.push(reason)
        clock.clear(timer)
      },
    })
    const firstAfterSeek = range === seekRange(3)
    const interval = firstAfterSeek && result === 'shifted' ? seekRange(2) : range
    const response = Object.defineProperty(
      new Response(body, {
        status: 206,
        headers: {
          'Content-Length': String(seekBytes),
          'Content-Range': 'bytes ' + interval.slice(6) + '/' + 32 * seekBytes,
        },
      }),
      'url',
      { value: request.url },
    )
    if (firstAfterSeek && result === 'redirected')
      Object.defineProperty(response, 'redirected', { value: true })
    return response
  }
  const send = (part: number, url: string) => {
    const website = page.window.fetch as typeof fetch
    return website(url, { headers: { Range: seekRange(part), 'x-comparison-role': 'website' } })
  }
  const read = async (part: number, url: string, allowance = 350) => {
    const [read, time] = await Promise.allSettled([
      send(part, url).then(consumeSegment),
      clock.advance(allowance),
    ])
    if (time.status === 'rejected') throw time.reason
    if (read.status === 'rejected') throw read.reason
  }
  return { wire, cancelled, signals, send, read, probes: () => probes }
}

async function consumeSegment(response: Response) {
  assert.equal(response.status, 206)
  assert.equal((await response.arrayBuffer()).byteLength, seekBytes)
}

function playerManifest(page: ArtifactPage, rate: number, origin = first, native = false) {
  page.video.playbackRate = rate
  page.video.currentTime = 900
  page.remoteSettings({
    disabled: false,
    considerNativeSources: native,
    fixedHost: null,
    catalogOverrides: catalogOverrides([first, alternative, origin]),
  })
  const entry = {
    id: 80,
    height: 720,
    codecid: 7,
    codecs: 'avc1.640028',
    bandwidth: 4_000_000,
    base_url: page.mediaUrl('video', origin),
    backup_url: [page.mediaUrl('video', alternative)],
  }
  page.manualXhr = true
  let reads = 0
  page.core = {
    state: { initialized: true },
    getMpd: () => {
      reads++
      return { video: [entry], audio: [] }
    },
  }
  return { entry, reads: () => reads }
}

async function mpdPlayback(
  page: ArtifactPage,
  artifact: Artifact,
  rate: number,
  source: SeekSource,
  result: SeekResult,
) {
  const { entry, reads } = playerManifest(page, rate)
  const url = entry.base_url
  const stable = source === 'mpd-stable'
  const transfers = segmentWire(page, alternative, result, stable ? 100 : 350)
  const { video, clock } = page
  // Shared history already informs the first dispatch. Use a fast startup result for the
  // primary to test whether the previous page’s standby observations still inform a later seek.
  const preflight = stable || source === 'mpd-history'
  video.seeking = !preflight
  page.start(artifact)
  await clock.advance(1200)
  assert.ok(reads() > 0, 'the player supplied the only manifest')
  for (const part of [10, 11]) await transfers.read(part, url, source === 'mpd-history' ? 500 : 350)
  const startup = transfers.probes()
  if (preflight) assert.ok(startup > 0 && startup <= 2)
  else assert.equal(startup, 0)
  await progressPlayback(page)
  assert.equal(page.zoneRequests.length, 0)
  video.seeking = true
  for (const part of [12, 13]) await transfers.read(part, url)
  assert.deepEqual(
    transfers.wire.map((row) => [row.host, row.range]),
    [10, 11, 12, 13].map((part) => [first, seekRange(part)]),
  )
  if (source === 'mpd-backup' || stable) {
    const backup = page.mediaUrl('video', alternative)
    if (stable) {
      await progressPlayback(page, 6)
      await transfers.read(17, backup)
      assert.equal(transfers.wire[4]?.host, first, 'too early for a stable backup')
      await progressPlayback(page, 7)
    }
    const offset = stable ? 5 : 4
    for (const part of [14, 15]) {
      if (stable) {
        video.currentTime += 0.35 * rate
        video.frames += 10 * rate
      }
      await transfers.read(part, backup)
    }
    assert.deepEqual(
      transfers.wire.slice(offset).map((row) => [row.host, row.range]),
      [14, 15].map((part) => [alternative, seekRange(part)]),
    )
    assert.ok(page.details().includes('選定路線：' + first), 'retain the primary affinity')
    await transfers.read(16, url)
    assert.deepEqual(
      transfers.wire.slice(offset + 2).map((row) => [row.host, row.range]),
      [[first, seekRange(16)]],
    )
  }
  await progressPlayback(page)
  assert.equal(page.zoneRequests.length, 0)
  assert.equal(page.wire.length, 0)
  assert.equal(transfers.probes(), startup)
  return transfers
}

async function mpdHistory(page: ArtifactPage, artifact: Artifact, rate: number) {
  // Reuse only successful downloads recorded by the same IIFE on an earlier page.
  await onPage(async (prior) => {
    await apiPlayback(prior, artifact, rate)
    const transfers = segmentWire(prior, alternative)
    for (const part of [12, 13]) await transfers.read(part, prior.mediaUrl('video', alternative))
    await progressPlayback(prior)
    assert.deepEqual(
      transfers.wire.map((row) => row.host),
      [alternative, alternative],
    )
    assert.equal(prior.wire.length, 0)
    await page.clock.advance(prior.clock.relative())
    assert.ok(prior.memory.has(evidence))
    assert.equal(prior.memory.has(network), false)
    page.memory.set(evidence, structuredClone(prior.memory.get(evidence)))
  })
}

async function immediateHistory(artifact: Artifact) {
  await onPage(async (page) => {
    await mpdHistory(page, artifact, 2)
    const { entry } = playerManifest(page, 2)
    const transfers = segmentWire(page, alternative)
    page.video.seeking = true
    page.start(artifact)
    await page.clock.advance(1200)
    await transfers.read(10, entry.base_url)
    assert.deepEqual(
      transfers.wire.map(({ host, range }) => [host, range]),
      [[alternative, seekRange(10)]],
    )
    assert.equal(transfers.probes(), 0)
    assert.equal(page.wire.length, 0)
    assert.equal(page.zoneRequests.length, 0)
  })
}

type SeekResult =
  | 'complete'
  | 'cancel'
  | 'untrusted'
  | 'shifted'
  | 'redirected'
  | 'buffered'
  | 'reconnect'
  | 'rate-change'
  | 'content'
  | 'authority'
type SeekSource = 'playurl' | 'mpd-history' | 'mpd-backup' | 'mpd-stable'

async function apiPlayback(page: ArtifactPage, artifact: Artifact, rate: number) {
  const { clock, video } = page
  video.playbackRate = rate
  video.currentTime = 900
  video.seeking = true
  page.remoteSettings({ disabled: false })
  const primary = setup(page, artifact, false)
  await clock.advance(0)
  await acceptManifest(page, primary, false)
  await clock.advance(0)
  assert.equal(page.zoneRequests.length, 0)
  return primary
}

async function apiHistory(page: ArtifactPage, artifact: Artifact, rate: number) {
  const primary = await apiPlayback(page, artifact, rate)
  const backup = page.mediaUrl('video', alternative)
  const transfers = segmentWire(page, first)
  // The player uses its advertised backup after two ordinary primary downloads.
  for (const part of [12, 13, 14, 15]) await transfers.read(part, part < 14 ? primary : backup)
  await progressPlayback(page)
  assert.deepEqual(
    transfers.wire.map((row) => row.host),
    [first, first, alternative, alternative],
  )
  return transfers
}

async function replaceManifest(page: ArtifactPage, change: 'content' | 'authority') {
  // Keep the representation and URLs identical when changing the content id. For
  // the authority-only case change the exact URL set but keep the id and paths.
  const endpoint = change === 'content' ? api.replace('100001', '100002') : api
  const suffix = change === 'authority' ? '?revision=2' : ''
  const primary = page.mediaUrl('video', first) + suffix
  const backup = page.mediaUrl('video', alternative) + suffix
  const handler = page.fetchHandler
  page.fetchHandler = async (request) => {
    assert.ok(request.url === endpoint)
    const entry = {
      id: 80,
      height: 720,
      codecid: 7,
      codecs: 'avc1.640028',
      bandwidth: 4_000_000,
      base_url: primary,
      backup_url: [backup],
    }
    return Response.json({ code: 0, data: { dash: { video: [entry], audio: [] } } })
  }
  const fetch = page.window.fetch as typeof globalThis.fetch
  const response = await fetch(endpoint)
  assert.equal(response.status, 200)
  const output = (await response.json()) as { data: { dash: { video: { base_url: string }[] } } }
  const next = output.data.dash.video[0]?.base_url
  assert.ok(next === primary || next === backup)
  page.fetchHandler = handler
}

async function seekRoute(artifact: Artifact, rate: number, result: SeekResult, source: SeekSource) {
  await onPage(async (page) => {
    const { clock, video } = page
    const { pointer } = progressBar(page)
    const mpd = source !== 'playurl'
    const current = mpd ? first : alternative
    const fast = mpd ? alternative : first
    if (source === 'mpd-history') await mpdHistory(page, artifact, rate)
    const { wire, cancelled, signals, send, read, probes } = mpd
      ? await mpdPlayback(page, artifact, rate, source, result)
      : await apiHistory(page, artifact, rate)
    const before = wire.length
    const beforeProbes = probes()
    const url = page.mediaUrl('video', current)
    assert.ok(!page.memory.has(network))
    for (const host of [first, alternative]) {
      const samples = videoSamples(page, host)
      const stable = source === 'mpd-stable'
      const bodies =
        stable || source === 'mpd-history'
          ? samples.filter((s) => s.source === 'transport')
          : samples
      // Shared history includes the two earlier MPD transfers before the first progress tick.
      const primaryCount = wire.slice(0, before).filter((row) => row.host === first).length
      assert.equal(bodies.length, host === first ? primaryCount : 2)
      for (const sample of bodies) {
        assert.equal(sample.source, 'transport')
        assert.equal(sample.timingBasis, 'fetch-consumer')
        assert.equal(sample.ttfbMs, 5)
        assert.equal(sample.elapsedMs, host === fast ? 50 : source === 'mpd-stable' ? 100 : 350)
      }
    }
    const baseline = page.observations.length
    const events: boolean[] = []
    video.addEventListener('seeking', (event) => events.push(event.isTrusted))
    const trusted = result !== 'untrusted'
    const at = clock.relative()
    pointer('pointerdown')
    // In R2 the site started its seek just after pointerup and sent the first GET at 42 ms.
    const seekDelay = mpd ? (rate === 1 ? 8 : 6) : 0
    if (mpd) {
      pointer('pointerup')
      await clock.advance(seekDelay)
    }
    video.buffered.length = result === 'buffered' ? 1 : 0
    video.readyState = 1
    video.currentTime = 240
    video.seeking = true
    video.dispatchEvent(new PageEvent('seeking', { trusted }))
    if (result === 'buffered') {
      await clock.advance(25)
      video.seeking = false
      video.dispatchEvent(new PageEvent('seeked', { trusted: true }))
      await clock.advance(975)
      assert.deepEqual(events, [true])
      assert.equal(wire.length, before)
      assert.equal(page.wire.length, 0)
      assert.equal(video.currentTime, 240)
      assert.equal(video.playbackRate, rate)
      assert.deepEqual(
        page.observations
          .slice(baseline)
          .filter((row) => ['seek', 'reload', 'dispatch', 'abort'].includes(row.kind)),
        [],
      )
      return
    }
    const dispatch = mpd ? 42 : 34
    if (!mpd) {
      await clock.advance(25)
      pointer('pointerup')
    }
    await clock.advance(dispatch - (mpd ? seekDelay : 25))
    const [response] = await Promise.all([send(3, url), clock.advance(16)])
    const parallel = send(4, url).then(consumeSegment)
    // Revoke an accepted trial while its body and a parallel primary transfer are in flight.
    const finalRate = result === 'rate-change' ? (rate === 1 ? 2 : 1) : rate
    if (result === 'rate-change') {
      video.playbackRate = finalRate
      video.dispatchEvent(new PageEvent('ratechange', { trusted: true }))
    }
    if (result === 'reconnect') {
      for (const type of ['offline', 'online']) {
        Object.assign(page.window.navigator as object, { onLine: type === 'online' })
        page.window.dispatchEvent(new PageEvent(type, { trusted: true }))
      }
    }
    const replaced = result === 'content' || result === 'authority'
    if (replaced) {
      // Both original transfers have started. Neither body is available yet.
      await clock.advance(6)
      await replaceManifest(page, result)
    }
    const saved = replaced ? structuredClone(page.memory.get(evidence)) : null
    const delivery = result === 'cancel' ? response.body!.cancel('site') : consumeSegment(response)
    await Promise.all([delivery, parallel, clock.advance(350)])
    if (replaced) {
      assert.deepEqual(wire.slice(before), [
        { host: fast, range: seekRange(3), at: at + dispatch },
        { host: current, range: seekRange(4), at: at + dispatch + 16 },
      ])
      assert.equal(probes(), beforeProbes)
      assert.equal(page.wire.length, 0)
      assert.equal(page.zoneRequests.length, 0)
      assert.deepEqual(cancelled, [])
      assert.ok(signals.every((s) => !s.aborted))
      assert.deepEqual(
        page.memory.get(evidence),
        saved,
        'late responses cannot teach the replacement',
      )
      const details = page.details()
      assert.ok(details.includes('最近播放資料：Fetch｜已接納'))
      assert.ok(details.includes('選定路線：' + (result === 'content' ? '尚未確認' : current)))
      return
    }
    // A website retry after cancellation has the same full range but no second trial.
    const nextPart = result === 'cancel' && source === 'mpd-stable' ? 3 : 5
    await read(nextPart, url)
    await clock.advance(0)
    const start = at + dispatch
    assert.equal(probes(), beforeProbes)
    assert.deepEqual(wire.slice(before), [
      { host: trusted ? fast : current, range: seekRange(3), at: start },
      { host: current, range: seekRange(4), at: start + 16 },
      { host: result === 'complete' ? fast : current, range: seekRange(nextPart), at: start + 366 },
    ])
    assert.deepEqual(events, [trusted])
    assert.deepEqual(cancelled, result === 'cancel' ? ['site'] : [])
    assert.equal(
      signals.some((signal) => signal.aborted),
      false,
    )
    assert.equal(video.currentTime, 240)
    assert.equal(video.playbackRate, finalRate)
    assert.equal(page.wire.length, 0)
    assert.equal(page.zoneRequests.length, 0)
    assert.deepEqual(
      page.observations
        .slice(baseline)
        .filter((row) =>
          ['seek', 'reload', 'pause', 'play', 'setRate', 'dispatch', 'abort'].includes(row.kind),
        ),
      [],
    )
  })
}

function seekCases(source: SeekSource, label: string) {
  const version = source === 'playurl' ? 'V241' : source === 'mpd-stable' ? 'V243' : 'V242'
  const results: SeekResult[] = ['complete', 'cancel', 'untrusted']
  if (source === 'mpd-backup') results.push('shifted', 'redirected', 'buffered')
  if (source === 'mpd-stable') results.push('reconnect', 'rate-change')
  if (source === 'playurl') results.push('content', 'authority')
  return [1, 2].flatMap((rate) =>
    results.map((result) => ({
      name:
        (['reconnect', 'rate-change', 'content', 'authority'].includes(result) ? 'V244' : version) +
        ' SeekRoute at ' +
        rate +
        'x with ' +
        label +
        'Fetch ' +
        result,
      run: (artifact: Artifact) => seekRoute(artifact, rate, result, source),
    })),
  )
}

async function lockedTransfers(page: ArtifactPage, origin: string, backup: string) {
  // The same byte count at a different offset must not train either transport.
  const previous = videoSamples(page, alternative)
  const shifted = segmentWire(page, alternative, 'shifted')
  await shifted.read(3, backup)
  assert.deepEqual(
    shifted.wire.map(({ host, range }) => [host, range]),
    [[alternative, seekRange(3)]],
  )
  assert.equal(shifted.probes(), 0)
  assert.deepEqual(videoSamples(page, alternative), previous)

  // An explicit retry of the refused alias still goes back to the origin.
  const alias = page.mediaUrl('video', first)
  for (const [url, part, returned] of [
    [backup, 5, 5],
    [alias, 6, 6],
    [backup, 7, 8],
  ] as const) {
    const xhr = page.xhr()
    xhr.open('GET', url)
    xhr.setRequestHeader('Range', seekRange(part))
    xhr.send()
    await page.clock.advance(5)
    assert.ok(page.wire.at(-1)?.url === (url === alias ? origin : backup))
    xhr.receiveHeaders(206, {
      'Content-Length': String(seekBytes),
      'Content-Range': 'bytes ' + seekRange(returned).slice(6) + '/' + 32 * seekBytes,
    })
    await page.clock.advance(45)
    xhr.finish('x'.repeat(seekBytes))
    await page.clock.advance(0)
    assert.equal(xhr.status, 206)
    const saved = videoSamples(page, alternative).filter((s) => s.timingBasis === 'xhr-terminal')
    assert.equal(saved.length, 1, 'only the exact response can supply standby speed')
    assert.equal(saved[0]?.outcome, 'success')
    assert.equal(saved[0]?.elapsedMs, 50)
  }
  assert.deepEqual(
    page.wire.map(({ range }) => range),
    [seekRange(5), seekRange(6), seekRange(7)],
  )
}

// A second representation in playurl used to start network detection before the first
// media transfer. The current 720p representation is supplied only by the player's MPD.
// With v2.4.3 use installZone(page, true/false) here to separate grouping from a direct 403.
async function startupSeek(artifact: Artifact, denied: boolean, backups: 0 | 1 | 2) {
  await onPage(async (page) => {
    const { video, clock } = page
    const { pointer } = progressBar(page)
    const origin = page.hosts[0]!
    const { entry } = playerManifest(page, 2, origin, true)
    const url = entry.base_url
    const backup = entry.backup_url[0]!
    video.buffer = 90
    const transfers = segmentWire(page, alternative, undefined, 90, denied)
    page.start(artifact)
    const handler = page.fetchHandler
    page.fetchHandler = async (request) => {
      assert.equal(request.url, api)
      const other = {
        ...entry,
        id: 120,
        height: 2160,
        bandwidth: 8_000_000,
        base_url: url.replace('30080', '30120'),
        backup_url: [],
      }
      return Response.json({ code: 0, data: { dash: { video: [other], audio: [] } } })
    }
    await websiteRead(page, api)
    page.fetchHandler = handler
    await progressPlayback(page, 3)
    await Promise.all([
      transfers.send(9, url).then(async (response) => {
        assert.equal(response.status, denied ? 403 : 206)
        if (!denied) await consumeSegment(response)
      }),
      clock.advance(350),
    ])
    assert.equal(transfers.probes(), 3)
    assert.equal(transfers.wire[0]?.host, first, 'startup chose the generated catalog route')
    const primary = denied ? origin : first
    for (const part of [10, 11]) await transfers.read(part, url)
    const details = page.details()
    assert.ok(
      !details.includes('表示選擇：待確認'),
      'exact original deliveries must confirm the selected video',
    )
    assert.ok(details.includes('選定路線：' + primary), 'retain the confirmed primary')
    await progressPlayback(page, 12)
    for (const part of [15, 16]) await transfers.read(part, url)
    await progressPlayback(page, 2)
    const parts = [12, 13].slice(0, backups)
    for (const part of parts) {
      video.currentTime += 0.7
      video.frames += 20
      await transfers.read(part, backup)
    }
    await transfers.read(14, url)
    await progressPlayback(page, 1)
    const recorded = videoSamples(page, alternative).filter((s) => s.source === 'transport')
    assert.equal(recorded.length, backups)
    assert.ok(recorded.every((s) => s.outcome === 'success' && s.elapsedMs === 50))
    const start = clock.relative()
    pointer('pointerdown')
    pointer('pointerup')
    await clock.advance(6)
    video.buffered.length = 0
    video.readyState = 1
    video.currentTime = 240
    video.seeking = true
    video.dispatchEvent(new PageEvent('seeking', { trusted: true }))
    await clock.advance(36)
    await transfers.read(3, url)
    await transfers.read(4, url)
    // Authorizing a website-selected backup never permits rewriting the locked origin.
    const after = !denied && backups === 2 ? alternative : primary
    assert.equal(transfers.wire.at(-2)?.at, start + 42)
    assert.deepEqual(
      transfers.wire.map(({ host, range }) => [host, range]),
      [
        [first, seekRange(9)],
        ...[10, 11, 15, 16].map((part) => [primary, seekRange(part)]),
        ...parts.map((part) => [alternative, seekRange(part)]),
        [primary, seekRange(14)],
        [after, seekRange(3)],
        [after, seekRange(4)],
      ],
    )
    assert.equal(page.wire.length, 0)
    if (denied) await lockedTransfers(page, url, backup)
    assert.equal(transfers.probes(), 3)
    assert.equal(page.zoneRequests.length, 0)
    assert.equal(page.memory.has(network), false)
  })
}

async function standbyHealth(artifact: Artifact, sufficient: boolean) {
  await onPage(async (page) => {
    page.video.seeking = true
    page.video.buffer = 80
    const primary = setup(page, artifact, false)
    const untested = page.hosts[0]!
    page.remoteSettings({ catalogOverrides: catalogOverrides([first, alternative, untested]) })
    await acceptManifest(page, primary, false)
    const backup = page.mediaUrl('video', alternative)
    // First is retained as the standby once the player selects its advertised backup.
    const transfers = segmentWire(page, alternative, undefined, sufficient ? 80 : 350)
    for (const part of [12, 13, 14, 15]) await transfers.read(part, part < 14 ? primary : backup)
    assert.deepEqual(
      transfers.wire.map((row) => row.host),
      [first, first, alternative, alternative],
    )
    assert.equal(transfers.probes(), 0)
    const probes: string[] = []
    page.fetchHandler = async (request) => {
      probes.push(new URL(request.url).hostname)
      return Object.defineProperty(new Response(null, { status: 503 }), 'url', {
        value: request.url,
      })
    }
    await progressPlayback(page, 25)
    const details = page.details()
    assert.ok(details.includes('選定路線：' + alternative), 'website backup became primary')
    assert.match(details, /穩定進度：2\d 次/)
    const meta = page.memory.get('bilicdn.v2.meta') as
      | {
          lastChallengeAt?: number
          catalogCursor?: number
        }
      | undefined
    assert.deepEqual(probes, sufficient ? [] : [untested])
    assert.equal(!!meta?.lastChallengeAt, !sufficient)
    assert.equal(meta?.catalogCursor ?? 0, sufficient ? 0 : 1)
    assert.equal(page.wire.length, 0)
    assert.equal(page.zoneRequests.length, 0)
  })
}

async function playbackDeadline(artifact: Artifact, rate: number, interrupted: boolean) {
  await onPage(async (page) => {
    const { video, clock } = page
    Object.assign(video, {
      playbackRate: rate,
      currentTime: 0,
      frames: 1,
      buffer: 0,
      readyState: 2,
    })
    video.buffered.length = 0
    await loadManifest(page, artifact)
    await websiteRead(page, page.mediaUrl('video'))
    video.seeking = false
    assert.equal(
      page.observations.find(
        (row) => row.kind === 'dispatch' && row.media === 'video' && row.value === 'website',
      )?.at,
      100,
    )
    for (let second = 1; second <= 60; second++) {
      if (interrupted && [1, 2, 10].includes(second)) {
        video.currentTime += rate
        video.frames += 30
      }
      await clock.advance(1000)
    }
    assert.deepEqual(
      page.observations.filter((row) => row.kind === 'reload').map((row) => row.at),
      [interrupted ? 15000 : 20000],
    )
  })
}

async function dragAcrossTick(artifact: Artifact, rate: number) {
  await onPage(async (page) => {
    const { clock, video } = page
    const { pointer } = progressBar(page)
    const { wire, read, probes } = await apiHistory(page, artifact, rate)
    const before = probes()
    await clock.advance(990 - (clock.relative() % 1000))
    const at = clock.relative()
    const events: boolean[] = []
    video.addEventListener('seeking', (event) => events.push(event.isTrusted))
    pointer('pointerdown')
    video.buffered.length = 0
    Object.assign(video, { readyState: 1, currentTime: 240, seeking: true })
    await clock.advance(20)
    pointer('pointerup')
    await clock.advance(5)
    video.dispatchEvent(new PageEvent('seeking', { trusted: true }))
    await clock.advance(9)
    await read(3, page.mediaUrl('video', alternative))
    await clock.advance(100)
    assert.deepEqual(wire.slice(4), [{ host: first, range: seekRange(3), at: at + 34 }])
    assert.equal(probes(), before)
    assert.deepEqual(events, [true])
    assert.equal(video.currentTime, 240)
    assert.equal(video.playbackRate, rate)
  })
}

function dashReply(primary: string, backup?: string) {
  const entry = {
    id: 80,
    codecid: 7,
    codecs: 'avc1.640028',
    height: 720,
    bandwidth: 4_000_000,
    base_url: primary,
    backup_url: backup ? [backup] : [],
  }
  return Response.json({ code: 0, data: { dash: { video: [entry], audio: [] } } })
}

async function dashOutput(response: Response) {
  type Row = { base_url: string; backup_url: string[] }
  assert.equal(response.status, 200)
  const result = (await response.json()) as {
    code: number
    data: { dash: { video: Row[]; audio: Row[] } }
  }
  assert.equal(result.code, 0)
  return result.data.dash
}

async function pendingStartup(artifact: Artifact, seek: boolean) {
  await onPage(async (page) => {
    const { video, clock } = page
    const sent: { at: number; range: string | null }[] = []
    const probes: AbortSignal[] = []
    const events: boolean[] = []
    video.addEventListener('seeking', (event) => events.push(event.isTrusted))
    video.seeking = true
    const origin = page.mediaUrl('video', first)
    const backup = page.mediaUrl('video', alternative)
    const next = api.replace('100001', '100002')
    page.remoteSettings({
      considerNativeSources: seek,
      fixedHost: null,
      catalogOverrides: seek ? catalogOverrides([first, alternative]) : {},
    })
    page.fetchHandler = async (request) => {
      if (request.url === api) return seek ? dashReply(origin, backup) : dashReply(backup)
      if (request.url === next) return dashReply(origin.replaceAll('100001', '100002'))
      if (!request.headers.has('x-site-segment')) {
        probes.push(request.signal)
        return new Promise<Response>((_, reject) =>
          request.signal.addEventListener('abort', () => reject(request.signal.reason), {
            once: true,
          }),
        )
      }
      sent.push({ at: clock.relative(), range: request.headers.get('Range') })
      return new Response(null, { status: 204 })
    }
    page.start(artifact)
    await clock.advance(0)
    const fetch = page.window.fetch as typeof globalThis.fetch
    await dashOutput(await fetch(api))
    video.seeking = false
    const segment = (range: string) =>
      fetch(seek ? origin : backup, { headers: { Range: range, 'x-site-segment': '1' } })
    const firstRead = segment('bytes=0-65535')
    await clock.advance(100)
    const count = probes.length
    assert.ok(count > 0 && sent.length === 0)
    if (seek) {
      Object.assign(video, { seeking: true, currentTime: 230, readyState: 1, buffer: 0 })
      video.dispatchEvent(new PageEvent('seeking', { trusted: true }))
      const second = segment('bytes=65536-131071')
      await clock.advance(3000)
      assert.deepEqual(
        (await Promise.all([firstRead, second])).map((r) => r.status),
        [204, 204],
      )
      assert.deepEqual(sent, [
        { at: 100, range: 'bytes=65536-131071' },
        { at: 100, range: 'bytes=0-65535' },
      ])
      assert.deepEqual(events, [true])
    } else {
      await Promise.all([
        assert.rejects(firstRead, /blocked stale media request/),
        fetch(next)
          .then(dashOutput)
          .then(() => clock.advance(3000)),
      ])
      assert.deepEqual(sent, [])
    }
    assert.equal(probes.length, count)
    assert.ok(probes.every((signal) => signal.aborted))
  })
}

async function rejectedConnection(artifact: Artifact) {
  await onPage(async (page) => {
    const { clock, video } = page
    const url = page.mediaUrl('video', first)
    page.manualXhr = true
    video.seeking = true
    const probes: { host: string; at: number }[] = []
    page.remoteSettings({ considerNativeSources: false, fixedHost: null })
    page.fetchHandler = async (request) => {
      if (request.url === api) return dashReply(url)
      probes.push({ host: new URL(request.url).hostname, at: clock.relative() })
      return new Response(null, { status: 503 })
    }
    page.start(artifact)
    await clock.advance(0)
    const fetch = page.window.fetch as typeof globalThis.fetch
    await dashOutput(await fetch(api))
    for (const status of [403, 0, 0]) {
      const xhr = page.xhr()
      xhr.open('GET', url)
      xhr.setRequestHeader('Range', 'bytes=0-65535')
      xhr.send()
      await clock.advance(20)
      if (status) xhr.complete('', status)
      else xhr.fail()
      await clock.advance(20)
    }
    video.seeking = false
    video.buffer = 0
    await clock.advance(62000)
    const hosts = page.wire.map((row) => new URL(row.url).hostname)
    assert.equal(new Set(hosts).size, 3)
    assert.deepEqual(
      probes.map((row) => row.at),
      [3000, 6000, 11000, 21000, 41000, 61000],
    )
    assert.ok(probes.every((row) => row.host !== hosts[0]))
  })
}

async function opaqueBackup(artifact: Artifact, fixed: boolean) {
  await onPage(async (page) => {
    page.video.seeking = true
    page.remoteSettings({ considerNativeSources: false, fixedHost: fixed ? first : null })
    page.fetchHandler = async () =>
      dashReply(
        'https://upos-hz-mirrorakam.akamaized.net/opaque/fixture',
        page.mediaUrl('video', alternative),
      )
    page.start(artifact)
    await page.clock.advance(0)
    const fetch = page.window.fetch as typeof globalThis.fetch
    const row = (await dashOutput(await fetch(api))).video[0]!
    assert.equal(row.base_url, page.mediaUrl('video', first))
    if (fixed) assert.deepEqual(row.backup_url, [])
  })
}

async function separatedAudio(artifact: Artifact, variant: 'dolby' | 'flac') {
  await onPage(async (page) => {
    page.video.seeking = true
    const src = page.mediaUrl('audio', alternative)
    const audio = (url: string) => ({
      id: 30280,
      bandwidth: 192000,
      base_url: url,
      backup_url: [],
      codecs: 'mp4a.40.2',
      mime_type: 'audio/mp4',
    })
    const sent: { url: string; range: string | null }[] = []
    let revision = 0
    page.remoteSettings({ considerNativeSources: false, fixedHost: null })
    page.fetchHandler = async (request) => {
      if (request.url === api) {
        const other = ++revision === 1 ? src : src + '?revision=2'
        return Response.json({
          code: 0,
          data: { dash: { video: [], audio: [audio(src)], [variant]: { audio: audio(other) } } },
        })
      }
      sent.push({ url: request.url, range: request.headers.get('Range') })
      return new Response(null, { status: 204 })
    }
    page.start(artifact)
    await page.clock.advance(0)
    const fetch = page.window.fetch as typeof globalThis.fetch
    const read = async () => (await dashOutput(await fetch(api))).audio[0]!
    await read()
    await read()
    const row = await read()
    const backup = row.backup_url[0]
    assert.ok(backup && backup !== row.base_url)
    await fetch(backup, { headers: { Range: 'bytes=0-65535' } })
    assert.deepEqual(sent, [{ url: backup, range: 'bytes=0-65535' }])
  })
}

export const v240Cases: readonly ArtifactCase[] = [
  ...[1, 2].flatMap((rate): ArtifactCase[] => [
    {
      name: 'V246 cold startup respects its four-second deadline at ' + rate + 'x',
      run: (artifact) => playbackDeadline(artifact, rate, false),
    },
    {
      name: 'V246 brief progress keeps one stall reload at ' + rate + 'x',
      run: (artifact) => playbackDeadline(artifact, rate, true),
    },
    {
      name: 'V246 a drag across a monitor tick retains the faster route at ' + rate + 'x',
      run: (artifact) => dragAcrossTick(artifact, rate),
    },
  ]),
  {
    name: 'V246 seeking releases both website reads without an extra wake',
    run: (artifact) => pendingStartup(artifact, true),
  },
  {
    name: 'V246 switching CID retires the waiting Catalog request',
    run: (artifact) => pendingStartup(artifact, false),
  },
  {
    name: 'V246 a rejected station permits bounded connection checks elsewhere',
    run: rejectedConnection,
  },
  {
    name: 'V246 a trusted backup supplies the Catalog source',
    run: (artifact) => opaqueBackup(artifact, false),
  },
  {
    name: 'V246 a trusted backup supplies only the fixed station',
    run: (artifact) => opaqueBackup(artifact, true),
  },
  {
    name: 'V246 Dolby separation allows an unambiguous backup again',
    run: (artifact) => separatedAudio(artifact, 'dolby'),
  },
  {
    name: 'V246 FLAC separation allows an unambiguous backup again',
    run: (artifact) => separatedAudio(artifact, 'flac'),
  },
  {
    name: 'V244 common history informs the first MPD dispatch before any playback tick',
    run: immediateHistory,
  },
  ...[true, false].map((sufficient) => ({
    name: 'V244 ordinary health with ' + (sufficient ? 'adequate' : 'inadequate') + ' standby',
    run: (artifact: Artifact) => standbyHealth(artifact, sufficient),
  })),
  {
    name: 'V244 direct catalog 403 confirms the origin and preserves exact native MPD backups',
    run: (artifact) => startupSeek(artifact, true, 2),
  },
  ...([0, 1, 2] as const).map((count) => ({
    name: 'V244 startup and first seek with ' + count + ' authorized standby transfers',
    run: (artifact: Artifact) => startupSeek(artifact, false, count),
  })),
  ...seekCases('mpd-stable', 'MPD-only stable playback '),
  ...seekCases('mpd-history', 'MPD-only '),
  ...seekCases('mpd-backup', 'MPD-only player backup '),
  ...seekCases('playurl', ''),
  ...[1, 2].flatMap((rate) =>
    dragConditions.map(([condition, description]) => ({
      name: 'V245 SeekKick at ' + rate + 'x ' + description,
      run: (artifact: Artifact) => seekKick(artifact, rate, condition),
    })),
  ),
  {
    name: 'V245 SeekKick at 1.5x wakes without any pointer event',
    run: (artifact) => seekKick(artifact, 1.5, 'native'),
  },
  {
    name: 'V245 SeekKick at 1.5x cancels when disabled before 100 ms',
    run: (artifact) => seekKick(artifact, 1.5, 'disabled'),
  },
  ...[undefined, true, false].map((enabled) => ({
    name: 'V244 common history without zone lookup or switch, legacy grouping ' + String(enabled),
    run: (artifact: Artifact) => sharedHistory(artifact, enabled),
  })),
  {
    name: 'V244 rejected and accepted playurl never trigger network detection',
    run: (artifact) =>
      onPage(async (page) => {
        page.fetchHandler = async () => Response.json({ code: -1, data: null })
        await loadManifest(page, artifact)
        page.fetchHandler = null
        await websiteRead(page, api)
        assert.equal(page.zoneRequests.length, 0)
      }),
  },
  ...(['script disabled', 'invalid preference', 'missing lock', 'offline'] as const).map(
    (reason) => ({
      name: 'V244 playback skips zone lookup with ' + reason,
      run: (artifact: Artifact) =>
        onPage(async (page) => {
          if (reason === 'script disabled') page.remoteSettings({ disabled: true })
          if (reason === 'invalid preference')
            page.memory.set(network, { schema: 1, enabled: true, generation: -1, groups: [] })
          if (reason === 'missing lock')
            Reflect.deleteProperty(page.window.navigator as object, 'locks')
          if (reason === 'offline')
            Object.assign(page.window.navigator as object, { onLine: false })
          await loadManifest(page, artifact)
          await play(page)
          assert.equal(page.zoneRequests.length, 0)
        }),
    }),
  ),
  {
    name: 'V240 failed lifecycle startup withdraws hooks, timers and subscriptions',
    run: initializationFailure,
  },
]
