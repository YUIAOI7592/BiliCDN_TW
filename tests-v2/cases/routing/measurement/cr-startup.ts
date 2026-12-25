import test from 'node:test'
import assert from 'node:assert/strict'
import { MeasurementController } from '../../../../src-v2/application/measurement/measurement-controller.ts'
import {
  type RangeProbePort,
  type RangeProbeResult,
} from '../../../../src-v2/application/measurement/measurement-contracts.ts'
import { fixture, media } from '../../../support/runtime-fixture.ts'
import { deferred } from '../../../support/deferred.ts'

function controlledProbe() {
  const pending: { complete: (value: RangeProbeResult) => void; signal: AbortSignal }[] = []
  const probe: RangeProbePort = {
    async read({ signal }) {
      const result = deferred<RangeProbeResult>()
      const abort = () =>
        result.resolve({
          bytes: 0,
          elapsedMs: 1,
          ttfbMs: null,
          status: null,
          directRange: false,
          reason: 'cancelled',
        })
      signal.addEventListener('abort', abort, { once: true })
      pending.push({ complete: result.resolve, signal })
      try {
        return await result.promise
      } finally {
        signal.removeEventListener('abort', abort)
      }
    },
  }
  return {
    probe,
    pending,
    succeed: () => {
      for (const item of pending)
        if (!item.signal.aborted)
          item.complete({
            bytes: 256 * 1024,
            elapsedMs: 100,
            ttfbMs: 10,
            status: 206,
            directRange: true,
            reason: 'measured',
          })
    },
  }
}

test('CR-03 content reset during startup must not reopen the per-tab probe budget', async (t) => {
  const probe = controlledProbe(),
    f = fixture(t, undefined, probe.probe)
  assert.ok(f.measurement instanceof MeasurementController)
  const first = media(100),
    firstUrl = first.data.dash.video[0]!.base_url
  assert.equal(f.playurl.transform(first, 'trusted-api').accepted, true)
  const oldEpoch = f.session.get().epoch
  const firstWaiter = f.measurement.prepareStartup(firstUrl)
  const used = probe.pending.length
  assert.ok(used > 0)
  const next = media(200),
    nextUrl = next.data.dash.video[0]!.base_url
  assert.equal(f.playurl.transform(next, 'trusted-api').accepted, true)
  assert.notEqual(f.session.get().epoch, oldEpoch)
  assert.ok(
    probe.pending.every((item) => item.signal.aborted),
    'Runtime synchronously cancels old content probes',
  )
  const secondWaiter = f.measurement.prepareStartup(nextUrl)
  const afterReset = probe.pending.length
  probe.succeed()
  await Promise.all([firstWaiter, secondWaiter])
  assert.equal(
    afterReset,
    used,
    'the same tab already started its one startup window; new content must not probe again',
  )
})

test('UP142 seek protection leaves the per-tab startup window for the next eligible request', async (t) => {
  const probe = controlledProbe()
  const f = fixture(t, undefined, probe.probe)
  assert.ok(f.measurement instanceof MeasurementController)
  const first = media(100)
  const url = first.data.dash.video[0]!.base_url
  assert.equal(f.playurl.transform(first, 'trusted-api').accepted, true)
  f.setVideo({ ...f.video(), seeking: true })
  f.deps.monitor.tick()
  assert.equal(f.measurement.willGateStartup(url), false)
  await f.measurement.prepareStartup(url)
  assert.equal(probe.pending.length, 0)
  f.setVideo({ ...f.video(), seeking: false })
  f.deps.monitor.tick()
  assert.equal(f.measurement.willGateStartup(url), true)
  const wait = f.measurement.prepareStartup(url)
  const used = probe.pending.length
  assert.ok(used > 0)
  probe.succeed()
  await wait
  await f.measurement.prepareStartup(url)
  assert.equal(probe.pending.length, used)
})

test('V246 a seek during startup releases waiting media without reusing the probe budget', async (t) => {
  const probe = controlledProbe()
  let seeking = false
  const f = fixture(t, undefined, probe.probe, undefined, () => seeking)
  const measurement = f.measurement
  assert.ok(measurement instanceof MeasurementController)
  const payload = media(100),
    url = payload.data.dash.video[0]!.base_url
  assert.ok(f.playurl.transform(payload, 'trusted-api').accepted)
  const first = measurement.prepareStartup(url)
  const count = probe.pending.length
  assert.ok(count > 0)
  f.clock.advance(100)
  seeking = true
  const cancelled = new AbortController()
  cancelled.abort('own cancellation')
  await assert.rejects(
    measurement.prepareStartup(url, cancelled.signal),
    (error) => error === 'own cancellation',
  )
  assert.ok(probe.pending.every((item) => !item.signal.aborted))
  const second = measurement.prepareStartup(url)
  assert.ok(probe.pending.every((item) => item.signal.aborted))
  await Promise.all([first, second])
  assert.equal(measurement.snapshot().startup?.reason, 'seeking')
  seeking = false
  assert.equal(measurement.willGateStartup(url), false)
  await measurement.prepareStartup(url)
  assert.equal(probe.pending.length, count)
  f.request(url)
  const current = f.routes.snapshot().activePlan?.id
  assert.ok(current)
  probe.succeed()
  f.clock.advance(3000)
  assert.equal(f.routes.snapshot().activePlan?.id, current)
})

