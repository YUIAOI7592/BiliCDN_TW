import test from 'node:test'
import assert from 'node:assert/strict'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { dash, media } from '../routing/routing-fixture.ts'
import { bothPages, setOverviewCapacity, readSummary, ui } from './control-center-resources.ts'

function candidateDetails(f: ReturnType<typeof ui>) {
  const body = dash(media('choice', 'video.m4s'))
  assert.equal(f.playurl.transform(body).accepted, true)
  const item = body.data.dash.video[0]!
  const decision = f.routes.apply(item.base_url, 'video').decision
  f.request(item.base_url)
  f.clock.advance(0)
  const plan = f.routes.snapshot().activePlan!
  assert.equal(plan.id, decision.id)
  const details = readSummary(f)
    .textContent.split('\n')
    .find((line) => line.startsWith('候選限制：'))
  return { item, decision, plan, details }
}

for (const mode of ['auto', 'catalog'] as const)
  for (const count of [0, 1, 2, 3, 6, 10])
    test(`V247 UI: ${mode} lists up to five restricted candidates disabled=${count}`, async (t) => {
      const f = ui(t)
      f.storage.held = false
      const disabled = TRUSTED_CATALOG.slice(0, count)
      await f.settings.update({
        considerNativeSources: mode === 'auto',
        catalogOverrides: Object.fromEntries(disabled.map((host) => [host, false])),
      })
      const { decision, plan, details } = candidateDetails(f)
      const blocked = decision.ranking.filter((row) => !row.eligible)
      assert.equal(decision.ranking.length, mode === 'auto' ? 16 : 14)
      assert.deepEqual(
        blocked.map((row) => row.candidate.host),
        disabled,
      )
      const shown = disabled.slice(0, 5)
      assert.equal(
        details,
        count
          ? '候選限制：' + shown.map((host) => host + '（已在設定中停用）').join('；')
          : undefined,
      )
      assert.deepEqual(
        plan.restrictedCandidates,
        shown.map((host) => ({ host, reasons: ['catalog-disabled'] })),
      )
      assert.equal('ranking' in plan, false)
      assert.equal(Object.isFrozen(plan.restrictedCandidates), true)
      for (const row of plan.restrictedCandidates) {
        assert.ok(Object.isFrozen(row))
        assert.ok(Object.isFrozen(row.reasons))
      }
    })

test('V247 UI: a fixed route lists only locked alternatives and still blocks a forbidden target', async (t) => {
  const f = ui(t)
  f.storage.held = false
  const fixedHost = TRUSTED_CATALOG[2]
  await f.settings.update({ fixedHost })
  const { decision, plan, details, item } = candidateDetails(f)
  assert.equal(decision.host, fixedHost)
  assert.equal(plan.host, fixedHost)
  assert.deepEqual(item.backup_url, [])
  assert.equal(new URL(item.base_url).hostname, fixedHost)
  const locked = TRUSTED_CATALOG.filter((host) => host !== fixedHost).slice(0, 5)
  assert.equal(details, '候選限制：' + locked.map((host) => host + '（非指定路線）').join('；'))
  assert.deepEqual(
    plan.restrictedCandidates,
    locked.map((host) => ({ host, reasons: ['host-lock'] })),
  )
  await f.deps.restrictions.add({
    host: fixedHost,
    type: 'black',
    kind: 'all',
    reason: 'user',
    expireAt: f.clock.now() + 60_000,
  })
  assert.equal(f.routes.apply(item.base_url, 'video').url, null)
})

test('V247 UI: one host retains the ordered manual restrictions and circuit isolation', async (t) => {
  const f = ui(t)
  f.storage.held = false
  const host = TRUSTED_CATALOG[0]
  await f.settings.update({ catalogOverrides: { [host]: false } })
  for (const type of ['dead', 'black'] as const)
    await f.deps.restrictions.add({
      host,
      type,
      kind: 'video',
      reason: 'fixture',
      expireAt: f.clock.now() + 60_000,
    })
  await f.deps.evidence.record(host, 'video', {
    requestId: 'failure',
    at: f.clock.now(),
    source: 'transport',
    outcome: 'failure',
    failureKind: 'http-5xx',
    throughputMbps: null,
    ttfbMs: null,
  })
  const { decision, plan, details } = candidateDetails(f)
  assert.notEqual(decision.host, host)
  assert.equal(
    details,
    `候選限制：${host}（黑名單、已標記為不可用、已在設定中停用、近期故障，暫時避開）`,
  )
  assert.deepEqual(plan.restrictedCandidates, [
    { host, reasons: ['black', 'dead', 'catalog-disabled', 'circuit-open'] },
  ])
  assert.ok(
    f.routes.snapshot().circuits.some((row) => row.host === host && row.phase === 'isolated'),
  )
})

