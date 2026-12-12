import assert from 'node:assert/strict'
import { setImmediate } from 'node:timers/promises'
import { type Artifact, type ArtifactCase } from './fixture.mts'
import { small, large, total, withAudio, send, samples } from './audio-range-page.mts'

type Selection = {
  name: string
  age?: number
  backup?: boolean
  fixed?: boolean
  range?: string
  duplicate?: boolean
  ifRange?: string
  unidentifiedLength?: boolean
  redirect?: boolean
  alternative?: boolean
}
const selections: Selection[] = [
  { name: 'no legal B retains the original URL', backup: false },
  { name: 'fixed A remains eligible with a legal B', fixed: true },
  { name: 'a 14999 ms observation still avoids A', age: 14999, alternative: true },
  { name: 'a 15000 ms observation expires at the boundary', age: 15000 },
  { name: 'no Content-Length does not avoid A', unidentifiedLength: true },
  { name: 'changed final response path does not avoid A', redirect: true },
  { name: 'If-Range fallback does not avoid A', ifRange: '"fixture"' },
  { name: 'open-ended request does not avoid A', range: 'bytes=500000-' },
  { name: 'suffix request does not avoid A', range: 'bytes=-45437' },
  { name: 'multipart request does not avoid A', range: 'bytes=0-9,20-29' },
  { name: 'repeated Range headers do not avoid A', duplicate: true },
]
async function selection(artifact: Artifact, row: Selection) {
  await withAudio(
    artifact,
    row.fixed ? 'Catalog' : 'Native',
    async (page, f) => {
      if (row.fixed) {
        page.remoteSettings({ fixedHost: f.a })
        await setImmediate()
      }
      const a = page.xhr()
      if (row.duplicate) {
        a.open('GET', f.primary)
        a.setRequestHeader('Range', small)
        a.setRequestHeader('Range', small)
        a.send()
      } else send(a, f.primary, row.range ?? small, 6200, row.ifRange)
      assert.equal(page.wire[0]?.url, f.primary)
      f.setTick(1200)
      a.receiveHeaders(
        200,
        row.unidentifiedLength ? {} : { 'Content-Length': String(total) },
        row.redirect ? f.primary + '?other=path' : f.primary,
      )
      assert.equal(a.readyState, 2)
      f.setTick(1200 + (row.age ?? 2))
      const retry = page.xhr()
      send(retry, f.primary, small, 4100)
      assert.deepEqual(
        page.wire.slice(1).map((w) => [w.url, w.range, w.timeout]),
        [[row.alternative ? f.secondary : f.primary, small, 4100]],
      )
      a.abort()
      retry.abort()
    },
    row.backup ?? true,
  )
}

