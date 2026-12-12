import assert from 'node:assert/strict'
import { setImmediate } from 'node:timers/promises'
import { ArtifactPage, type Artifact, type ArtifactCase } from './fixture.mts'
import {
  acceptManifest,
  evidence,
  first,
  openMedia,
  range,
  setup,
  type StoredEvidence,
} from './transport-page.mts'

type StorageFault = 'throw' | 'mismatch'
type WebsiteOutcome =
  | 'Fetch EOF'
  | 'Fetch successful EOF'
  | 'Fetch read failure'
  | 'Fetch native rejection'
  | 'XHR load'
  | 'XHR error'
async function observationFailure(
  artifact: Artifact,
  transport: WebsiteOutcome,
  fault: StorageFault,
) {
  const page = new ArtifactPage()
  const unhandled: unknown[] = []
  const onUnhandled = (reason: unknown) => {
    unhandled.push(reason)
  }
  process.on('unhandledRejection', onUnhandled)
  try {
    const url = setup(page, artifact)
    await acceptManifest(page, url)
    let attempts = 0,
      readbacks = 0,
      waitingForReadback = false,
      recovered = false
    const attemptedHosts: string[] = []
    const attemptedSamples: (string | null)[] = []
    const raw = page.window.GM_getValue as (key: string, fallback: unknown) => unknown
    const write = page.window.GM_setValue as (key: string, value: unknown) => void
    page.window.GM_getValue = (key: string, fallback: unknown) => {
      if (key === evidence && waitingForReadback) {
        readbacks++
        waitingForReadback = false
      }
      return raw(key, fallback)
    }
    page.window.GM_setValue = (key: string, value: unknown) => {
      if (key !== evidence || recovered) return write(key, value)
      attempts++
      attemptedHosts.push(...Object.keys((value as StoredEvidence).records))
      const sample = (value as StoredEvidence).records['video:' + first]?.samples.at(-1)
      assert.ok(sample)
      attemptedSamples.push(sample.outcome, sample.failureKind)
      waitingForReadback = true
      if (fault === 'throw') throw Error('fixture evidence storage unavailable')
      // Simulate a successful write superseded by the previous authoritative value before readback.
      const previous = page.memory.get(key)
      write(key, value)
      if (previous === undefined) page.memory.delete(key)
      else write(key, previous)
    }
    const failure = new Error('website transport failure')
    if (transport.startsWith('Fetch')) {
      const website = page.window.fetch as typeof fetch
      if (transport === 'Fetch successful EOF')
        page.fetchHandler = async (request) => {
          const response = new Response(new Uint8Array(65_536).fill(33), {
            status: 206,
            headers: { 'Content-Length': '65536', 'Content-Range': 'bytes 65536-131071/131072' },
          })
          Object.defineProperty(response, 'url', { value: request.url })
          return response
        }
      if (transport === 'Fetch native rejection')
        page.fetchHandler = async () => {
          throw failure
        }
      if (transport === 'Fetch read failure')
        page.fetchHandler = async (request) => {
          const response = new Response(
            new ReadableStream<Uint8Array>({
              pull(controller) {
                controller.error(failure)
              },
            }),
            { status: 206 },
          )
          Object.defineProperty(response, 'url', { value: request.url })
          return response
        }
      const pending = website(url, { headers: { Range: range } })
      if (transport === 'Fetch native rejection')
        await assert.rejects(pending, (error) => error === failure)
      else {
        const response = await pending
        if (transport === 'Fetch read failure') {
          assert.equal(response.status, 206)
          await assert.rejects(response.text(), (error) => error === failure)
        } else if (transport === 'Fetch successful EOF') {
          assert.equal(response.status, 206)
          const data = new Uint8Array(await response.arrayBuffer())
          assert.equal(data.length, 65_536)
          assert.ok(data.every((byte) => byte === 33))
        } else {
          assert.equal(response.status, 503)
          assert.equal(await response.text(), 'origin failure')
        }
      }
    } else {
      const xhr = page.xhr()
      openMedia(xhr, url, 3000)
      const terminal: string[] = []
      for (const event of ['error', 'load', 'loadend'])
        xhr.addEventListener(event, () => terminal.push(event))
      xhr.send()
      if (transport === 'XHR error') xhr.fail()
      else xhr.complete('origin failure', 503)
      assert.deepEqual(terminal, [transport === 'XHR error' ? 'error' : 'load', 'loadend'])
      assert.equal(xhr.status, transport === 'XHR error' ? 0 : 503)
      assert.equal(xhr.responseText, transport === 'XHR error' ? '' : 'origin failure')
      assert.equal(xhr.readyState, 4)
    }
    await setImmediate()
    if (['Fetch read failure', 'Fetch native rejection', 'XHR error'].includes(transport)) {
      assert.equal(attempts, 0, 'an isolated network failure cannot incriminate the fixed host')
      const confirmed = page.xhr()
      openMedia(confirmed, url, 3000)
      confirmed.send()
      assert.equal(new URL(page.wire.at(-1)!.url).hostname, first)
      confirmed.complete('origin failure', 503)
      await setImmediate()
    }
    assert.equal(attempts, 1)
    assert.deepEqual(attemptedHosts, ['video:' + first])
    const cause = transport === 'Fetch successful EOF' ? null : 'http-5xx'
    assert.deepEqual(attemptedSamples, [cause ? 'failure' : 'success', cause])
    assert.equal(readbacks, 1, 'the product reread authoritative storage after its write attempt')
    assert.equal(page.memory.has(evidence), false)
    assert.doesNotMatch(page.details(), /影片備用路線：|影片共享熔斷 L[1-9]/)
    recovered = true
    const next = page.xhr()
    openMedia(next, url, 3000)
    next.send()
    assert.equal(
      new URL(page.wire.at(-1)!.url).hostname,
      first,
      'unconfirmed evidence must not switch the next website request',
    )
    next.complete('next accepted response', 503)
    assert.equal(next.responseText, 'next accepted response')
    await setImmediate()
    const saved = page.memory.get(evidence) as StoredEvidence | undefined
    assert.equal(saved?.records['video:' + first]?.samples.length, 1)
    assert.equal(saved?.records['video:' + first]?.samples[0]?.failureKind, 'http-5xx')
    assert.match(page.details(), /影片共享熔斷 L[1-9]/)
    assert.deepEqual(unhandled, [], 'no host rejection after both terminals settled')
  } finally {
    process.removeListener('unhandledRejection', onUnhandled)
    await page.close()
  }
}
async function callerCancellation(artifact: Artifact, transport: 'Fetch' | 'XHR') {
  const page = new ArtifactPage()
  try {
    const url = setup(page, artifact)
    await acceptManifest(page, url)
    if (transport === 'Fetch') {
      let observed: unknown,
        count = 0
      const reason = { caller: 'cancel this read' }
      page.fetchHandler = async (request) => {
        const stream = new ReadableStream<Uint8Array>({
          cancel(value) {
            count++
            observed = value
          },
        })
        const response = new Response(stream, { status: 206 })
        Object.defineProperty(response, 'url', { value: request.url })
        return response
      }
      const website = page.window.fetch as typeof fetch
      const response = await website(url, { headers: { Range: range } })
      await response.body!.cancel(reason)
      assert.equal(observed, reason)
      assert.equal(count, 1)
    } else {
      const xhr = page.xhr()
      openMedia(xhr, url, 3000)
      const failure = new Error('native send exception')
      page.nextSendError = failure
      assert.throws(
        () => xhr.send(),
        (error) => error === failure,
      )
      assert.equal(page.wire.length, 0)
    }
    await setImmediate()
    assert.equal(
      page.memory.has(evidence),
      false,
      'caller cancellation or a rejected send cannot publish a CDN failure',
    )
    const next = page.xhr()
    openMedia(next, url, 3000)
    next.send()
    assert.equal(new URL(page.wire.at(-1)!.url).hostname, first)
    next.complete('next response', 503)
    await setImmediate()
    assert.equal(
      (page.memory.get(evidence) as StoredEvidence)?.records['video:' + first]?.samples.length,
      1,
    )
  } finally {
    await page.close()
  }
}
export const observationCases: ArtifactCase[] = [
  ...(['Fetch EOF', 'XHR load'] as const).flatMap((transport) =>
    (['throw', 'mismatch'] as const).map((fault) => ({
      name:
        'F8 ' +
        transport +
        ' evidence ' +
        fault +
        ' preserves the response and recovers next write',
      run: (artifact: Artifact) => observationFailure(artifact, transport, fault),
    })),
  ),
  {
    name: 'F8 successful Fetch body stays readable across an unconfirmed success write',
    run: (artifact) => observationFailure(artifact, 'Fetch successful EOF', 'mismatch'),
  },
  ...(['Fetch read failure', 'Fetch native rejection', 'XHR error'] as const).map((transport) => ({
    name: 'F8 ' + transport + ' preserves the original failure across a readback mismatch',
    run: (artifact: Artifact) => observationFailure(artifact, transport, 'mismatch'),
  })),
  ...(['Fetch', 'XHR'] as const).map((transport) => ({
    name:
      'F8 ' +
      (transport === 'Fetch'
        ? 'Fetch propagates cancellation reason'
        : 'XHR throws native send exception') +
      ' and releases the request',
    run: (artifact: Artifact) => callerCancellation(artifact, transport),
  })),
]
