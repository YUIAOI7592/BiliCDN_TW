import { test } from 'node:test'
import assert from 'node:assert/strict'
import { controlPlaybackDemand } from '../../../src-v2/domain/playback-demand.ts'
import { start } from '../../support/route-dispatch.ts'
import { testScope } from '../../support/scope.ts'
import { SharedEvidenceStorage } from '../../support/shared-evidence-storage.ts'
import { fixture, dash, media } from './routing-fixture.ts'

// Same two traces as the v2.3.1 investigation. Both stations earn capacity through
// ordinary requests. Only the warm-up uses an explicit player backup.
const traces = [
  {
    bitrate: 4_000_000,
    buffer: 14,
    largeBytes: 2_500_000,
    largeMs: 1000,
    shortMs: 400,
    low: 8,
    high: 12,
  },
  {
    bitrate: 1_092_509,
    buffer: 35,
    largeBytes: 1_250_000,
    largeMs: 2500,
    shortMs: 1000,
    low: 2.72,
    high: 2.74,
  },
]
for (const trace of traces)
  for (const native of [true, false])
    for (const basis of ['xhr-terminal', 'fetch-consumer'] as const)
      for (const [rate, mbps, overlap] of [
        [2, trace.low, true],
        [2, trace.low, false],
        [1, trace.low, true],
        [2, trace.high, true],
      ] as const)
        test(`V232 Auto: ${rate}x ${mbps} Mbps overlap=${overlap} ${basis} native=${native}`, async (t) => {
          const scope = testScope(t)
          const f = fixture(scope, new SharedEvidenceStorage())
          if (native) await f.settings.update({ considerNativeSources: true })
          assert.equal(f.settings.get().fixedHost, null)
          assert.equal(f.routes.isCatalogOnly(), !native)
          f.routes.observePlaybackRate(rate)
          const body = dash(media('controlled', 'video.m4s'))
          const video = body.data.dash.video[0]!
          video.bandwidth = trace.bitrate
          assert.ok(f.adapter.transform(body, 'trusted-api').accepted)
          const demand = controlPlaybackDemand('video', video.bandwidth, rate)
          assert.equal(mbps < demand.requiredMbps, rate === 2 && mbps === trace.low)
          const url = video.base_url,
            other = video.backup_url[0]
          assert.ok(other)
          let serial = 0
          const begin = (source: string, bytes: number) => {
            const work = start(f, source, ++serial, 'video', basis, bytes)
            assert.equal(new URL(work.applied.url!).hostname, work.request.targetHost)
            return work
          }
          const complete = async ({ request, applied }: ReturnType<typeof start>) => {
            await f.routes.observe({
              ...request,
              request,
              finalHost: request.targetHost,
              streamKey: applied.streamKey,
              status: 206,
              bytes: request.expectedBytes!,
              elapsedMs: f.clock.now() - request.startedAt,
              ttfbMs: 20,
              completedAt: f.clock.now(),
              outcome: 'success',
              ...(basis === 'xhr-terminal' ? { trustedTerminal: true, circuitVerified: true } : {}),
              responseUrlMatchesRequest: true,
              speedEligible: true,
            })
          }
          const warm = async (source: string) => {
            const work = begin(source, 500_000)
            f.clock.advance(200)
            await complete(work)
            return work.request.targetHost
          }
          const b = await warm(url)
          assert.equal(await warm(url), b)
          const a = await warm(other)
          assert.notEqual(a, b)
          assert.equal(await warm(url), a)
          const initial = f.routes.latestRequested('video')!
          assert.equal(f.session.get().representation, initial.representation)
          assert.equal(f.session.get().affinity?.host, a)
          const sample = () =>
            f.routes.observePlaybackFacts({
              ...f.routes.latestRequested('video')!,
              sampledAt: f.clock.now(),
              sampledTick: f.clock.monotonicNow(),
              playbackRate: rate,
              playbackRevision: 0,
              playableBufferSec: trace.buffer,
              bufferAheadSec: trace.buffer * rate,
            })
          sample()
          const tickStop = f.clock.interval(sample, 1000)
          scope.defer(tickStop)
          const path: string[] = []
          const send = (bytes: number) => {
            const work = begin(url, bytes)
            for (const key of [
              'representation',
              'authorityRevision',
              'routePolicyRevision',
              'epoch',
              'generation',
            ] as const)
              assert.equal(work.request[key], initial[key])
            assert.equal(f.routes.networkProtected('video'), false)
            const host = work.request.targetHost
            path.push(host === a ? 'A' : host === b ? 'B' : host)
            return work
          }
          const large = send(trace.largeBytes)
          if (overlap) f.clock.advance(100)
          else {
            f.clock.advance(trace.largeMs)
            await complete(large)
          }
          for (let i = 0; i < 2; i++) {
            const short = send((mbps * trace.shortMs * 1000) / 8)
            f.clock.advance(trace.shortMs)
            await complete(short)
          }
          if (overlap) {
            f.clock.advance(trace.largeMs - 100 - 2 * trace.shortMs)
            await complete(large)
          }
          f.clock.advance(100)
          const final = send(500_000)
          f.clock.advance(200)
          await complete(final)
          tickStop()
          assert.equal(path.join(''), 'AAAA')
          const rows = f.evidence.list()
          const samples = rows.flatMap((row) => row.samples)
          assert.equal(samples.length, 8)
          assert.equal(samples.filter((x) => x.throughputMbps === mbps).length, 2)
          assert.ok(samples.every((x) => x.source === 'transport' && x.outcome === 'success'))
          assert.ok(rows.every((row) => row.circuitLevel === 0))
          assert.equal(f.clock.pendingCount, 0)
        })
