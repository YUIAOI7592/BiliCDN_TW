import { type RouteCoordinatorPort } from '../../application/routing/route-contracts.ts'
import { type MeasurementPort } from '../../application/measurement/measurement-contracts.ts'
import { type SessionPort } from '../../state/session-contracts.ts'
import { type SettingsState } from '../../state/settings-contracts.ts'
export interface TransportRoutes extends Pick<
  RouteCoordinatorPort,
  | 'policyRevision'
  | 'isCatalogOnly'
  | 'recognizesMedia'
  | 'isBilibiliMedia'
  | 'apply'
  | 'inspectOriginal'
  | 'prepareRequest'
  | 'fixedDispatchCurrent'
  | 'requestStarted'
  | 'dispatchAccepted'
  | 'dispatchRejected'
  | 'noteXhrAudioRange'
  | 'observe'
> {}
export interface TransportSessionPort extends Pick<SessionPort, 'get' | 'isGeneration'> {}
export interface TransportSettings {
  get(): Pick<SettingsState, 'disabled' | 'blockHttpDns'> &
    Partial<Pick<SettingsState, 'earlyRetryEnabled' | 'fixedHost'>>
}
export interface StartupGate extends Pick<
  MeasurementPort,
  'willGateStartup' | 'prepareStartup' | 'noteUnpreflighted'
> {}
export interface HookInstallation {
  restore(): void
  isInstalled(): boolean
}
