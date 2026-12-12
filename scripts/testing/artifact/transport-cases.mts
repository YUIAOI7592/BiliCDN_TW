import assert from 'node:assert/strict'
import { setImmediate } from 'node:timers/promises'
import { ArtifactPage, PageEvent, type Artifact, type ArtifactCase } from './fixture.mts'
import {
  acceptManifest,
  alternative,
  api,
  evidence,
  first,
  openMedia,
  range,
  setup,
  type StoredEvidence,
} from './transport-page.mts'
import { observationCases } from './observation-cases.mts'

function timeoutCount(page: ArtifactPage) {
  const data = page.memory.get(evidence) as StoredEvidence | undefined
  return (
    data?.records['video:' + first]?.samples.filter((row) => row.failureKind === 'timeout')
      .length ?? 0
  )
}
async function captureRetry(
  artifact: Artifact,
  reuse: boolean,
  synthetic = false,
  registration: 'before' | 'after' | 'cached-after' = 'before',
  fixed = false,
) {
  const page = new ArtifactPage()
  let release!: () => void
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  try {
    const locks = (
      page.window.navigator as {
        locks: { request: (name: string, callback: () => unknown) => Promise<unknown> }
      }
    ).locks
    const request = locks.request.bind(locks)
    let evidenceLocks = 0
    locks.request = async (name, callback) => {
      if (name === evidence) {
        evidenceLocks++
        await held
      }
      return await request(name, callback)
    }
    const nativeAdd = page.xhr().addEventListener
    const url = setup(page, artifact, fixed)
    await acceptManifest(page, url, fixed)
    // Seek-originated Auto transfers retain the website's immediate dispatch.
    if (!fixed) page.video.seeking = true
    const xhr = page.xhr()
    const retry = reuse ? xhr : page.xhr()
    if (!reuse) openMedia(retry, url, 3000)
    let captured = 0
    if (registration !== 'before') openMedia(xhr, url, 10)
    const add = registration === 'cached-after' ? nativeAdd : xhr.addEventListener
    add.call(
      xhr,
      'timeout',
      (event) => {
        captured++
        assert.equal(event.isTrusted, !synthetic)
        event.stopImmediatePropagation()
        if (reuse) openMedia(retry, url, 3000)
        retry.send()
      },
      { capture: true, once: true },
    )
    if (registration === 'before') openMedia(xhr, url, 10)
    xhr.send()
    if (synthetic) xhr.dispatchEvent(new PageEvent('timeout'))
    else xhr.expire()
    page.video.seeking = false
    assert.equal(captured, 1)
    assert.deepEqual(
      page.wire.map((row) => [row.method, new URL(row.url).hostname, row.range, row.timeout]),
      [
        ['GET', first, range, 10],
        ['GET', synthetic || fixed ? first : alternative, range, 3000],
      ],
      'two website sends must retain Range and timeout at the native boundary',
    )
    await setImmediate()
    assert.equal(
      timeoutCount(page),
      0,
      'no timeout has been persisted while the evidence lock is held',
    )
    assert.equal(evidenceLocks, 0, 'a network failure alone does not start a persistent write')
    const body = 'b'.repeat(65_536)
    await page.clock.advance(20)
    retry.receiveHeaders(206, { 'Content-Range': 'bytes 65536-131071/262144' })
    await page.clock.advance(50)
    retry.finish(body)
    await setImmediate()
    assert.equal(evidenceLocks, 1)
    assert.equal(timeoutCount(page), 0)
    release()
    await setImmediate()
    assert.equal(timeoutCount(page), synthetic || fixed ? 0 : 1)
    assert.equal(retry.status, 206)
    assert.equal(retry.responseText, body)
    assert.equal(new URL(retry.responseURL).hostname, synthetic || fixed ? first : alternative)
    assert.equal(page.wire.length, 2)
  } finally {
    release()
    await setImmediate()
    await page.close()
  }
}
async function otherTerminal(artifact: Artifact, terminal: 'abort' | 'error' | 'done-reopen') {
  const page = new ArtifactPage()
  try {
    const url = setup(page, artifact)
    await acceptManifest(page, url)
    const xhr = page.xhr()
    openMedia(xhr, url, 10)
    let callbackState: number | undefined
    const retry = terminal === 'done-reopen' ? xhr : page.xhr()
    xhr.addEventListener(
      terminal === 'done-reopen' ? 'readystatechange' : terminal,
      () => {
        callbackState = xhr.readyState
        openMedia(retry, url, 3000)
        retry.send()
      },
      { capture: true, once: true },
    )
    xhr.send()
    if (terminal === 'done-reopen') xhr.expire()
    else if (terminal === 'abort') xhr.abort()
    else xhr.fail()
    assert.equal(callbackState, 4)
    assert.deepEqual(
      page.wire.map((row) => [new URL(row.url).hostname, row.range, row.timeout]),
      [
        [first, range, 10],
        [first, range, 3000],
      ],
    )
    assert.equal(retry.readyState, 1, 'the replacement is still in progress')
    retry.complete('replacement website response', 206)
    assert.equal(retry.responseText, 'replacement website response')
    await setImmediate()
    assert.equal(timeoutCount(page), 0, 'the replacement has no timeout debt')
  } finally {
    await page.close()
  }
}
async function websiteListeners(artifact: Artifact) {
  const page = new ArtifactPage()
  try {
    page.start(artifact)
    const xhr = page.xhr()
    const calls: string[] = []
    const removed = () => {
      calls.push('removed')
    }
    const aborted = new AbortController()
    xhr.addEventListener('timeout', removed, true)
    xhr.removeEventListener('timeout', removed, true)
    xhr.addEventListener('timeout', () => calls.push('aborted'), {
      signal: aborted.signal,
      capture: true,
    })
    aborted.abort()
    xhr.addEventListener(
      'timeout',
      (event) => {
        calls.push('once')
        event.stopImmediatePropagation()
      },
      { once: true, capture: true },
    )
    xhr.addEventListener('timeout', () => calls.push('later'), true)
    xhr.dispatchEvent(new PageEvent('timeout'))
    xhr.dispatchEvent(new PageEvent('timeout'))
    assert.deepEqual(calls, ['once', 'later'])
  } finally {
    await page.close()
  }
}
async function waitingAbort(artifact: Artifact) {
  const page = new ArtifactPage()
  let release!: () => void
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  try {
    let probes = 0
    page.manualXhr = true
    page.fetchHandler = async (request) => {
      assert.ok(
        request.headers.has('range'),
        'only pending startup probes use the native Fetch surface',
      )
      probes++
      await held
      return new Response(null, { status: 204 })
    }
    page.start(artifact)
    const xhr = page.xhr()
    xhr.open('GET', page.mediaUrl('video'))
    const events: [string, number][] = []
    for (const type of ['readystatechange', 'abort', 'error', 'loadend'])
      xhr.addEventListener(type, () => events.push([type, xhr.readyState]))
    xhr.send()
    await page.clock.advance(0)
    assert.ok(probes > 0)
    assert.equal(page.wire.length, 0, 'website send is waiting for the startup probe')
    xhr.abort()
    assert.deepEqual(events, [
      ['readystatechange', 4],
      ['abort', 4],
      ['loadend', 4],
    ])
    assert.equal(xhr.readyState, 0)
    release()
    await setImmediate()
    assert.equal(page.wire.length, 0)
    assert.equal(xhr.readyState, 0)
  } finally {
    release()
    await page.close()
  }
}
async function installation(artifact: Artifact, key: string | null, missing = false) {
  const page = new ArtifactPage()
  try {
    const proto = Object.getPrototypeOf(page.xhr()) as object
    if (key) {
      if (missing) assert.ok(Reflect.deleteProperty(proto, key))
      else Object.defineProperty(proto, key, { configurable: false })
    }
    const before = Object.getOwnPropertyDescriptors(proto)
    const nativeFetch = page.window.fetch
    page.manualXhr = true
    page.fetchHandler = async () => new Response('site native sentinel', { status: 202 })
    page.start(artifact)
    if (key) {
      assert.equal(page.window.fetch, nativeFetch, 'the Fetch companion must be rolled back')
      assert.deepEqual(
        Object.getOwnPropertyDescriptors(proto),
        before,
        'native XHR descriptors must be intact',
      )
      assert.match(page.details(), /請求攔截：無法啟用/)
      const website = page.window.fetch as typeof fetch
      assert.equal(
        await (await website('https://httpdns.bilivideo.com/test')).text(),
        'site native sentinel',
      )
      const xhr = page.xhr()
      xhr.open('GET', api)
      xhr.send()
      xhr.complete('native XHR sentinel', 200)
      assert.equal(
        xhr.responseText,
        missing && key === 'responseText' ? undefined : 'native XHR sentinel',
      )
      assert.equal(xhr.response, missing && key === 'response' ? undefined : 'native XHR sentinel')
      assert.equal(xhr.readyState, missing && key === 'readyState' ? undefined : 4)
    } else {
      assert.notEqual(page.window.fetch, nativeFetch)
      const after = Object.getOwnPropertyDescriptors(proto)
      for (const getter of ['readyState', 'response', 'responseText'])
        assert.notEqual(before[getter]?.get, after[getter]?.get)
      assert.match(page.details(), /請求攔截：運作中/)
      page.remoteSettings({ considerNativeSources: false, fixedHost: first })
      const rawUrl = page.mediaUrl('video', alternative)
      const raw = JSON.stringify({
        code: 0,
        data: {
          dash: {
            video: [
              {
                id: 80,
                height: 720,
                bandwidth: 4_000_000,
                codecs: 'avc1.640028',
                base_url: rawUrl,
              },
            ],
            audio: [],
          },
        },
      })
      for (const type of ['text', 'json']) {
        const xhr = page.xhr()
        xhr.open('GET', api)
        xhr.responseType = type
        xhr.send()
        xhr.complete(raw, 200)
        const value = type === 'text' ? JSON.parse(xhr.responseText) : xhr.response
        if (type === 'text')
          assert.equal(
            xhr.response,
            xhr.responseText,
            'text reads agree on the transformed payload',
          )
        else assert.equal(xhr.response, value, 'JSON reads retain the transformed object')
        assert.equal(value.data.dash.video[0].base_url, page.mediaUrl('video', first))
        assert.notEqual(value.data.dash.video[0].base_url, rawUrl)
      }
    }
  } finally {
    await page.close()
  }
}
export const transportCases: ArtifactCase[] = [
  {
    name: 'V234 legacy HTTPDNS block cannot intercept website Fetch or XHR under strict fixed routing',
    async run(artifact) {
      const page = new ArtifactPage()
      try {
        const url = 'https://httpdns.bilivideo.com/resolve'
        const requests: string[] = []
        page.manualXhr = true
        page.remoteSettings({ fixedHost: first, blockHttpDns: true, considerNativeSources: false })
        page.fetchHandler = async (request) => {
          requests.push(request.url)
          return new Response('native response', { status: 202 })
        }
        page.start(artifact)
        const prior = page.memory.get(evidence)
        const website = page.window.fetch as typeof fetch
        const response = await website(url)
        assert.equal(response.status, 202)
        assert.equal(await response.text(), 'native response')
        const xhr = page.xhr()
        xhr.open('GET', url)
        xhr.send()
        assert.deepEqual(
          page.wire.map((send) => send.url),
          [url],
        )
        xhr.complete('site reply', 200)
        assert.equal(xhr.responseText, 'site reply')
        await setImmediate()
        assert.deepEqual(requests, [url])
        assert.equal(page.memory.get(evidence), prior)
      } finally {
        await page.close()
      }
    },
  },
  ...[true, false].map((reuse) => ({
    name:
      'F1 timeout capture before open, ' +
      (reuse ? 'reused' : 'preopened') +
      ' XHR retries B before the evidence write',
    run: (artifact: Artifact) => captureRetry(artifact, reuse),
  })),
  {
    name: 'F1 synthetic timeout preserves the Auto A route',
    run: (artifact) => captureRetry(artifact, true, true),
  },
  {
    name: 'F1 strict fixed A keeps a preopened XHR on A after a native timeout',
    run: (artifact) => captureRetry(artifact, false, false, 'before', true),
  },
  ...[true, false].map((reuse) => ({
    name: 'F1 capture after open, ' + (reuse ? 'reused' : 'preopened') + ' XHR retries B',
    run: (artifact: Artifact) => captureRetry(artifact, reuse, false, 'after'),
  })),
  {
    name: 'F1 cached native listener after open retries B',
    run: (artifact) => captureRetry(artifact, true, false, 'cached-after'),
  },
  ...(['abort', 'error', 'done-reopen'] as const).map((terminal) => ({
    name: 'F1 ' + terminal + ' cannot charge timeout to the replacement XHR',
    run: (artifact: Artifact) => otherTerminal(artifact, terminal),
  })),
  {
    name: 'F1 website timeout listener once, removal, AbortSignal and stopImmediatePropagation retain their order',
    run: websiteListeners,
  },
  ...['response', 'responseText', 'readyState', null].map((key) => ({
    name:
      'F2 ' +
      (key
        ? 'non-configurable XHR ' + key + ' restores both native transports'
        : 'configurable XHR installs the complete pair'),
    run: (artifact: Artifact) => installation(artifact, key),
  })),
  ...['response', 'responseText', 'readyState'].map((key) => ({
    name: 'F2 missing XHR ' + key + ' restores both transports',
    run: (artifact: Artifact) => installation(artifact, key, true),
  })),
  {
    name: 'F2 waiting website abort exposes DONE during events and returns to UNSENT',
    run: waitingAbort,
  },
  ...observationCases,
]
