import {
  type ControlCenterSnapshot,
  type ControlViewFrame,
  type ControlViewActions,
  type ControlViewBinding,
} from './control-contracts.ts'
import { DEFAULT_UNAVAILABLE_HOSTS, TRUSTED_CATALOG } from '../domain/catalog.ts'
import { type ControlCommandPort } from '../application/control-ports.ts'
import { createRow } from './elements.ts'
import { settingToggle } from './setting-controls.ts'
import { restrictionLabel } from './labels.ts'
import { circuitPresentation } from './circuit-presentation.ts'
import { routePresentation } from './overview-presentation.ts'
export function renderCdn(
  commands: ControlCommandPort,
  frame: ControlViewFrame,
  actions: ControlViewActions,
  initialModel: ControlCenterSnapshot,
): ControlViewBinding {
  const mode = document.createElement('select')
  mode.setAttribute('aria-label', 'CDN 選擇方式')
  mode.append(
    new Option('自動挑選 CDN', ''),
    ...TRUSTED_CATALOG.map((host) => new Option('嚴格固定 · ' + host, host)),
  )
  let currentModel = initialModel
  mode.value = currentModel.settings.fixedHost ?? ''
  let pending = false
  mode.addEventListener('change', (event) => {
    if (!event.isTrusted || !actions.ownsView() || pending) {
      mode.value = currentModel.settings.fixedHost ?? ''
      return
    }
    pending = true
    void actions.refreshAfter(commands.updateSettings({ fixedHost: mode.value || null }), () => {
      pending = false
    })
  })
  const native = settingToggle(
    '允許參考 B 站原生來源',
    (m) => m.settings.considerNativeSources,
    (value) => commands.updateSettings({ considerNativeSources: value }),
    actions,
    initialModel,
    '預設啟用。自動模式可使用 B 站當次授權的來源。嚴格固定時只使用指定節點。',
  )
  const grouping = settingToggle(
    '依網路環境分組學習',
    (m) => m.networkEnabled,
    (enabled) => commands.setNetworkEnabled(enabled),
    actions,
    initialModel,
    '預設啟用。播放時向 B 站查詢地區與網路業者，本機只保存分組代號與效能紀錄。關閉後停止查詢，使用未分組紀錄。',
  )
  const list = document.createElement('div')
  list.className = 'grid'
  const nodes = TRUSTED_CATALOG.map((host) => {
    const enabled = !DEFAULT_UNAVAILABLE_HOSTS.has(host)
    const toggle = settingToggle(
      host,
      (m) => m.settings.catalogOverrides[host] ?? enabled,
      (value) => commands.setCatalogEnabled(host, value),
      actions,
      initialModel,
      enabled ? '預設可用；勾選表示允許選路' : '預設不使用；勾選後才允許選路',
    )
    const restrictions = document.createElement('p')
    restrictions.className = 'detail restriction'
    toggle.row.append(restrictions)
    return { host, toggle, restrictions }
  })
  list.append(...nodes.map((n) => n.toggle.row))
  const status = document.createElement('section'),
    route = document.createElement('h3'),
    supply = document.createElement('p'),
    capacity = document.createElement('p'),
    measurement = document.createElement('p')
  status.className = 'panel activity'
  supply.className = 'supply'
  measurement.className = 'detail'
  status.append(route, supply, capacity, measurement)
  frame.body.append(
    status,
    createRow('CDN 選擇方式', mode, '嚴格固定時，節點過慢或斷線也不換站。指定節點受限時會等待。'),
    native.row,
    grouping.row,
    list,
  )
  const refresh: ControlViewBinding['refresh'] = (model) => {
    currentModel = model
    const display = routePresentation(model)
    route.textContent = display.route
    supply.textContent = display.supply
    capacity.textContent =
      display.safeMbps === null
        ? display.speedHint
        : '安全吞吐 ' +
          display.safeMbps.toFixed(2) +
          ' Mbps · ' +
          display.marginHint +
          (display.ratio === null ? '' : ' · 需求餘裕 ' + display.ratio.toFixed(2) + ' 倍')
    measurement.textContent = display.measurement
    if (!pending) mode.value = model.settings.fixedHost ?? ''
    native.refresh(model)
    grouping.refresh(model)
    for (const node of nodes) {
      node.toggle.refresh(model)
      const rows = model.restrictions.filter((row) => row.host === node.host)
      const restriction = rows.length
        ? '目前限制：' +
          rows
            .map(
              (row) =>
                restrictionLabel(row.type) +
                '（' +
                (row.kind === 'all' ? '影片＋音訊' : row.kind === 'video' ? '影片' : '音訊') +
                '）',
            )
            .join('、') +
          '；勾選不會解除禁止'
        : ''
      node.restrictions.textContent = [
        restriction,
        ...model.routes.circuits.filter((row) => row.host === node.host).map(circuitPresentation),
      ]
        .filter(Boolean)
        .join('；')
    }
  }
  return { refresh }
}
