import { observedPlaybackDemand } from '../domain/playback-demand.ts'
import { capacityGrade, STABLE_BUFFER_SEC, EMERGENCY_BUFFER_SEC } from '../domain/route-capacity.ts'
import { catalogRestrictions } from '../domain/route-policy.ts'
import { type ControlCenterSnapshot } from './control-contracts.ts'
import {
  attributionLabel,
  measurementLabel,
  mediaRangeLabels,
  plain,
  restrictionLabel,
  transferLabel,
} from './labels.ts'
const positive = (value: number | null | undefined): value is number =>
  value != null && Number.isFinite(value) && value > 0

function currentDemand(model: ControlCenterSnapshot): number | null {
  const video = model.monitor.video,
    rep = model.routes.representation
  if (
    !video.available ||
    !model.session.representation ||
    model.routes.attribution !== 'confirmed' ||
    rep?.kind !== 'video' ||
    !positive(rep.bandwidth) ||
    !positive(video.playbackRate)
  )
    return null
  return observedPlaybackDemand('video', rep.bandwidth, video.playbackRate)?.requiredMbps ?? null
}

function supplyNotice(model: ControlCenterSnapshot): string {
  const { settings, routes } = model
  if (settings.disabled || model.session.disabled) return ''
  const fixed = settings.fixedHost,
    connection = routes.connection
  if (fixed) {
    const blocked = model.restrictions.find((row) => row.host === fixed)
    const catalog = catalogRestrictions(settings.catalogOverrides)
    const isolated = routes.circuits.find((row) => row.host === fixed && row.phase === 'isolated')
    if (blocked) {
      const kind = blocked.kind === 'all' ? '影音' : blocked.kind === 'video' ? '影片' : '音訊'
      return '固定節點受' + kind + '限制 · ' + restrictionLabel(blocked.type) + ' · 等待解除限制'
    }
    if (catalog.disabledCatalogHosts.has(fixed)) return '固定節點已手動停用 · 等待重新啟用'
    if (catalog.defaultUnavailableHosts.has(fixed)) return '固定節點預設不使用 · 等待啟用'
    if (isolated && !connection)
      return (
        '固定節點' +
        (isolated.kind === 'video' ? '影片' : '音訊') +
        '熔斷 L' +
        isolated.level +
        ' · 等待隔離結束'
      )
    if (!connection && routes.activePlan?.action === 'block')
      return '固定節點目前沒有合法路線 · 等待指定節點恢復'
  }
  if (connection) {
    const kind = connection.kind === 'video' ? '影片' : '音訊'
    if (connection.phase === 'restored') return kind + '連線已恢復 · 等待速度確認'
    const waiting = fixed
      ? '固定節點無法連線 · 等待指定節點恢復'
      : '網路異常保護中 · 暫停新增網路熔斷'
    const next =
      connection.phase === 'exhausted'
        ? '試連次數已用完，等待新請求或手動播放'
        : connection.nextSec === null
          ? '等待試連時機'
          : connection.nextSec === 0
            ? '準備試連'
            : connection.nextSec + ' 秒後試連'
    return kind + ' · ' + waiting + ' · ' + next
  }
  return routes.insufficient ? '供片速度不足 · 目前已測節點均未達播放需求' : ''
}

function stabilityNotice(model: ControlCenterSnapshot, grade: ReturnType<typeof capacityGrade>) {
  const { routes, settings, monitor } = model
  const state = routes.stability
  if (!state || settings.fixedHost || routes.connection || monitor.recoveryActive) return ''
  const buffer = monitor.video.playableBufferSec
  const notes: string[] = []
  if (state.pressured)
    notes.push(buffer < EMERGENCY_BUFFER_SEC ? '緩衝即將耗盡' : '可播緩衝持續下降')
  if (state.emergencyUsed) notes.push('已使用緊急換站')
  if (state.observing) notes.push(`新節點觀察中 · 有效傳輸 ${state.samples} / 2`)
  if (state.cooldownSeconds > 0) notes.push(`換站冷卻剩餘 ${state.cooldownSeconds} 秒`)
  if (!state.observing && !state.pressured && !routes.insufficient) {
    if (grade === 'marginal')
      notes.push(
        buffer >= STABLE_BUFFER_SEC
          ? '供片餘裕偏低 · 緩衝充足，繼續觀察'
          : '供片餘裕偏低 · 觀察緩衝變化',
      )
    else if (grade === 'adequate' || grade === 'ample') notes.push('維持目前節點')
    else if (grade === 'slow' || grade === 'critical') notes.push('供片速度不足 · 觀察換站條件')
  }
  return notes.join(' · ')
}

