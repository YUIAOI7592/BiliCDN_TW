import test, { type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { type ControlModelSources } from '../../../src-v2/ui/control-contracts.ts'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { flushCommands, readSummary, ui } from './control-center-resources.ts'

test('R02 a pending single-host edit merges the latest remote settings under lock', async (t) => {
  const f = ui(t),
    host = TRUSTED_CATALOG[0],
    remoteHost = TRUSTED_CATALOG[2]
  const pending = f.commands.setCatalogEnabled(host, false)
  f.storage.remote('bilicdn.v2.settings', {
    ...f.settings.get(),
    considerNativeSources: false,
    catalogOverrides: { [remoteHost]: false },
    updatedAt: f.clock.now() + 1,
  })
  await f.storage.drain()
  await pending
  assert.equal(f.settings.get().considerNativeSources, false)
  assert.deepEqual(f.settings.get().catalogOverrides, { [remoteHost]: false, [host]: false })
  await assert.rejects(f.commands.setCatalogEnabled('external.invalid', true), TypeError)
})

test('UP141-RETRY overview reports attempts and state without a setting', (t) => {
  const f = ui(t)
  Object.assign(f.deps, {
    earlyRetry: {
      snapshot: () => ({ state: 'suspended', attempts: 2, reason: 'fixture', host: null }),
    },
  } satisfies Pick<ControlModelSources, 'earlyRetry'>)
  f.storage.remote('bilicdn.v2.settings', {
    ...f.settings.get(),
    earlyRetryEnabled: false,
    updatedAt: f.clock.now() + 1,
  })
  assert.ok(f.doc.flatten().some((e) => e.textContent === '提前重試：本分頁已停止 · 2 次'))
  assert.match(
    readSummary(f).textContent,
    /慢請求提前重試：本分頁已停止提前重試｜本分頁已嘗試 2 次/,
  )
})

test('V234 UI: native switch rejects synthetic changes and suppresses off before lock completion', async (t) => {
  const f = ui(t)
  f.button('CDN').emit('click')
  const input = f.toggle('允許參考 B 站原生來源')
  assert.equal(input.checked, true)
  input.checked = false
  input.emit('change', '', false)
  assert.equal(input.checked, true)
  assert.equal(f.storage.tasks.length, 0)
  input.checked = false
  input.emit('change')
  assert.equal(f.settings.get().considerNativeSources, false)
  await f.storage.drain()
  await flushCommands()
  assert.equal(f.toggle('允許參考 B 站原生來源'), input)
})

test('CC39-UI three tabs separate CDN controls from maintenance actions', async (t) => {
  const f = ui(t)
  assert.ok(f.doc.flatten().some((e) => e.textContent === 'BiliCDN 控制中心'))
  for (const label of ['總覽', 'CDN', '維護工具']) assert.ok(f.button(label))
  f.button('維護工具').emit('click')
  assert.equal(
    f.doc.flatten().some((e) => e.tag === 'details' || e.tag === 'input'),
    false,
  )
  assert.ok(f.button('清除紀錄'))
  assert.ok(f.button('還原預設'))
  f.button('CDN').emit('click')
  assert.equal(f.doc.flatten().filter((e) => e.type === 'checkbox').length, 15)
  assert.ok(!f.doc.flatten().some((e) => e.textContent.includes('網路環境分組')))
  for (const label of TRUSTED_CATALOG) {
    const input = f.toggle(label)
    assert.equal(input.checked, true)
    input.checked = false
    input.emit('change')
    await f.storage.drain()
    await flushCommands()
    assert.equal(f.settings.get().catalogOverrides[label], false)
    assert.equal(f.toggle(label), input, 'settings updates preserve the focused control')
  }
  assert.equal(f.toggle('cn-hk-eq-01-03.bilivideo.com').checked, false)
  assert.equal(f.toggle('允許參考 B 站原生來源').checked, true)
})

test('V244 UI neither restores the retired grouping switch nor creates a legacy preference', async (t) => {
  const f = ui(t)
  const key = 'bilicdn.v2.network'
  const old = { schema: 1, enabled: false, generation: 7, groups: [{ id: 'old' }] }
  assert.equal(f.storage.values.has(key), false)
  assert.equal(f.storage.listeners.has(key), false)
  f.storage.remote(key, old)
  const reset = f.commands.resetSettings()
  await f.storage.drain()
  await reset
  await flushCommands()
  assert.deepEqual(f.storage.get(key, null), old)
  f.button('CDN').emit('click')
  assert.ok(!f.doc.flatten().some((e) => e.textContent.includes('網路環境分組')))
  f.button('維護工具').emit('click')
  assert.ok(!f.doc.flatten().some((e) => e.textContent.includes('網路環境分組')))
  await f.commands.clearLearning()
  assert.deepEqual(f.storage.get(key, null), {
    schema: 1,
    enabled: false,
    generation: 8,
    groups: [],
  })
})

async function maintenance(t: TestContext) {
  const f = ui(t)
  const host = TRUSTED_CATALOG[1]
  f.storage.remote('bilicdn.v2.settings', {
    ...f.settings.get(),
    fixedHost: host,
    considerNativeSources: false,
    catalogOverrides: { [TRUSTED_CATALOG[0]]: false },
    updatedAt: f.clock.now() + 1,
  })
  await f.deps.evidence.record(host, 'video', {
    requestId: 'maintenance',
    at: f.clock.now(),
    source: 'transport',
    outcome: 'success',
    throughputMbps: 20,
    ttfbMs: 10,
    failureKind: null,
  })
  await f.deps.restrictions.add({
    host,
    kind: 'all',
    type: 'black',
    reason: 'user',
    expireAt: f.clock.now() + 60_000,
  })
  assert.equal(f.deps.evidence.list().length, 1)
  assert.equal(f.deps.restrictions.list().length, 1)
  f.button('維護工具').emit('click')
  return f
}

test('V234 UI: confirmed reset preserves learning and restores all CDN defaults', async (t) => {
  const f = await maintenance(t)
  f.storage.remote('bilicdn.v2.settings', {
    ...f.settings.get(),
    disabled: true,
    updatedAt: f.clock.now() + 2,
  })
  assert.equal(f.settings.get().disabled, true)
  const evidence = f.deps.evidence.list()
  const restrictions = f.deps.restrictions.list()
  const reset = f.button('還原預設')
  reset.emit('click')
  const first = f.button('確認執行')
  assert.equal(f.button('取消').focusCount, 1)
  first.click()
  f.button('取消').emit('click')
  assert.equal(reset.focusCount, 1)
  first.emit('click')
  assert.equal(f.storage.tasks.length, 0)
  reset.emit('click')
  const confirm = f.button('確認執行')
  assert.ok(f.doc.flatten().some((e) => e.textContent.includes('確定還原預設設定？將啟用腳本')))
  assert.equal(f.storage.tasks.length, 0)
  confirm.emit('click')
  confirm.emit('click')
  assert.equal(f.storage.tasks.length, 1)
  await f.storage.drain()
  await flushCommands()
  assert.ok(f.doc.flatten().some((e) => e.textContent === '已還原預設設定，測速紀錄已保留。'))
  assert.deepEqual(f.deps.evidence.list(), evidence)
  assert.deepEqual(f.deps.restrictions.list(), restrictions)
  assert.equal(f.settings.get().disabled, false)
  assert.equal(f.settings.get().fixedHost, null)
  assert.equal(f.settings.get().considerNativeSources, true)
  assert.deepEqual(f.settings.get().catalogOverrides, {})
  f.button('CDN').emit('click')
  for (const host of TRUSTED_CATALOG) assert.equal(f.toggle(host).checked, true)
})

test('V234 UI: confirmed clear preserves settings and removes learned restrictions', async (t) => {
  const f = await maintenance(t)
  const before = f.settings.get()
  const clear = f.commands.clearLearning.bind(f.commands)
  const calls: Promise<void>[] = []
  f.commands.clearLearning = () => {
    const completion = clear()
    calls.push(completion)
    return completion
  }
  f.button('清除紀錄').emit('click')
  const cancelled = f.button('確認執行')
  f.button('取消').emit('click')
  f.button('清除紀錄').emit('click')
  cancelled.emit('click')
  assert.equal(calls.length, 0)
  const confirm = f.button('確認執行')
  assert.ok(f.doc.flatten().some((e) => e.textContent.includes('此操作無法復原')))
  confirm.emit('click')
  f.button('還原預設').emit('click')
  assert.equal(f.button('還原預設').attributes.get('aria-disabled'), 'true')
  assert.equal(
    f.doc.flatten().some((e) => e.textContent === '確認執行'),
    false,
  )
  assert.equal(calls.length, 1)
  await calls[0]
  assert.equal(f.button('還原預設').attributes.get('aria-disabled'), 'false')
  assert.deepEqual(f.deps.evidence.list(), [])
  assert.deepEqual(f.deps.restrictions.list(), [])
  assert.deepEqual(f.settings.get(), before)
  assert.ok(f.doc.flatten().some((e) => e.textContent === '已清除測速紀錄、黑名單與故障標記。'))
})

test('V234 UI: maintenance discards stale confirmations and late failures', async (t) => {
  const f = ui(t)
  f.button('維護工具').emit('click')
  f.button('還原預設').emit('click')
  const stale = f.button('確認執行')
  f.button('CDN').emit('click')
  f.button('維護工具').emit('click')
  stale.emit('click')
  assert.equal(f.storage.tasks.length, 0)
  f.storage.set = () => {
    throw Error('controlled failure')
  }
  f.button('還原預設').emit('click')
  f.button('確認執行').emit('click')
  await f.storage.drain()
  await flushCommands()
  assert.ok(f.doc.flatten().some((e) => e.textContent === '還原預設未能完成，請稍後再試。'))
  f.button('還原預設').emit('click')
  f.button('確認執行').emit('click')
  assert.equal(f.storage.tasks.length, 1)
  f.center.close()
  f.center.show()
  f.button('維護工具').emit('click')
  const current = f.button('清除紀錄')
  current.emit('click')
  const cancel = f.button('取消')
  await f.storage.drain()
  await flushCommands()
  assert.equal(f.button('取消'), cancel)
  assert.equal(current.focusCount, 0)
  assert.equal(f.doc.flatten().find((e) => e.className === 'tool-status')?.textContent, '')
})

test('CC39-UI opened view consumes existing notifications and releases all subscriptions', (t) => {
  const f = ui(t)
  f.center.close()
  const listeners = new Set<() => void>()
  const source: ControlModelSources['monitor'] = f.deps.monitor
  source.subscribe = (listener) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }
  f.center.show()
  f.clock.advance(0)
  const before = source.snapshot()
  source.snapshot = () => ({ ...before, video: { ...before.video, playableBufferSec: 42.5 } })
  const tasks = f.clock.pendingCount
  for (const listener of listeners) listener()
  f.clock.advance(0)
  assert.ok(f.doc.flatten().some((e) => e.textContent === '42.5'))
  assert.equal(f.clock.pendingCount, tasks)
  assert.equal(listeners.size, 1)
  f.center.close()
  assert.equal(listeners.size, 0)
})