test('V247 UI: original and Native candidates on one restricted host retain separate rows', async (t) => {
  const f = ui(t)
  const host = new URL(media('choice', 'video.m4s')).hostname
  await f.deps.restrictions.add({
    host,
    type: 'black',
    kind: 'video',
    reason: 'fixture',
    expireAt: f.clock.now() + 60_000,
  })
  const { decision, plan, details } = candidateDetails(f)
  assert.deepEqual(
    decision.ranking.filter((row) => !row.eligible).map((row) => row.candidate.type),
    ['root-original', 'native-signed'],
  )
  assert.equal(details, `候選限制：${host}（黑名單）；${host}（黑名單）`)
  assert.deepEqual(plan.restrictedCandidates, [
    { host, reasons: ['black'] },
    { host, reasons: ['black'] },
  ])
})

test('V247 UI: fixed-host waiting explains the paused measurement on both pages', (t) => {
  const f = ui(t)
  f.storage.remote('bilicdn.v2.settings', {
    ...f.settings.get(),
    fixedHost: TRUSTED_CATALOG[2],
    updatedAt: f.clock.now() + 1,
  })
  f.measurement.snapshot = () => ({ state: 'waiting', reason: 'fixed-host', host: null })
  bothPages(f, (text) => assert.match(text, /嚴格固定，暫停測速/))
})

for (const [action, delay, expected] of [
  ['await-reload-deadline', 999, '本階段剩餘 1 秒（依最近採樣估算）'],
  ['await-reload-deadline', undefined, '重載時間暫無法估算'],
  ['await-reload-deadline', Infinity, '重載時間暫無法估算'],
  ['verify-restore', 4_000, '本階段剩餘 4 秒'],
] as const)
  test(`V247 UI: ${action} describes the snapshot deadline with delay ${delay}`, (t) => {
    const f = ui(t)
    const before = f.recovery.snapshot()
    f.recovery.snapshot = () => ({
      ...before,
      state: 'waiting',
      remainingReloads: 1,
      nextAction: action,
      deadlineAt: delay === undefined ? undefined : f.clock.now() + delay,
    })
    f.center.show()
    const text = readSummary(f).textContent
    assert.ok(text.includes(expected))
    if (!Number.isFinite(delay)) assert.doesNotMatch(text, /本階段剩餘|Infinity|NaN/)
    if (action !== 'await-reload-deadline') assert.doesNotMatch(text, /依最近採樣估算/)
  })

test('UP141-DIAG overview reports conservative throughput, demand and rejected alternatives on demand', (t) => {
  const f = ui(t)
  setOverviewCapacity(f, 12, 6_400_000)
  const before = f.routes.snapshot()
  f.clock.advance(0)
  const baselineTasks = f.clock.pendingCount
  f.routes.snapshot = () => ({
    ...before,
    activePlan: {
      ...before.activePlan!,
      restrictedCandidates: [{ host: TRUSTED_CATALOG[1], reasons: ['black'] }],
    },
  })
  f.center.show()
  const text = readSummary(f)!.textContent
  assert.match(text, /保守吞吐 12\.00 Mbps｜需求 8\.00 Mbps｜餘裕 1\.50 倍/)
  assert.match(text, /候選限制：.*黑名單/)
  f.clock.advance(0)
  assert.equal(f.clock.pendingCount, baselineTasks)
})

test('UP141-DIAG qualified early release displays measured waiting and an unambiguous reason', (t) => {
  const f = ui(t),
    before = f.measurement.snapshot()
  f.measurement.snapshot = () => ({
    ...before,
    startup: {
      state: 'complete',
      reason: 'qualified-early',
      elapsedMs: 375.6,
    },
  })
  f.center.show()
  assert.ok(f.doc.flatten().some((e) => /^起播：.* · 376 ms$/.test(e.textContent)))
  const text = readSummary(f)!.textContent
  assert.match(
    text,
    /起播前測試：已測試並選好起播路線｜等待 376 ms｜結束：已找到足夠快的候選，提早放行/,
  )
  assert.doesNotMatch(text, /測試沒有明確結果/)
})

