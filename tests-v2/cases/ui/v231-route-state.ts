import test from 'node:test'
import assert from 'node:assert/strict'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { ui, readSummary, setOverviewCapacity } from './control-center-resources.ts'

function bothPages(f: ReturnType<typeof ui>, check: (text: string) => void) {
  for (const tab of ['總覽', 'CDN']) {
    f.button(tab).emit('click')
    check(
      f.doc
        .flatten()
        .filter((e) => e.tag !== 'option' && e.tag !== 'style')
        .map((e) => e.textContent)
        .join('\n'),
    )
  }
}

test('V231 UI: slow service and bounded replacement progress are visible on both pages', (t) => {
  const f = ui(t)
  setOverviewCapacity(f, 5.2, 10_000_000)
  const before = f.routes.snapshot()
  f.routes.snapshot = () => ({ ...before, insufficient: true })
  f.measurement.snapshot = () => ({
    state: 'running',
    reason: 'slow-candidate-1',
    host: TRUSTED_CATALOG[2],
  })
  bothPages(f, (text) => {
    assert.match(text, /目前已測節點均未達播放需求/)
    assert.match(text, /5\.20/)
    assert.match(text, /12\.50 Mbps/)
    assert.match(text, /嚴重不足/)
    assert.match(text, /正在尋找更快的節點.*1\s*\/\s*2/)
    assert.doesNotMatch(text, /網路異常保護中|熔斷 L/)
  })
})

test('V231 UI: protection and exhausted probes never imply healthy playback or capacity', (t) => {
  const f = ui(t)
  const before = f.routes.snapshot()
  f.routes.snapshot = () => ({
    ...before,
    connection: { kind: 'video', phase: 'protected', nextSec: 5 },
  })
  bothPages(f, (text) => {
    assert.match(text, /網路異常保護中/)
    assert.match(text, /5 秒後試連/)
    assert.match(text, /暫停新增.*熔斷/)
  })
  f.routes.snapshot = () => ({
    ...before,
    connection: { kind: 'audio', phase: 'exhausted', nextSec: null },
  })
  bothPages(f, (text) => {
    assert.match(text, /音訊.*試連次數已用完/)
    assert.doesNotMatch(text, /5 秒後試連/)
  })
  f.routes.snapshot = () => ({
    ...before,
    connection: { kind: 'audio', phase: 'restored', nextSec: null },
  })
  bothPages(f, (text) => {
    assert.match(text, /音訊連線已恢復.*等待速度確認/)
    assert.doesNotMatch(text, /試連次數已用完|已恢復播放/)
  })
})

test('V231 UI: strict fixed waiting identifies the host and separates bans and circuit debt', async (t) => {
  const f = ui(t),
    host = TRUSTED_CATALOG[0]
  f.storage.remote('bilicdn.v2.settings', {
    ...f.settings.get(),
    fixedHost: host,
    updatedAt: f.clock.now() + 1,
  })
  const before = f.routes.snapshot()
  f.routes.snapshot = () => ({
    ...before,
    connection: { kind: 'video', phase: 'protected', nextSec: 2 },
  })
  bothPages(f, (text) => {
    assert.match(text, /嚴格固定/)
    assert.ok(text.includes(host))
    assert.match(text, /等待指定節點恢復/)
  })
  f.button('總覽').emit('click')
  assert.match(readSummary(f).textContent, /嚴格固定/)
  assert.doesNotMatch(readSummary(f).textContent, /優先固定|可參考 B 站原生來源/)
  f.routes.snapshot = () => ({
    ...before,
    circuits: [
      {
        host,
        kind: 'video',
        phase: 'isolated',
        level: 2,
        reason: 'isolated',
        until: f.clock.now() + 600000,
        remainingSec: 600,
        progressSec: 0,
      },
    ],
  })
  bothPages(f, (text) => assert.match(text, /熔斷 L2/))
  f.routes.snapshot = () => before
  await f.deps.restrictions.add({
    host,
    kind: 'all',
    type: 'black',
    reason: 'user',
    expireAt: f.clock.now() + 60000,
  })
  bothPages(f, (text) => {
    assert.match(text, /黑名單/)
    assert.doesNotMatch(text, /熔斷 L2|2 秒後試連/)
  })
})