test('startup unknown live seek observation preserves the monitor fallback', async (t) => {
  const probe = controlledProbe()
  let live: boolean | null = null
  let failRead = false
  const f = fixture(t, undefined, probe.probe, undefined, () => {
    if (failRead) throw new Error('synthetic seek read failure')
    return live
  })
  assert.ok(f.measurement instanceof MeasurementController)
  const payload = media(100),
    url = payload.data.dash.video[0]!.base_url
  assert.equal(f.playurl.transform(payload, 'trusted-api').accepted, true)
  f.setVideo({ ...f.video(), seeking: true })
  f.deps.monitor.tick()
  assert.equal(f.measurement.willGateStartup(url), false)
  await f.measurement.prepareStartup(url)
  failRead = true
  assert.equal(f.measurement.willGateStartup(url), false)
  await f.measurement.prepareStartup(url)
  assert.equal(probe.pending.length, 0)

  failRead = false
  live = false
  assert.equal(f.measurement.willGateStartup(url), true, 'current false supersedes the old seek')
  const pending = f.measurement.prepareStartup(url)
  assert.ok(probe.pending.length > 0)
  probe.succeed()
  await pending
})

test('startup rereads seeking after candidate selection before acquiring the budget', async (t) => {
  const probe = controlledProbe()
  let seeking = false
  const f = fixture(t, undefined, probe.probe, undefined, () => seeking)
  assert.ok(f.measurement instanceof MeasurementController)
  const payload = media(100),
    url = payload.data.dash.video[0]!.base_url
  assert.equal(f.playurl.transform(payload, 'trusted-api').accepted, true)
  const startupOptions = f.routes.startupOptions.bind(f.routes)
  f.routes.startupOptions = (...args) => {
    const options = startupOptions(...args)
    seeking = true
    return options
  }
  await f.measurement.prepareStartup(url)
  assert.equal(probe.pending.length, 0)
  assert.equal(f.measurement.snapshot().startup?.reason, 'seeking')

  f.routes.startupOptions = startupOptions
  seeking = false
  const pending = f.measurement.prepareStartup(url)
  assert.ok(probe.pending.length > 0)
  probe.succeed()
  await pending
})

test('startup candidate selection cannot reserve a window for replaced content', async (t) => {
  const probe = controlledProbe(),
    f = fixture(t, undefined, probe.probe, undefined, () => false)
  assert.ok(f.measurement instanceof MeasurementController)
  const before = media(100),
    after = media(200)
  assert.equal(f.playurl.transform(before, 'trusted-api').accepted, true)
  const epoch = f.session.get().epoch
  const startupOptions = f.routes.startupOptions.bind(f.routes)
  f.routes.startupOptions = (...args) => {
    const options = startupOptions(...args)
    assert.equal(f.playurl.transform(after, 'trusted-api').accepted, true)
    return options
  }
  await f.measurement.prepareStartup(before.data.dash.video[0]!.base_url)
  assert.notEqual(f.session.get().epoch, epoch)
  assert.equal(probe.pending.length, 0)

  f.routes.startupOptions = startupOptions
  const pending = f.measurement.prepareStartup(after.data.dash.video[0]!.base_url)
  assert.ok(probe.pending.length > 0)
  probe.succeed()
  await pending
})

test('startup reentrant candidate selection joins one existing window without rereading live seeking', async (t) => {
  const probe = controlledProbe()
  let reads = 0
  const f = fixture(t, undefined, probe.probe, undefined, () => {
    reads++
    return false
  })
  const measurement = f.measurement
  assert.ok(measurement instanceof MeasurementController)
  const payload = media(100),
    url = payload.data.dash.video[0]!.base_url
  assert.equal(f.playurl.transform(payload, 'trusted-api').accepted, true)
  const startupOptions = f.routes.startupOptions.bind(f.routes)
  let nested: Promise<void> | null = null
  let nestedStarts = 0
  f.routes.startupOptions = (...args) => {
    f.routes.startupOptions = startupOptions
    const options = startupOptions(...args)
    nested = measurement.prepareStartup(url)
    nestedStarts = probe.pending.length
    return options
  }
  let outerReleased = false
  const outer = measurement.prepareStartup(url).then(() => {
    outerReleased = true
  })
  const previousReads = reads
  assert.ok(nested && nestedStarts > 0)
  assert.equal(probe.pending.length, nestedStarts)
  assert.equal(measurement.willGateStartup(url), true)
  assert.equal(reads, previousReads)
  await Promise.resolve()
  assert.equal(outerReleased, false)
  probe.succeed()
  await Promise.all([outer, nested])
  assert.equal(outerReleased, true)
})