function rangeNotices({ routes, settings, session }: ControlCenterSnapshot) {
  if (settings.disabled || session.disabled) return []
  return (routes.mediaRanges ?? []).map((row) => {
    const media = row.kind === 'video' ? '影片' : '音訊'
    const action = plain(row.action, {
      pending: '等待下一筆請求',
      alternative: '已改用其他來源',
      retained: '本次保留目前來源',
      fixed: '維持指定節點',
      emergency: '緩衝不足，已緊急回用原站',
    })
    const remaining =
      Number.isSafeInteger(row.remainingSeconds) && row.remainingSeconds > 0
        ? ' · 暫避剩餘 ' + row.remainingSeconds + ' 秒'
        : ''
    return media + plain(row.issue, mediaRangeLabels) + ' · ' + action + remaining
  })
}

function measurementNotice(model: ControlCenterSnapshot, currentHost?: string) {
  const { measurement, routes, session, settings } = model
  const { state, reason, host } = measurement
  if (settings.disabled || session.disabled) return '腳本已停用'
  if (state !== 'running' || !/^(?:candidate-[123]|slow-candidate-[12])$/.test(reason))
    return '主動量測 · ' + measurementLabel(state, reason)
  if (settings.fixedHost) return measurementLabel('waiting', 'fixed-host')
  if (routes.connection) return '等待網路恢復，暫停測速'
  const latest = routes.latest.video
  const delivery =
    currentHost &&
    routes.attribution === 'confirmed' &&
    latest?.outcome === 'success' &&
    !latest.mediaRangeIssue &&
    latest.attributionStatus === 'matched' &&
    latest.generation === session.generation &&
    latest.epoch === session.epoch &&
    latest.representation === session.representation &&
    latest.decisionId === routes.activePlan?.id &&
    latest.targetHost === currentHost &&
    latest.responseHost === currentHost
      ? '影片供片 · ' + currentHost + '\n'
      : ''
  const target = host && /^[a-z0-9.-]+\.[a-z]+$/i.test(host) ? ' · ' + host : ''
  return delivery + '背景測速' + target + ' · ' + measurementLabel(state, reason)
}

