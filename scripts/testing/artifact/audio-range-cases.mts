import assert from 'node:assert/strict'
import { setImmediate } from 'node:timers/promises'
import { type Artifact, type ArtifactCase } from './fixture.mts'
import { total, small, large, samples, send, withAudio, type Mode } from './audio-range-page.mts'

interface ResponseCase {
  name: string
  request: string | null
  status: number
  bytes: number
  length?: number
  returned?: string
  ifRange?: string
  speed: number | null | 'no sample'
}
const responses: ResponseCase[] = [
  {
    name: 'completed oversized audio 200 cannot become a 24.18 Mbps success',
    request: small,
    status: 200,
    bytes: total,
    length: total,
    speed: 'no sample',
  },
  {
    name: 'audio 200 without a proving length cannot publish speed or success',
    request: large,
    status: 200,
    bytes: 80_000,
    speed: 'no sample',
  },
  {
    name: 'audio 200 with a nonzero range cannot prove that the requested offset arrived',
    request: large,
    status: 200,
    bytes: 80_000,
    length: 80_000,
    speed: 'no sample',
  },
  {
    name: 'exact 45437-byte audio 206 stays a success below the speed threshold',
    request: small,
    status: 206,
    bytes: 45_437,
    length: 45_437,
    returned: 'bytes 500000-545436/13449406',
    speed: null,
  },
  {
    name: 'exact 80000-byte audio 206 retains the original speed',
    request: large,
    status: 206,
    bytes: 80_000,
    length: 80_000,
    returned: 'bytes 500000-579999/13449406',
    speed: 6.4,
  },
  {
    name: 'equal-length 206 shifted by one byte cannot become a success',
    request: large,
    status: 206,
    bytes: 80_000,
    length: 80_000,
    returned: 'bytes 500001-580000/13449406',
    speed: 'no sample',
  },
  {
    name: 'legal EOF-clipped 206 retains its measured speed',
    request: 'bytes=500000-600000',
    status: 206,
    bytes: 80_000,
    length: 80_000,
    returned: 'bytes 500000-579999/580000',
    speed: 6.4,
  },
  {
    name: '206 with hidden Content-Range retains ordinary success',
    request: large,
    status: 206,
    bytes: 80_000,
    length: 80_000,
    speed: 6.4,
  },
  {
    name: 'unconditional GET with no Range retains ordinary full-body 200',
    request: null,
    status: 200,
    bytes: 80_000,
    length: 80_000,
    speed: 6.4,
  },
  {
    name: 'zero-start 200 within the requested count keeps its ordinary success',
    request: 'bytes=0-79999',
    status: 200,
    bytes: 80_000,
    length: 80_000,
    speed: 6.4,
  },
  {
    name: 'If-Range fallback 200 retains ordinary treatment',
    request: small,
    ifRange: '"previous"',
    status: 200,
    bytes: 80_000,
    length: 80_000,
    speed: 6.4,
  },
]

async function completed(artifact: Artifact, row: ResponseCase) {
  await withAudio(artifact, 'Native', async (page, f) => {
    const xhr = page.xhr()
    const terminal: string[] = []
    for (const type of ['load', 'error', 'abort', 'loadend'])
      xhr.addEventListener(type, () => terminal.push(type))
    send(xhr, f.primary, row.request, 6000, row.ifRange)
    assert.deepEqual(
      page.wire.map((w) => [w.url, w.range]),
      [[f.primary, row.request]],
    )
    f.setTick(1040)
    const headers = new Headers()
    if (row.length !== undefined) headers.set('Content-Length', String(row.length))
    if (row.returned) headers.set('Content-Range', row.returned)
    xhr.receiveHeaders(row.status, headers)
    assert.equal(xhr.readyState, 2)
    assert.equal(xhr.status, row.status)
    f.setTick(row.bytes === total ? 5450 : 1100)
    xhr.finish('x'.repeat(row.bytes))
    assert.deepEqual(terminal, ['load', 'loadend'])
    assert.equal(xhr.responseText.length, row.bytes)
    await setImmediate()
    const saved = samples(page, f.a)
    if (row.speed === 'no sample') {
      assert.deepEqual(
        saved.map((sample) => [sample.outcome, sample.throughputMbps]),
        [],
        'unexpected audio evidence',
      )
    } else {
      assert.equal(saved.length, 1)
      assert.equal(saved[0]!.outcome, 'success')
      assert.equal(saved[0]!.throughputMbps, row.speed)
    }
  })
}

async function synchronousRetry(artifact: Artifact, mode: Mode, abort: boolean) {
  await withAudio(artifact, mode, async (page, f) => {
    const original = page.xhr(),
      retry = page.xhr()
    let firstLoads = 0,
      firstAborts = 0,
      headersSeen = 0
    original.addEventListener('load', () => {
      firstLoads++
    })
    original.addEventListener('abort', () => {
      firstAborts++
    })
    original.addEventListener(
      'readystatechange',
      (event) => {
        if (original.readyState !== 2) return
        headersSeen++
        assert.ok(event.isTrusted)
        assert.equal(original.responseURL, f.primary)
        assert.equal(original.getResponseHeader('Content-Length'), String(total))
        if (abort) original.abort()
        send(retry, f.primary, small, 2200)
        assert.equal(firstLoads, 0)
        assert.equal(firstAborts, abort ? 1 : 0)
      },
      { capture: true },
    )
    send(original, f.primary, small, 1700)
    f.setTick(1040)
    original.receiveHeaders(200, { 'Content-Length': String(total) })
    assert.equal(headersSeen, 1)
    assert.deepEqual(
      page.wire.map((w) => [w.url, w.range, w.timeout]),
      [
        [f.primary, small, 1700],
        [f.secondary, small, 2200],
      ],
      'the website retry must reach B before A finishes',
    )
    f.setTick(1070)
    retry.receiveHeaders(206, {
      'Content-Length': '45437',
      'Content-Range': 'bytes 500000-545436/13449406',
    })
    f.setTick(1100)
    retry.finish('b'.repeat(45_437))
    if (!abort) {
      f.setTick(5450)
      original.finish('a'.repeat(total))
      assert.equal(firstLoads, 1)
    }
    assert.equal(retry.status, 206)
    await setImmediate()
    assert.deepEqual(samples(page, f.a), [])
    assert.deepEqual(
      samples(page, f.b).map((row) => [row.outcome, row.throughputMbps]),
      [['success', null]],
    )
    assert.equal(page.wire.length, 2)
  })
}
export const audioRangeCases: ArtifactCase[] = [
  ...responses.map((row) => ({
    name: 'Audio Range ' + row.name,
    run: (artifact: Artifact) => completed(artifact, row),
  })),
  ...(['Native', 'Catalog'] as const).flatMap((mode) =>
    [false, true].map((abort) => ({
      name:
        'Audio Range ' +
        mode +
        ' 200 headers reroute the synchronous website XHR ' +
        (abort ? 'after site abort' : 'with A still open'),
      run: (artifact: Artifact) => synchronousRetry(artifact, mode, abort),
    })),
  ),
]