type Recovery = {
  name: string
  older?: boolean
  range?: string
  contentRange?: string | null
  length?: number | null
  terminal?: 'headers' | 'abort'
}
const recoveries: Recovery[] = [
  { name: 'newer exact 206 load cannot clear the matching A observation' },
  { name: 'older exact 206 load cannot clear a newer oversized A response', older: true },
  {
    name: 'a different closed request on A cannot clear the observation',
    range: 'bytes=600000-645436',
    contentRange: 'bytes 600000-645436/13449406',
  },
  { name: 'a hidden Content-Range cannot clear the observation', contentRange: null },
  { name: 'a hidden Content-Length cannot clear the observation', length: null },
  {
    name: 'a contained subset cannot clear the observation',
    contentRange: 'bytes 500000-519999/13449406',
    length: 20000,
  },
  { name: 'a 206 load with inconsistent length cannot clear the observation', length: 45436 },
  { name: 'exact 206 headers without load cannot clear the observation', terminal: 'headers' },
  { name: 'exact 206 followed by site abort cannot clear the observation', terminal: 'abort' },
]
async function recovery(artifact: Artifact, row: Recovery) {
  await withAudio(artifact, 'Native', async (page, f) => {
    const a = page.xhr(),
      corroboration = page.xhr()
    const requests = row.older
      ? ([
          [corroboration, row.range ?? small],
          [a, small],
        ] as const)
      : ([
          [a, small],
          [corroboration, row.range ?? small],
        ] as const)
    for (const [xhr, range] of requests) send(xhr, f.primary, range, 4100)
    assert.deepEqual(
      page.wire.map((w) => [w.url, w.range]),
      requests.map(([, range]) => [f.primary, range]),
    )
    f.setTick(1200)
    a.receiveHeaders(200, { 'Content-Length': String(total) })
    f.setTick(1300)
    const returned = new Headers()
    if (row.contentRange !== null)
      returned.set('Content-Range', row.contentRange ?? 'bytes 500000-545436/13449406')
    if (row.length !== null) returned.set('Content-Length', String(row.length ?? 45437))
    corroboration.receiveHeaders(206, returned)
    if (row.terminal === 'abort') corroboration.abort()
    else if (row.terminal !== 'headers') corroboration.finish('x'.repeat(row.length ?? 45437))
    f.setTick(1350)
    const retry = page.xhr()
    send(retry, f.primary, small, 3150)
    assert.deepEqual(
      page.wire.slice(2).map((w) => [w.url, w.range, w.timeout]),
      [[f.secondary, small, 3150]],
    )
    if (row.terminal === 'headers') corroboration.abort()
    a.abort()
    retry.abort()
  })
}
async function reuse(artifact: Artifact) {
  await withAudio(artifact, 'Native', async (page, f) => {
    const xhr = page.xhr()
    let reused = 0
    xhr.addEventListener(
      'readystatechange',
      (event) => {
        if (xhr.readyState !== 2 || reused) return
        assert.ok(event.isTrusted)
        reused++
        event.stopImmediatePropagation()
        send(xhr, f.primary, small, 3500)
      },
      { capture: true },
    )
    send(xhr, f.primary, small, 3100)
    f.setTick(1200)
    xhr.receiveHeaders(200, { 'Content-Length': String(total) })
    assert.equal(reused, 1)
    assert.deepEqual(
      page.wire.map((w) => [w.url, w.range, w.timeout]),
      [
        [f.primary, small, 3100],
        [f.secondary, small, 3500],
      ],
    )
    xhr.receiveHeaders(206, {
      'Content-Length': '45437',
      'Content-Range': 'bytes 500000-545436/13449406',
    })
    xhr.finish('b'.repeat(45437))
    assert.equal(xhr.status, 206)
    await setImmediate()
    assert.deepEqual(samples(page, f.a), [])
    assert.equal(samples(page, f.b)[0]?.outcome, 'success')
  })
}
async function unrelatedTransport(artifact: Artifact, surface: 'Fetch' | 'video XHR') {
  await withAudio(artifact, 'Native', async (page, f) => {
    page.video.seeking = true
    const pending = page.xhr()
    send(pending, f.primary, small, 3000)
    f.setTick(1200)
    pending.receiveHeaders(200, { 'Content-Length': String(total) })
    f.setTick(1250)
    if (surface === 'Fetch') {
      const native: [string, string | null][] = []
      page.fetchHandler = async (req) => {
        native.push([req.url, req.headers.get('range')])
        const result = new Response('ordinary fetch', {
          status: 200,
          headers: { 'Content-Length': '14' },
        })
        Object.defineProperty(result, 'url', { value: req.url })
        return result
      }
      const website = page.window.fetch as typeof fetch
      assert.equal(
        await (
          await website(f.primary, { headers: { Range: small, 'If-Range': '"fixture"' } })
        ).text(),
        'ordinary fetch',
      )
      assert.deepEqual(native, [[f.primary, small]])
    } else {
      assert.equal(new URL(f.video).host, f.a)
      const video = page.xhr()
      send(video, f.video, small, 3200)
      await page.clock.advance(0)
      assert.deepEqual(
        page.wire.slice(1).map((w) => [w.url, w.range]),
        [[f.video, small]],
      )
      video.receiveHeaders(206, {
        'Content-Length': '45437',
        'Content-Range': 'bytes 500000-545436/13449406',
      })
      f.setTick(1350)
      video.finish('v'.repeat(45437))
      await setImmediate()
      assert.equal(samples(page, f.a, 'video')[0]?.outcome, 'success')
    }
    const retry = page.xhr()
    send(retry, f.primary, small, 3700)
    assert.deepEqual(
      page.wire.slice(-1).map((w) => [w.url, w.range, w.timeout]),
      [[f.secondary, small, 3700]],
    )
    pending.abort()
    retry.abort()
  })
}