for (const [reason, elapsedMs, expected] of [
  ['measured', 3000, '等待 3000 ms｜結束：已取得有效量測'],
  ['inconclusive', 3000, '等待 3000 ms｜結束：證據不足'],
  ['qualified-early', Infinity, '結束：已找到足夠快的候選，提早放行'],
] as const) {
  test(`UP141-DIAG ${reason} release reports only a finite waiting duration`, (t) => {
    const f = ui(t),
      before = f.measurement.snapshot()
    f.measurement.snapshot = () => ({
      ...before,
      startup: {
        state: 'complete',
        reason,
        elapsedMs,
      },
    })
    f.center.show()
    const short = f.doc.flatten().find((e) => e.textContent.startsWith('起播：'))!.textContent
    if (Number.isFinite(elapsedMs)) assert.match(short, / · 3000 ms$/)
    else assert.doesNotMatch(short, / ms|Infinity|NaN/)
    const text = readSummary(f)!.textContent
    assert.ok(text.includes(expected))
    assert.doesNotMatch(text, /Infinity|NaN/)
    if (!Number.isFinite(elapsedMs)) assert.doesNotMatch(text, /等待 \d+ ms/)
  })
}

for (const [mode, sizeKnown, expected, short] of [
  ['middle', true, '健康探測：中段｜大小已驗證（不代表未快取）', ' · 中段 · 大小已驗證'],
  ['head', false, '健康探測：首段｜大小未知（不代表未快取）', ' · 首段 · 大小未知'],
] as const) {
  test(`UP141-DIAG ${mode} probe summary exposes bounded facts without request details`, (t) => {
    const f = ui(t),
      before = f.measurement.snapshot()
    f.measurement.snapshot = () => ({
      ...before,
      range: Object.assign(
        { mode, sizeKnown },
        {
          url: 'https://example.invalid/private-path?token=summary-secret',
          totalBytes: 123456789,
          startByte: 1048576,
        },
      ),
    })
    f.center.show()
    assert.ok(f.doc.flatten().some((e) => e.textContent.endsWith(short)))
    const text = readSummary(f)!.textContent
    assert.ok(text.includes(expected))
    assert.doesNotMatch(text, /example\.invalid|private-path|summary-secret|123456789|1048576/)
  })
}

for (const [kind, expected] of [
  ['playurl', '一般播放資料'],
  ['ogv-playview', 'OGV 正片'],
  ['ogv-precheck', 'OGV 片頭檢查（原文傳遞）'],
] as const) {
  test(`UP141-DIAG ${kind} summary renders endpoint kind without URL or payload`, (t) => {
    const f = ui(t),
      before = f.deps.transport.snapshot()
    f.deps.transport.snapshot = () => ({
      ...before,
      lastApiEndpoint: Object.assign(
        { kind, transport: 'fetch' as const, observedAt: f.clock.now() },
        {
          url: 'https://api.bilibili.com/ogv/player/playview?cid=987654&token=summary-secret',
          payload: { cookie: 'cookie-secret', player: { marker: 'player-secret' } },
        },
      ),
    })
    f.center.show()
    const text = readSummary(f)!.textContent
    assert.ok(text.includes(`播放入口：${expected}`))
    assert.doesNotMatch(text, /https:|playview\?|987654|summary-secret|cookie-secret|player-secret/)
  })
}

test('UP141-DIAG summaries are read on opening and add no periodic rendering or commands', (t) => {
  const f = ui(t),
    before = f.measurement.snapshot()
  let reads = 0
  f.measurement.snapshot = () => {
    reads++
    return before
  }
  f.clock.advance(0)
  const tasks = f.clock.pendingCount
  f.center.show()
  f.clock.advance(0)
  const initialReads = reads
  assert.ok(initialReads > 0)
  assert.equal(f.clock.pendingCount, tasks)
  f.clock.advance(2000)
  assert.equal(
    reads,
    initialReads + 2,
    'the existing one-second monitor tick refreshes the compact read model',
  )
  assert.equal(f.clock.pendingCount, tasks)
  assert.equal(f.storage.tasks.length, 0)
})