test('V246 startup: a late error cannot replace the cancellation of a closed window', async (t) => {
  let seeking = false
  const probe = controlledProbe()
  const f = fixture(t, undefined, probe.probe, undefined, () => seeking)
  const payload = media(101)
  const url = payload.data.dash.video[0]!.base_url
  f.playurl.transform(payload, 'trusted-api')
  const measurement = f.measurement
  assert.ok(measurement instanceof MeasurementController)
  let reentry: Promise<void> | undefined
  f.routes.commitStartupChoice = () => {
    seeking = true
    reentry = measurement.prepareStartup(url)
    throw Error('late completion')
  }
  assert.equal(measurement.snapshot().startup?.state, 'idle')
  const waiter = measurement.prepareStartup(url)
  const count = probe.pending.length
  assert.equal(measurement.snapshot().startup?.state, 'running')
  probe.succeed()
  await waiter
  assert.ok(reentry)
  await reentry
  assert.equal(measurement.snapshot().startup?.state, 'cancelled')
  assert.equal(measurement.snapshot().startup?.reason, 'seeking')
  seeking = false
  await measurement.prepareStartup(url)
  assert.ok(count > 0)
  assert.equal(probe.pending.length, count)
})

test('CR-03 control: completed startup keeps its consumed budget after content reset', async (t) => {
  const probe = controlledProbe(),
    f = fixture(t, undefined, probe.probe)
  assert.ok(f.measurement instanceof MeasurementController)
  const first = media(100),
    firstUrl = first.data.dash.video[0]!.base_url
  assert.equal(f.playurl.transform(first, 'trusted-api').accepted, true)
  const firstWaiter = f.measurement.prepareStartup(firstUrl)
  const used = probe.pending.length
  probe.succeed()
  await firstWaiter
  const next = media(200),
    nextUrl = next.data.dash.video[0]!.base_url
  assert.equal(f.playurl.transform(next, 'trusted-api').accepted, true)
  await f.measurement.prepareStartup(nextUrl)
  assert.ok(used > 0)
  assert.equal(probe.pending.length, used)
})

test('CR-03 pending gate remains joinable after reservation and one abort preserves other waiters', async (t) => {
  const probe = controlledProbe(),
    f = fixture(t, undefined, probe.probe),
    payload = media(100),
    url = payload.data.dash.video[0]!.base_url
  assert.ok(f.measurement instanceof MeasurementController)
  f.playurl.transform(payload, 'trusted-api')
  const a = new AbortController(),
    reason = { synthetic: 'own cancellation' }
  const first = f.measurement.prepareStartup(url, a.signal),
    count = probe.pending.length
  assert.ok(f.measurement.willGateStartup(url))
  let completed = false
  const second = f.measurement.prepareStartup(url).then(() => {
    completed = true
  })
  a.abort(reason)
  await assert.rejects(first, (error) => error === reason)
  assert.equal(completed, false)
  assert.equal(probe.pending.length, count)
  probe.succeed()
  await second
  assert.equal(completed, true)
  assert.equal(f.measurement.willGateStartup(url), false)
})

test('CR-03 no legal candidate does not consume the startup budget', async (t) => {
  const probe = controlledProbe(),
    f = fixture(t, undefined, probe.probe)
  assert.ok(f.measurement instanceof MeasurementController)
  await f.measurement.prepareStartup('https://example.invalid/not-media')
  assert.equal(probe.pending.length, 0)
  const payload = media(100),
    url = payload.data.dash.video[0]!.base_url
  f.playurl.transform(payload, 'trusted-api')
  const pending = f.measurement.prepareStartup(url)
  assert.ok(probe.pending.length > 0)
  probe.succeed()
  await pending
})

test('CR-03 rejected startup probes clean timers and cannot reopen the tab budget', async (t) => {
  let probes = 0
  const f = fixture(t, undefined, {
    read: async () => {
      probes++
      throw Error('synthetic')
    },
  })
  assert.ok(f.measurement instanceof MeasurementController)
  const payload = media(100),
    url = payload.data.dash.video[0]!.base_url
  f.playurl.transform(payload, 'trusted-api')
  const pendingBefore = f.clock.pendingCount
  await f.measurement.prepareStartup(url)
  assert.equal(f.measurement.snapshot().startup?.reason, 'preflight-error')
  assert.equal(f.clock.pendingCount, pendingBefore, 'rejected startup removes its deadline timer')
  const count = probes
  f.measurement.reset()
  await f.measurement.prepareStartup(url)
  assert.equal(probes, count)
})
