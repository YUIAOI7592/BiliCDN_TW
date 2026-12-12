import test from 'node:test'
import assert from 'node:assert/strict'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { epochId } from '../../../src-v2/domain/model.ts'
import { bothPages, readSummary, setOverviewCapacity, ui } from './control-center-resources.ts'

const settled = {
  samples: 2,
  cooldownSeconds: 0,
  emergencyUsed: false,
  observing: false,
  pressured: false,
} as const

test('V232 UI: both pages separate video supply from an active background probe', (t) => {
  const f = ui(t),
    video = TRUSTED_CATALOG[0],
    probe = TRUSTED_CATALOG[2]
  setOverviewCapacity(f, 23.26, 1_092_509, 2)
  const before = f.routes.snapshot()
  const transfer = {
    generation: f.session.get().generation,
    epoch: f.session.get().epoch,
    representation: f.session.get().representation,
    decisionId: before.activePlan!.id,
    kind: 'video',
    routeType: 'catalog-generated',
    originalHost: video,
    targetHost: video,
    responseHost: video,
    outcome: 'success',
    status: 206,
    observedAt: f.clock.now(),
    attributionStatus: 'matched',
  } as const
  f.routes.snapshot = () => ({ ...before, stability: settled, latest: { video: transfer } })
  f.measurement.snapshot = () => ({ state: 'running', reason: 'candidate-2', host: probe })
  bothPages(f, (text) => {
    assert.ok(text.includes('影片供片 · ' + video))
    assert.ok(text.includes('背景測速 · ' + probe))
    assert.match(text, /測試中 2 \/ 3/)
    assert.match(text, /維持目前節點/)
    assert.ok(!text.includes('影片供片 · ' + probe))
  })
  f.button('總覽').emit('click')
  assert.ok(readSummary(f).textContent.includes('背景測速 · ' + probe))
  f.routes.snapshot = () => ({
    ...before,
    latest: { video: { ...transfer, epoch: epochId(transfer.epoch - 1) } },
  })
  bothPages(f, (text) => {
    assert.ok(text.includes('背景測速 · ' + probe))
    assert.doesNotMatch(text, /影片供片 · /)
  })
  f.routes.snapshot = () => ({
    ...before,
    latest: { video: { ...transfer, outcome: 'failure', status: 403 } },
  })
  f.measurement.snapshot = () => ({
    state: 'running',
    reason: 'slow-candidate-1',
    host: 'https://' + probe + '/test?private-query',
  })
  bothPages(f, (text) => {
    assert.match(text, /背景測速.*正在尋找更快的節點/)
    assert.doesNotMatch(text, /影片供片 · |private-query/)
  })
  f.measurement.snapshot = () => ({ state: 'waiting', reason: 'cross-tab-cooldown', host: probe })
  bothPages(f, (text) => {
    assert.match(text, /共用測速冷卻中/)
    assert.doesNotMatch(text, /影片供片 · |背景測速 · |測試中 2 \/ 3/)
  })
})

test('V232 UI: both pages show observation, cooldown and emergency use without stale guidance', (t) => {
  const f = ui(t)
  setOverviewCapacity(f, 5, 8_000_000)
  const before = f.routes.snapshot()
  const stability = { ...settled, observing: true, samples: 1, cooldownSeconds: 24 }
  f.routes.snapshot = () => ({ ...before, stability })
  bothPages(f, (text) => {
    assert.match(text, /新節點觀察中.*有效傳輸 1 \/ 2/)
    assert.match(text, /換站冷卻剩餘 24 秒/)
    assert.doesNotMatch(text, /已使用緊急換站/)
  })
  f.routes.snapshot = () => ({ ...before, stability: { ...stability, emergencyUsed: true } })
  bothPages(f, (text) => assert.match(text, /已使用緊急換站/))
  f.routes.snapshot = () => ({
    ...before,
    stability,
    connection: { kind: 'video', phase: 'protected', nextSec: 2 },
  })
  bothPages(f, (text) => {
    assert.match(text, /網路異常保護中/)
    assert.doesNotMatch(text, /新節點觀察中|換站冷卻|已使用緊急換站/)
  })
  f.routes.snapshot = () => ({ ...before, stability })
  f.storage.remote('bilicdn.v2.settings', {
    ...f.settings.get(),
    fixedHost: TRUSTED_CATALOG[0],
    updatedAt: f.clock.now() + 1,
  })
  bothPages(f, (text) => {
    assert.match(text, /嚴格固定/)
    assert.doesNotMatch(text, /新節點觀察中|換站冷卻|已使用緊急換站/)
  })
})

test('V232 UI: marginal capacity and pressure explain the current strategy', (t) => {
  const f = ui(t)
  f.setVideo({ ...f.video(), playableBufferSec: 35 })
  setOverviewCapacity(f, 2.72, 1_092_509, 2)
  const before = f.routes.snapshot()
  f.routes.snapshot = () => ({ ...before, stability: settled })
  bothPages(f, (text) => assert.match(text, /供片餘裕偏低.*緩衝充足，繼續觀察/))
  f.setVideo({ ...f.video(), playableBufferSec: 4.2 })
  f.deps.monitor.tick()
  f.routes.snapshot = () => ({ ...before, stability: { ...settled, pressured: true } })
  bothPages(f, (text) => {
    assert.match(text, /緩衝即將耗盡/)
    assert.doesNotMatch(text, /緩衝充足|已使用緊急換站/)
  })
  f.routes.snapshot = () => before
  bothPages(f, (text) => assert.doesNotMatch(text, /供片餘裕偏低|緩衝即將耗盡|緩衝充足/))
})
