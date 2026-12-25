import { type SettingsState, type SettingsChange } from '../state/settings-contracts.ts'
import {
  type ControlCommandPort,
  type ControlNetworkPort,
  type ControlSettingsPort,
  type ControlRestrictionsPort,
  type ControlEvidencePort,
  type ControlMetaPort,
  type ControlRoutesPort,
} from './control-ports.ts'
export class ControlCommands implements ControlCommandPort {
  constructor(
    private readonly settings: ControlSettingsPort,
    private readonly restrictions: ControlRestrictionsPort,
    private readonly evidence: ControlEvidencePort,
    private readonly meta: ControlMetaPort,
    private readonly routes: ControlRoutesPort,
    private readonly network?: ControlNetworkPort,
  ) {}
  updateSettings(change: SettingsChange): Promise<SettingsState> {
    if (change.disabled && this.network) {
      const release = this.network.hold()
      return this.settings.update(change).finally(release)
    }
    return this.settings.update(change)
  }
  async setNetworkEnabled(enabled: boolean): Promise<void> {
    const release = !enabled ? this.network?.hold() : undefined
    try {
      if (!(await this.network?.setEnabled(enabled)))
        throw new Error('Unable to save network preference')
    } finally {
      release?.()
    }
  }
  setCatalogEnabled(host: string, enabled: boolean): Promise<SettingsState> {
    return this.settings.setCatalogEnabled(host, enabled)
  }
  async clearLearning(): Promise<void> {
    await this.evidence.clear()
    await this.restrictions.clear()
    await this.meta.clear()
  }
  async resetSettings(): Promise<void> {
    await this.settings.reset()
    this.routes.invalidateForUserSetting()
    if (this.network) await this.setNetworkEnabled(true)
  }
}
