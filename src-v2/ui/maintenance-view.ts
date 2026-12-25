import { type ControlViewFrame, type ControlViewActions } from './control-contracts.ts'
import { type ControlCommandPort } from '../application/control-ports.ts'
import { createButton } from './elements.ts'

export function renderMaintenance(
  commands: ControlCommandPort,
  frame: ControlViewFrame,
  actions: ControlViewActions,
): null {
  const confirmation = document.createElement('div')
  confirmation.className = 'confirmation'
  const status = document.createElement('p')
  status.className = 'tool-status'
  status.setAttribute('role', 'status')
  const buttons: HTMLButtonElement[] = []
  let pending = false
  const setPending = (busy: boolean) => {
    pending = busy
    for (const button of buttons) button.setAttribute('aria-disabled', String(busy))
  }
  const resetDetail =
    '啟用腳本，恢復自動選路、允許原生來源並啟用全部內建 CDN。測速紀錄、黑名單與故障標記將保留。網路環境分組也會恢復啟用。'
  const tools = [
    {
      title: '清除測速紀錄、黑名單與故障標記',
      detail: '清除已學習的速度與節點限制資料，保留目前使用者設定。',
      label: '清除紀錄',
      prompt: '確定清除測速紀錄、黑名單與故障標記？此操作無法復原。',
      command: () => commands.clearLearning(),
      success: '已清除測速紀錄、黑名單與故障標記。',
    },
    {
      title: '還原預設設定',
      detail: resetDetail,
      label: '還原預設',
      prompt: '確定還原預設設定？將' + resetDetail,
      command: () => commands.resetSettings(),
      success: '已還原預設設定，測速紀錄已保留。',
    },
  ]
  for (const tool of tools) {
    const card = document.createElement('section')
    card.className = 'panel tool'
    const heading = document.createElement('h3')
    heading.textContent = tool.title
    const description = document.createElement('p')
    description.className = 'detail'
    description.textContent = tool.detail
    const button = createButton(tool.label, () => {
      if (!actions.ownsView() || pending) return
      status.textContent = ''
      const message = document.createElement('p')
      message.id = 'maintenance-prompt'
      message.textContent = tool.prompt
      const cancel = createButton('取消', () => {
        if (!actions.ownsView() || !cancel.isConnected) return
        confirmation.replaceChildren()
        button.focus()
      })
      const confirm = createButton(
        '確認執行',
        async () => {
          if (!actions.ownsView() || !confirm.isConnected || pending) return
          setPending(true)
          confirmation.replaceChildren()
          status.textContent = '執行中…'
          button.focus()
          if (!actions.ownsView()) return
          let result: string
          try {
            await tool.command()
            result = tool.success
          } catch {
            result = tool.label + '未能完成，請稍後再試。'
          }
          if (!actions.ownsView()) return
          setPending(false)
          status.textContent = result
          actions.refresh()
        },
        'danger',
      )
      cancel.setAttribute('aria-describedby', message.id)
      confirm.setAttribute('aria-describedby', message.id)
      confirmation.replaceChildren(message, cancel, confirm)
      cancel.focus()
    })
    buttons.push(button)
    card.append(heading, description, button)
    frame.body.append(card)
  }

  frame.body.append(confirmation, status)
  return null
}
