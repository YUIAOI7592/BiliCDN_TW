import test, { type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { ZoneReader } from '../../../../src-v2/adapters/network-zone.ts'
import { NetworkDetection } from '../../../../src-v2/application/measurement/network-detection.ts'
import { FakeClock } from '../../../support/clock.ts'
import { deferred } from '../../../support/deferred.ts'
import { testScope } from '../../../support/scope.ts'
import { DelayedSettingsStorage } from '../../../support/storage.ts'
import { fixture as routing, dash, media } from '../routing-fixture.ts'
import { PlayurlController } from '../../../../src-v2/application/playurl/playurl-controller.ts'
import { PlayurlAdapter } from '../../../../src-v2/adapters/playurl/playurl.ts'
import { ControlCommands } from '../../../../src-v2/application/control-commands.ts'
import { MeasurementController } from '../../../../src-v2/application/measurement/measurement-controller.ts'
import { MeasurementMetaStore } from '../../../../src-v2/state/measurement-meta-store.ts'
import { NetworkStore } from '../../../../src-v2/state/network-store.ts'
import { representationId } from '../../../../src-v2/domain/model.ts'

const url = 'https://api.bilibili.com/x/web-interface/zone'
const payload = {
  code: 0,
  data: { country_code: 'AA', province: 'area', isp: 'network', ip: 'not-used' },
}
function response(body: string, href = url) {
  return Object.defineProperty(new Response(body), 'url', { value: href })
}

test('V240 zone limits disclosure and groups by region and ISP only', async () => {
  let data = payload
  const reader = new ZoneReader(async (input) => {
    assert.ok(input instanceof Request)
    assert.equal(input.url, url)
    assert.equal(input.method, 'GET')
    assert.equal(input.credentials, 'omit')
    assert.equal(input.redirect, 'error')
    assert.equal(input.referrerPolicy, 'no-referrer')
    return response(JSON.stringify(data))
  })
  const read = () => reader.lookup(new AbortController().signal)
  const key = await read()
  assert.match(key ?? '', /^[a-f0-9]{64}$/)
  data = { code: 0, data: { ...payload.data, ip: 'different', isp: ' NETWORK ' } }
  assert.equal(await read(), key)
  data.data.province = 'other'
  assert.notEqual(await read(), key)
  data.code = -1
  assert.equal(await read(), null)
})

test('V240 zone rejects redirected, oversized, malformed or incomplete responses', async () => {
  for (const item of [
    response(JSON.stringify(payload), url + '?changed'),
    response(' '.repeat(16385) + JSON.stringify(payload)),
    response('not-json'),
    response('{"code":0,"data":{"country_code":"CC","isp":{}}}'),
    response('{"code":0,"data":{"country_code":"CC","isp":""}}'),
    response('{"code":0,"data":{"isp":"only"}}'),
    new Response(null, { status: 503 }),
  ]) {
    const reader = new ZoneReader(async () => item)
    assert.equal(await reader.lookup(new AbortController().signal), null)
  }
})

function fixture(t: TestContext) {
  const scope = testScope(t)
  const clock = scope.own(new FakeClock())
  const requests: { signal: AbortSignal; resolve: (s: string | null) => void }[] = []
  let selected: string | null = null,
    revision = 0
  const state = { global: true, local: true as boolean | null, locks: true }
  const detector = scope.own(
    new NetworkDetection(
      {
        allowed: () => state.global,
        groups: {
          available: () => state.locks,
          readEnabled: () => state.local,
          revision: () => revision,
          select: (key) => {
            if (selected !== key) revision++
            selected = key
            return true
          },
        },
        reader: {
          lookup(signal) {
            const work = deferred<string | null>()
            requests.push({ signal, resolve: work.resolve })
            return work.promise
          },
        },
      },
      clock,
      clock.monotonicNow,
    ),
  )
  return {
    state,
    requests,
    clock,
    detector,
    selected: () => selected,
    invalidate: () => ++revision,
  }
}

test('V240 detection coalesces work, expires on playback and rejects late network replies', async (t) => {
  const f = fixture(t)
  f.detector.playback()
  f.detector.playback()
  assert.equal(f.requests.length, 1)
  f.detector.connectivity(false)
  assert.equal(f.requests[0]!.signal.aborted, true)
  f.detector.connectivity(true)
  f.requests[1]!.resolve('b'.repeat(64))
  await Promise.resolve()
  f.requests[0]!.resolve('a'.repeat(64))
  await Promise.resolve()
  assert.equal(f.selected(), 'b'.repeat(64))
  f.clock.advance(299999)
  f.detector.playback()
  assert.equal(f.requests.length, 2)
  f.clock.advance(1)
  assert.equal(f.requests.length, 2)
  f.detector.playback()
  assert.equal(f.requests.length, 3)
  f.clock.advance(3000)
  assert.equal(f.requests[2]!.signal.aborted, true)
  assert.equal(f.selected(), null)
  f.requests[2]!.resolve('a'.repeat(64))
  await Promise.resolve()
  assert.equal(f.selected(), null)
  assert.equal(f.clock.pendingCount, 0)
})

test('V240 detection fails closed on missing locks, disabled settings, stale reads and disposal', async (t) => {
  const f = fixture(t)
  f.state.locks = false
  f.detector.playback()
  f.state.locks = true
  f.state.global = false
  f.detector.playback()
  f.state.global = true
  for (const enabled of [null, false]) {
    f.state.local = enabled
    f.detector.playback()
  }
  assert.equal(f.requests.length, 0)
  f.state.local = true
  f.detector.playback()
  f.invalidate()
  f.requests[0]!.resolve('a'.repeat(64))
  await Promise.resolve()
  assert.equal(f.selected(), null)
  f.clock.advance(300000)
  f.detector.playback()
  f.state.local = false
  f.requests[1]!.resolve('b'.repeat(64))
  await Promise.resolve()
  assert.equal(f.selected(), null)
  f.state.local = true
  f.clock.advance(300000)
  f.detector.playback()
  f.detector.dispose()
  assert.equal(f.requests[2]!.signal.aborted, true)
  f.detector.playback()
  assert.equal(f.requests.length, 3)
  assert.equal(f.clock.pendingCount, 0)
})

function integrated(t: TestContext) {
  const scope = testScope(t)
  const storage = new (class extends DelayedSettingsStorage {
    sharedLockAvailable() {
      return true
    }
  })()
  const f = routing(scope, storage)
  const { clock, settings, routes, restrictions, evidence } = f
  const groups = scope.own(new NetworkStore(storage, clock.now))
  const meta = new MeasurementMetaStore(storage, clock.now)
  const jobs: { signal: AbortSignal; finish: (key: string) => void }[] = []
  const measurement = scope.own(
    new MeasurementController(
      routes,
      meta,
      {
        read: async () => {
          throw new Error('Unexpected probe')
        },
      },
      clock.now,
      clock,
      undefined,
      undefined,
      settings,
      clock.monotonicNow,
      undefined,
      undefined,
      undefined,
      {
        groups,
        allowed: () => settings.networkQueryAllowed(),
        reader: {
          lookup(signal) {
            const job = deferred<string>()
            jobs.push({ signal, finish: job.resolve })
            return job.promise
          },
        },
      },
    ),
  )
  scope.defer(groups.subscribe(() => measurement.networkPreferenceChanged()))
  scope.defer(
    groups.subscribeRevision(() => {
      routes.networkChanged()
      measurement.networkChanged()
    }),
  )
  const commands = new ControlCommands(settings, restrictions, evidence, meta, routes, {
    setEnabled: (v) => groups.setEnabled(v),
    hold: () => measurement.holdNetworkQuery(),
  })
  const tick = (rep = 'v', seeking = false) =>
    measurement.tick({
      disabled: settings.get().disabled,
      generationActive: true,
      representation: representationId(rep),
      demand: null,
      stableProgressTicks: 1,
      stableProgressMs: 1000,
      progressObservation: 'progress',
      playableBufferSec: 2,
      visible: true,
      seeking,
      recovering: false,
    })
  const playurl = new PlayurlAdapter(
    new PlayurlController(f.session, f.vault, routes, () => measurement.notePlaybackInfo()),
  )
  return { jobs, measurement, commands, groups, storage, tick, clock, playurl }
}

test('V240 integration only valid trusted playurl schedules a nonblocking lookup in its own generation', (t) => {
  const f = integrated(t)
  const video = () => dash(media('12345', '30080.m4s'))
  f.playurl.transform(video(), 'page-hint')
  f.playurl.transform({ code: -1 }, 'trusted-api')
  f.clock.advance(0)
  assert.equal(f.jobs.length, 0)
  assert.equal(f.playurl.transform(video(), 'trusted-api').accepted, true)
  f.measurement.reset()
  f.clock.advance(0)
  assert.equal(f.jobs.length, 0)
  assert.equal(f.playurl.transform(video(), 'trusted-api').accepted, true)
  assert.equal(f.jobs.length, 0)
  f.clock.advance(0)
  assert.equal(f.jobs.length, 1)
  f.tick()
  assert.equal(f.jobs.length, 1)
  f.measurement.dispose()
  assert.equal(f.jobs[0]!.signal.aborted, true)
})

test('V240 integration suppresses lookup before a pending disable acquires the settings lock', async (t) => {
  const f = integrated(t)
  f.tick('v', true)
  assert.equal(f.jobs.length, 0)
  f.tick()
  assert.equal(f.jobs.length, 1)
  f.storage.holdNextSettingsLock = true
  const pending = f.commands.updateSettings({ disabled: true })
  assert.equal(f.jobs[0]!.signal.aborted, true)
  f.measurement.noteConnectivity(false)
  f.measurement.noteConnectivity(true)
  f.tick('new')
  f.storage.releaseSettingsLock()
  await pending
  f.jobs[0]!.finish('a'.repeat(64))
  await Promise.resolve()
  f.tick()
  assert.equal(f.jobs.length, 1)
  assert.equal(f.groups.grouped(), false)
  assert.equal(f.clock.pendingCount, 0)
})

test('V240 integration representation changes throttle queries and remote opt-out aborts the active lookup', async (t) => {
  const f = integrated(t)
  f.tick()
  f.jobs[0]!.finish('a'.repeat(64))
  await Promise.resolve()
  assert.equal(f.groups.grouped(), true)
  f.clock.advance(299999)
  f.tick('second')
  f.clock.advance(1)
  f.tick('second')
  assert.equal(f.jobs.length, 1)
  f.tick('third')
  assert.equal(f.jobs.length, 2)
  f.storage.remote('bilicdn.v2.network', { schema: 1, enabled: false, generation: 1, groups: [] })
  assert.equal(f.jobs[1]!.signal.aborted, true)
  f.jobs[1]!.finish('b'.repeat(64))
  await Promise.resolve()
  f.tick()
  assert.equal(f.groups.grouped(), false)
  assert.equal(f.jobs.length, 2)
  assert.equal(f.clock.pendingCount, 0)
})

test('V240 integration rejects stale settings and retires unfinished work on content reset', async (t) => {
  const f = integrated(t)
  f.storage.values.set('bilicdn.v2.settings', { schema: 2, disabled: true })
  f.tick()
  assert.equal(f.jobs.length, 0)
  f.storage.values.delete('bilicdn.v2.settings')
  f.tick('two')
  f.measurement.reset()
  assert.equal(f.jobs[0]!.signal.aborted, true)
  f.jobs[0]!.finish('a'.repeat(64))
  await Promise.resolve()
  assert.equal(f.groups.grouped(), false)
  assert.equal(f.clock.pendingCount, 0)
})