/** Overview and CDN use one current snapshot, without accumulating previous estimates. */
export function routePresentation(model: ControlCenterSnapshot) {
  const routes = model.routes,
    plan = routes.activePlan
  const candidate = routes.currentCapacity
  const capacity =
    candidate &&
    !model.settings.disabled &&
    !model.session.disabled &&
    candidate.generation === model.session.generation &&
    candidate.epoch === model.session.epoch &&
    candidate.representation === model.session.representation &&
    candidate.decisionId === plan?.id &&
    candidate.host === plan.host &&
    candidate.routeType === plan.routeType
      ? candidate
      : null
  const safeMbps =
    capacity?.sampleStatus === 'available' && positive(capacity.safeMbps) ? capacity.safeMbps : null
  const confidence = capacity?.capacityConfidence
  const historical = confidence === 'historical' || confidence === 'revalidation'
  const evidenceLabel =
    confidence === 'sufficient'
      ? '近期容量'
      : confidence === 'provisional'
        ? '單筆試用'
        : confidence === 'revalidation'
          ? '隔離到期，待再驗證'
          : '歷史估計，待驗證'
  const requiredMbps = currentDemand(model)
  const margin = safeMbps !== null && requiredMbps !== null ? safeMbps / requiredMbps : null
  const ratio = positive(margin) ? margin : null
  const missing = model.settings.disabled
    ? '腳本已停用'
    : model.interception.hookState !== 'installed' ||
        !model.interception.fetchInstalled ||
        !model.interception.xhrInstalled
      ? '請求攔截未完整'
      : !capacity
        ? routes.attribution === 'awaiting-second-video-transfer'
          ? '等待第二筆影片資料'
          : routes.attribution === 'awaiting-matched-video'
            ? '等待可辨識影片資料'
            : '尚未建立目前路線'
        : capacity.sampleStatus === 'expired'
          ? '目前路線的速度樣本已過期'
          : '目前路線尚無有效速度樣本'
  const level = capacityGrade(ratio)
  const grade = plain(level, {
    ample: '充裕',
    adequate: '足速',
    marginal: '偏慢',
    slow: '慢速',
    critical: '嚴重不足',
    unknown: '未知',
  })
  return {
    supply: [
      supplyNotice(model),
      capacity && routes.attribution === 'confirmed'
        ? stabilityNotice(model, historical ? 'unknown' : level)
        : '',
    ]
      .filter(Boolean)
      .concat(rangeNotices(model))
      .join('\n'),
    measurement: measurementNotice(model, capacity?.host),
    route: model.settings.disabled
      ? '網站自行選擇 CDN'
      : model.settings.fixedHost
        ? '嚴格固定 · ' + model.settings.fixedHost
        : '自動 CDN · ' + (plan?.host ?? model.session.affinity?.host ?? '尚未確認'),
    historical,
    estimatedCompletionMs: capacity?.estimatedCompletionMs ?? null,
    safeMbps,
    ratio,
    requiredMbps,
    speedHint:
      safeMbps !== null
        ? capacity!.host +
          ' · ' +
          (capacity!.evidenceOrigin === 'current-transport'
            ? '目前內容傳輸'
            : capacity!.evidenceOrigin === 'current-probe'
              ? '目前內容探測'
              : '歷史影片樣本') +
          '的保守估計 · ' +
          evidenceLabel
        : missing,
    marginHint:
      ratio !== null && requiredMbps !== null
        ? (historical ? '歷史估計 · ' : confidence === 'provisional' ? '單筆試用 · ' : '') +
          '需求 ' +
          requiredMbps.toFixed(2) +
          ' Mbps · ' +
          grade
        : safeMbps !== null
          ? '尚無有效需求估計'
          : missing,
  }
}

export function overviewPresentation(model: ControlCenterSnapshot, now: number) {
  const video = model.monitor.video,
    routes = model.routes,
    elapsedMs = model.measurement.startup?.elapsedMs,
    range = model.measurement.range
  const dimensions =
    video.available &&
    Number.isInteger(video.width) &&
    video.width > 0 &&
    Number.isInteger(video.height) &&
    video.height > 0
  const rep = routes.representation
  const format =
    rep && positive(rep.height) && (!dimensions || rep.height === video.height)
      ? rep.height + 'p / ' + rep.codec
      : dimensions
        ? video.width + '×' + video.height + '（播放器，編碼未確認）'
        : attributionLabel(routes.attribution)
  const transfers = (['video', 'audio'] as const).map((kind) => {
    const latest = routes.latest[kind],
      sent = routes.requested[kind]
    const observed =
      latest &&
      (latest.generation == null || latest.generation === model.session.generation) &&
      (latest.epoch == null || latest.epoch === model.session.epoch)
        ? latest
        : undefined
    const requested =
      sent && sent.generation === model.session.generation && sent.epoch === model.session.epoch
        ? sent
        : undefined
    const age = observed ? Math.max(0, Math.floor((now - observed.observedAt) / 1000)) : 0
    return {
      kind,
      observed,
      host: observed?.responseHost ?? '尚未確認回應主機',
      detail: observed
        ? transferLabel(observed) +
          ' · HTTP ' +
          observed.status +
          ' · ' +
          age +
          ' 秒前' +
          (now - observed.observedAt > 60000 ? '（較早的回應）' : '')
        : requested
          ? '已送往 ' + requested.targetHost + '，等待回應'
          : '目前尚未觀察到請求',
    }
  })
  return {
    ...routePresentation(model),
    format,
    transfers,
    startupMs: elapsedMs != null && Number.isFinite(elapsedMs) ? Math.round(elapsedMs) : null,
    probeRange: range
      ? [range.mode === 'middle' ? '中段' : '首段', range.sizeKnown ? '大小已驗證' : '大小未知']
      : null,
  }
}
