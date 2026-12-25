import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import {
  ArtifactPage,
  PageEvent,
  PageNode,
  type ArtifactCase,
  type Artifact,
  zoneUrl,
} from './fixture.mts'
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

function grouping(center: PageNode) {
  click(center, 'CDN')
  const input = center
    .querySelectorAll('input')
    .find((node) => node.getAttribute('aria-label') === '依網路環境分組學習')
  assert.ok(input && 'checked' in input)
  return input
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

async function loadManifest(page: ArtifactPage, artifact: Artifact, expected: 0 | 1) {
  // Keep the monitor fallback inactive while testing the playurl path.
  page.video.seeking = true
  page.start(artifact)
  await page.clock.advance(0)
  assert.equal(page.zoneRequests.length, 0, 'installation alone must not start a lookup')
  await websiteRead(page, api)
  assert.equal(page.zoneRequests.length, expected, 'check the decision before media progress')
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

async function preference(artifact: Artifact) {
  const saved = new Map<string, unknown>()
  await onPage(async (page) => {
    page.start(artifact)
    const center = page.openCenter()
    const input = grouping(center)
    assert.equal(input.checked, true)
    input.checked = false
    input.dispatchEvent(new PageEvent('change'))
    await page.clock.advance(0)
    assert.equal(input.checked, true, 'an untrusted change must roll back')
    assert.equal(page.memory.has(network), false)
    input.checked = false
    input.dispatchEvent(new PageEvent('change', { trusted: true }))
    await page.clock.advance(0)
    assert.equal(input.checked, false)
    assert.equal((page.memory.get(network) as { enabled: boolean }).enabled, false)
    for (const [key, value] of page.memory) saved.set(key, structuredClone(value))
  })
  await onPage(async (page) => {
    for (const [key, value] of saved) page.memory.set(key, value)
    await loadManifest(page, artifact, 0)
    await play(page)
    assert.equal(page.zoneRequests.length, 0)
    const center = page.openCenter()
    assert.equal(grouping(center).checked, false)
    for (const [tool, expected] of [
      ['清除紀錄', false],
      ['還原預設', true],
    ] as const) {
      click(center, '維護工具')
      click(center, tool)
      click(center, '確認執行')
      await page.clock.advance(0)
      assert.match(center.querySelector('.tool-status')?.textContent ?? '', /^已/)
      assert.equal(grouping(center).checked, expected)
      assert.equal((page.memory.get(network) as { enabled: boolean }).enabled, expected)
    }
  })
}

function installZone(page: ArtifactPage, valid: boolean) {
  // Use the real hash with deterministic completion under the virtual page clock.
  const digests: string[] = []
  Object.assign(page.window.crypto as object, {
    subtle: {
      digest: async (algorithm: string, bytes: Uint8Array) => {
        digests.push(algorithm + ' ' + new TextDecoder().decode(bytes))
        return Uint8Array.from(createHash(algorithm).update(bytes).digest()).buffer
      },
    },
  })
  page.zoneHandler = async (request) =>
    Object.defineProperty(
      Response.json({
        code: 0,
        data: {
          country_code: 'TW',
          province: 'TestRegion',
          isp: valid ? 'TestISP' : '',
          ip: '192.0.2.16',
        },
      }),
      'url',
      { value: request.url },
    )
  return digests
}

async function lookup(artifact: Artifact, valid: boolean) {
  await onPage(async (page) => {
    const digests = installZone(page, valid)
    await loadManifest(page, artifact, 1)
    await play(page)
    assert.equal(page.zoneRequests.length, 1)
    const request = page.zoneRequests[0]!
    assert.equal(request.url, zoneUrl)
    assert.equal(request.method, 'GET')
    assert.equal(request.credentials, 'omit')
    assert.equal(request.redirect, 'error')
    assert.equal(request.cache, 'no-store')
    assert.equal(request.referrerPolicy, 'no-referrer')
    assert.equal(request.body, null)
    assert.deepEqual([...request.headers], [])
    const saved = page.memory.get(network) as
      { groups: { id: string; rows: { kind: string; samples: unknown[] }[] }[] } | undefined
    assert.doesNotMatch(JSON.stringify([...page.memory]), /testisp|testregion|192\.0\.2\.16/i)
    assert.ok(page.memory.has(evidence))
    if (valid) {
      const labels = '["tw","testregion","testisp"]'
      assert.deepEqual(digests, ['SHA-256 ' + labels])
      assert.equal(saved?.groups.length, 1)
      const group = saved.groups[0]!
      assert.equal(group.id, createHash('sha256').update(labels).digest('hex'))
      assert.equal(group.rows[0]?.kind, 'video')
      assert.equal(group.rows[0]?.samples.length, 2)
    } else {
      assert.deepEqual(digests, [])
      assert.equal(saved?.groups.length ?? 0, 0)
    }
  })
}

async function cancelLookup(artifact: Artifact) {
  await onPage(async (page) => {
    page.zoneHandler = async (request) =>
      new Promise<Response>((_, reject) => {
        request.signal.addEventListener('abort', () => reject(request.signal.reason), {
          once: true,
        })
      })
    await loadManifest(page, artifact, 1)
    const signal = page.zoneRequests[0]!.signal
    assert.equal(signal.aborted, false)
    const input = grouping(page.openCenter())
    input.checked = false
    input.dispatchEvent(new PageEvent('change', { trusted: true }))
    assert.equal(signal.aborted, true)
    await page.clock.advance(4000)
    assert.equal(page.zoneRequests.length, 1)
    assert.equal((page.memory.get(network) as { enabled: boolean }).enabled, false)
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
  ['late', 'never wakes while dragging or on a release past the deadline'],
  ['untrusted', 'rejects an untrusted seeking event'],
  ['buffered', 'skips a buffered target'],
  ['xhr', 'skips an in-flight XHR'],
  ['fetch', 'skips even a Fetch that finishes before 100 ms'],
] as const
type DragCondition = (typeof dragConditions)[number][0]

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

async function seekKick(artifact: Artifact, rate: number, condition: DragCondition) {
  await onPage(async (page) => {
    const { video, clock } = page
    const { progress, pointer } = progressBar(page)
    video.playbackRate = rate
    await loadManifest(page, artifact, 1)
    await play(page)
    assert.equal(page.requests.size, 0)
    const baseline = page.observations.length
    const events: { trusted: boolean; at: number }[] = []
    video.addEventListener('seeking', (event) => {
      events.push({ trusted: event.isTrusted, at: clock.relative() })
    })
    pointer('pointerdown')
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
    const xhr = condition === 'xhr' ? page.xhr() : null
    if (xhr) {
      page.manualXhr = true
      xhr.open('GET', page.mediaUrl('video'))
      xhr.send()
    }
    // A trusted release authorizes the wake. Native seeking starts the 100 ms window.
    await clock.advance(condition === 'late' ? 125 : 25)
    assert.deepEqual(events, onRelease ? [] : [original])
    if (xhr) assert.equal(page.wire.length, 1)
    pointer('pointerup')
    const shortFetch = condition === 'fetch'
    if (condition !== 'late') {
      assert.equal(original.at + 100 - clock.relative(), onRelease ? 100 : 75)
      if (shortFetch) await clock.advance(40)
      const response = shortFetch ? websiteRequest(page, page.mediaUrl('video')) : null
      await clock.advance(original.at + 99 - clock.relative())
      if (response) assert.ok((await response).byteLength)
      assert.deepEqual(events, [original])
      await clock.advance(1)
    }
    const wake = condition === 'held' || onRelease
    const expected = wake ? [original, { trusted: false, at: original.at + 100 }] : [original]
    assert.deepEqual(events, expected)
    pointer('pointerup')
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

function segmentWire(page: ArtifactPage, fast: string, result?: SeekResult, primaryMs = 350) {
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
    assert.equal(request.url, page.mediaUrl('video', host))
    assert.equal(request.headers.get('x-comparison-role'), 'website')
    assert.equal(request.method, 'GET')
    assert.ok(range && range.startsWith('bytes='))
    await new Promise<void>((resolve) => clock.set(resolve, 5))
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
  const read = async (part: number, url: string) => {
    const [read, time] = await Promise.allSettled([
      send(part, url).then(consumeSegment),
      clock.advance(350),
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

async function mpdPlayback(
  page: ArtifactPage,
  artifact: Artifact,
  rate: number,
  source: SeekSource,
  result: SeekResult,
) {
  const url = page.mediaUrl('video', first)
  const stable = source === 'mpd-stable'
  const transfers = segmentWire(page, alternative, result, stable ? 100 : 350)
  const { video, clock } = page
  installZone(page, true)
  video.playbackRate = rate
  video.currentTime = 900
  // Stable playback exercises regular startup first. The seeking cases skip preflight.
  video.seeking = !stable
  page.remoteSettings({
    disabled: false,
    considerNativeSources: false,
    fixedHost: null,
    catalogOverrides: catalogOverrides([first, alternative]),
  })
  page.manualXhr = true
  let reads = 0
  page.core = {
    state: { initialized: true },
    getMpd: () => {
      reads++
      return {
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
      }
    },
  }
  page.start(artifact)
  await clock.advance(1200)
  assert.ok(reads > 0, 'the player supplied the only manifest')
  for (const part of [10, 11]) await transfers.read(part, url)
  const startup = transfers.probes()
  if (stable) assert.ok(startup > 0 && startup <= 2)
  else assert.equal(startup, 0)
  await progressPlayback(page)
  assert.equal(page.zoneRequests.length, 1)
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
  assert.equal(page.zoneRequests.length, 1)
  assert.equal(page.wire.length, 0)
  assert.equal(transfers.probes(), startup)
  return transfers
}

async function mpdHistory(page: ArtifactPage, artifact: Artifact, rate: number) {
  // Reuse only successful downloads recorded by the same IIFE on an earlier page.
  // The grouped samples and their matching evidence record IDs must travel together.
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
    for (const key of [network, evidence]) {
      assert.ok(prior.memory.has(key), key)
      page.memory.set(key, structuredClone(prior.memory.get(key)))
    }
  })
}

type SeekResult = 'complete' | 'cancel' | 'untrusted' | 'shifted' | 'redirected' | 'buffered'
type SeekSource = 'playurl' | 'mpd-history' | 'mpd-backup' | 'mpd-stable'

async function apiPlayback(page: ArtifactPage, artifact: Artifact, rate: number) {
  const { clock, video } = page
  installZone(page, true)
  video.playbackRate = rate
  video.currentTime = 900
  video.seeking = true
  page.remoteSettings({ disabled: false })
  const primary = setup(page, artifact, false)
  await clock.advance(0)
  await acceptManifest(page, primary, false)
  await clock.advance(0)
  assert.equal(page.zoneRequests.length, 1)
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
    type Sample = { source: string; timingBasis: string; elapsedMs: number; ttfbMs: number }
    const saved = page.memory.get(network) as {
      groups: { rows: { host: string; kind: string; samples: Sample[] }[] }[]
    }
    assert.equal(saved.groups.length, 1)
    for (const host of [first, alternative]) {
      const row = saved.groups[0]!.rows.find(
        (entry) => entry.host === host && entry.kind === 'video',
      )
      assert.ok(row)
      const stable = source === 'mpd-stable'
      const bodies = stable ? row.samples.filter((s) => s.source === 'transport') : row.samples
      const primaryCount = stable ? 4 : source === 'mpd-backup' ? 3 : 2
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
      await clock.advance(1000)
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
    const delivery = result === 'cancel' ? response.body!.cancel('site') : consumeSegment(response)
    await Promise.all([delivery, parallel, clock.advance(350)])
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
    assert.equal(video.playbackRate, rate)
    assert.equal(page.wire.length, 0)
    assert.equal(page.zoneRequests.length, 1)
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
  return [1, 2].flatMap((rate) =>
    results.map((result) => ({
      name: version + ' SeekRoute at ' + rate + 'x with ' + label + 'Fetch ' + result,
      run: (artifact: Artifact) => seekRoute(artifact, rate, result, source),
    })),
  )
}

export const v240Cases: readonly ArtifactCase[] = [
  ...seekCases('mpd-stable', 'MPD-only stable playback '),
  ...seekCases('mpd-history', 'MPD-only '),
  ...seekCases('mpd-backup', 'MPD-only player backup '),
  ...seekCases('playurl', ''),
  ...[1, 2].flatMap((rate) =>
    dragConditions.map(([condition, description]) => ({
      name: 'V240 SeekKick at ' + rate + 'x ' + description,
      run: (artifact: Artifact) => seekKick(artifact, rate, condition),
    })),
  ),
  {
    name: 'V240 grouping defaults on, persists opt-out through reload and clear, and resets explicitly',
    run: preference,
  },
  {
    name: 'V240 playback lookup saves only grouped performance under an opaque key',
    run: (artifact) => lookup(artifact, true),
  },
  {
    name: 'V240 incomplete zone data keeps playback ungrouped',
    run: (artifact) => lookup(artifact, false),
  },
  { name: 'V240 grouping opt-out aborts the pending lookup immediately', run: cancelLookup },
  {
    name: 'V240 rejected playurl does not trigger a lookup or consume the next valid opportunity',
    run: (artifact) =>
      onPage(async (page) => {
        page.fetchHandler = async () => Response.json({ code: -1, data: null })
        await loadManifest(page, artifact, 0)
        page.fetchHandler = null
        await websiteRead(page, api)
        assert.equal(page.zoneRequests.length, 1)
      }),
  },
  ...(['script disabled', 'invalid preference', 'missing lock', 'offline'] as const).map(
    (reason) => ({
      name: 'V240 playback skips zone lookup with ' + reason,
      run: (artifact: Artifact) =>
        onPage(async (page) => {
          if (reason === 'script disabled') page.remoteSettings({ disabled: true })
          if (reason === 'invalid preference')
            page.memory.set(network, { schema: 1, enabled: true, generation: -1, groups: [] })
          if (reason === 'missing lock')
            Reflect.deleteProperty(page.window.navigator as object, 'locks')
          if (reason === 'offline')
            Object.assign(page.window.navigator as object, { onLine: false })
          await loadManifest(page, artifact, 0)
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