async function crossTransportRanges(artifact: Artifact) {
  await withAudio(artifact, 'Native', async (page, f) => {
    page.video.seeking = true
    const website = page.window.fetch as typeof fetch
    const sent: [string, string | null][] = []
    page.fetchHandler = async (req) => {
      sent.push([req.url, req.headers.get('Range')])
      const video = req.url === f.video
      const result = new Response('v'.repeat(video ? 80000 : 45437), {
        status: 206,
        headers: {
          'Content-Length': video ? '80000' : '45437',
          'Content-Range': video ? 'bytes 500001-580000/13449406' : 'bytes 500000-545436/13449406',
        },
      })
      Object.defineProperty(result, 'url', { value: req.url })
      return result
    }
    const audio = page.xhr()
    send(audio, f.primary, small, 6200)
    f.setTick(1200)
    audio.receiveHeaders(200, { 'Content-Length': String(total) })
    const video = await website(f.video, { headers: { Range: large } })
    assert.equal(video.status, 206)
    assert.equal(video.bodyUsed, false)
    const videoRetry = page.xhr()
    send(videoRetry, f.video, large, 3100)
    await page.clock.advance(0)
    const audioRetry = await website(f.primary, { headers: { Range: small } })
    assert.deepEqual(sent, [
      [f.video, large],
      [f.secondary, small],
    ])
    assert.deepEqual(
      page.wire.map((w) => [w.url, w.range, w.timeout]),
      [
        [f.primary, small, 6200],
        [page.mediaUrl('video', f.b), large, 3100],
      ],
    )
    assert.equal(audio.readyState, 2)
    assert.equal((await video.text()).length, 80000)
    assert.equal((await audioRetry.text()).length, 45437)
    videoRetry.receiveHeaders(206, {
      'Content-Length': '80000',
      'Content-Range': 'bytes 500000-579999/13449406',
    })
    f.setTick(1400)
    videoRetry.finish('b'.repeat(80000))
    audio.abort()
    await setImmediate()
    assert.deepEqual(samples(page, f.a), [])
    assert.deepEqual(samples(page, f.a, 'video'), [])
    assert.equal(samples(page, f.b)[0]?.outcome, 'success')
    assert.equal(samples(page, f.b, 'video')[0]?.outcome, 'success')
  })
}

export const audioRangePolicyCases: ArtifactCase[] = [
  {
    name: 'Media Range audio XHR and video Fetch independently reroute the other transport before body completion',
    run: crossTransportRanges,
  },
  ...selections.map((row) => ({
    name: 'Audio Range ' + row.name,
    run: (artifact: Artifact) => selection(artifact, row),
  })),
  ...recoveries.map((row) => ({
    name: 'Audio Range ' + row.name,
    run: (artifact: Artifact) => recovery(artifact, row),
  })),
  {
    name: 'Audio Range website can stop propagation and reuse its original XHR at headers',
    run: reuse,
  },
  ...(['Fetch', 'video XHR'] as const).map((surface) => ({
    name:
      'Audio Range ' +
      (surface === 'Fetch' ? 'If-Range Fetch' : surface) +
      ' keeps A and cannot clear the pending audio XHR observation',
    run: (artifact: Artifact) => unrelatedTransport(artifact, surface),
  })),
]
