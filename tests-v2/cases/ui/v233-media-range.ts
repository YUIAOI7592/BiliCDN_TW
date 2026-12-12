import test from 'node:test'
import assert from 'node:assert/strict'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { bothPages, readSummary, setOverviewCapacity, ui } from './control-center-resources.ts'

test('V233 UI: both pages share live audio and video avoidance without exposing request data', (t) => {
  const f = ui(t)
  const before = f.routes.snapshot()
  const audio = {
    kind: 'audio',
    issue: 'oversized',
    remainingSeconds: 12,
    action: 'alternative',
    host: '[2001:db8::1]',
    url: 'https://private.example/test?token=secret',
    range: 'bytes=100-200',
  } as const
  const video = {
    kind: 'video',
    issue: 'outside-range',
    remainingSeconds: 3,
    action: 'pending',
  } as const
  f.routes.snapshot = () => ({ ...before, mediaRanges: [audio, video] })
  const check = (text: string) => {
    assert.match(text, /音訊分段回應超量 · 已改用其他來源 · 暫避剩餘 12 秒/)
    assert.match(text, /影片回應超出請求範圍 · 等待下一筆請求 · 暫避剩餘 3 秒/)
    assert.doesNotMatch(text, /2001:db8|private\.example|token=secret|bytes=100-200/)
  }
  bothPages(f, check)
  f.button('總覽').emit('click')
  check(readSummary(f).textContent)
  f.routes.snapshot = () => ({ ...before, mediaRanges: [{ ...audio, remainingSeconds: 11 }] })
  f.deps.monitor.tick()
  f.clock.advance(0)
  const supply = f.doc.flatten().find((e) => e.className === 'supply')!
  assert.match(supply.textContent, /暫避剩餘 11 秒/)
  assert.doesNotMatch(supply.textContent, /影片回應超出|剩餘 12 秒/)
  f.routes.snapshot = () => before
  bothPages(f, (text) => assert.doesNotMatch(text, /暫避剩餘|分段回應超量|回應超出/))
})

test('V233 UI: retained, emergency and fixed routes distinguish actual handling on both pages', (t) => {
  const f = ui(t)
  const before = f.routes.snapshot()
  const video = { kind: 'video', issue: 'oversized', remainingSeconds: 8 } as const
  f.routes.snapshot = () => ({ ...before, mediaRanges: [{ ...video, action: 'retained' }] })
  bothPages(f, (text) => {
    assert.match(text, /影片分段回應超量 · 本次保留目前來源 · 暫避剩餘 8 秒/)
    assert.doesNotMatch(text, /已改用其他來源/)
  })
  f.routes.snapshot = () => ({
    ...before,
    mediaRanges: [{ ...video, action: 'emergency', remainingSeconds: 0 }],
  })
  bothPages(f, (text) => {
    assert.match(text, /影片分段回應超量 · 緩衝不足，已緊急回用/)
    assert.doesNotMatch(text, /暫避剩餘/)
  })
  f.routes.snapshot = () => ({
    ...before,
    mediaRanges: [{ ...video, action: 'fixed', remainingSeconds: 0 }],
  })
  f.storage.remote('bilicdn.v2.settings', {
    ...f.settings.get(),
    fixedHost: TRUSTED_CATALOG[0],
    updatedAt: f.clock.now() + 1,
  })
  bothPages(f, (text) => {
    assert.match(text, /影片分段回應超量 · 維持指定節點/)
    assert.doesNotMatch(text, /暫避剩餘|已改用其他來源/)
  })
  f.storage.remote('bilicdn.v2.settings', {
    ...f.settings.get(),
    disabled: true,
    updatedAt: f.clock.now() + 2,
  })
  bothPages(f, (text) => assert.doesNotMatch(text, /分段回應超量|維持指定節點/))
})

test('V233 UI: abnormal completed video is not labeled successful or healthy supply', (t) => {
  const f = ui(t)
  setOverviewCapacity(f, 20, 1_000_000)
  const before = f.routes.snapshot()
  const host = TRUSTED_CATALOG[0]
  const video = {
    generation: f.session.get().generation,
    epoch: f.session.get().epoch,
    representation: f.session.get().representation,
    decisionId: before.activePlan!.id,
    kind: 'video',
    routeType: 'catalog-generated',
    originalHost: host,
    targetHost: host,
    responseHost: host,
    outcome: 'success',
    status: 200,
    observedAt: f.clock.now(),
    attributionStatus: 'matched',
    mediaRangeIssue: 'oversized',
  } as const
  f.routes.snapshot = () => ({ ...before, latest: { video } })
  f.measurement.snapshot = () => ({ state: 'running', reason: 'candidate-1', host: null })
  bothPages(f, (text) => assert.doesNotMatch(text, /影片供片 · |成功 · HTTP 200/))
  f.button('總覽').emit('click')
  assert.ok(f.doc.flatten().some((e) => e.textContent.includes('分段回應超量 · HTTP 200')))
  assert.match(readSummary(f).textContent, /影片：.*分段回應超量（HTTP 200）/)
})
