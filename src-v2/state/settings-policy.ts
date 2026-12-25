import { DEFAULT_UNAVAILABLE_HOSTS, TRUSTED_CATALOG } from '../domain/catalog.ts'
import { type SettingsState } from './settings-contracts.ts'

function sameRouteSettings(a: SettingsState, b: SettingsState): boolean {
  if (a.fixedHost !== b.fixedHost) return false
  const sameHost = (host: string) => {
    const enabled = !DEFAULT_UNAVAILABLE_HOSTS.has(host)
    return (a.catalogOverrides[host] ?? enabled) === (b.catalogOverrides[host] ?? enabled)
  }
  if (a.fixedHost) return sameHost(a.fixedHost)
  return a.considerNativeSources === b.considerNativeSources && TRUSTED_CATALOG.every(sameHost)
}

export function settingsChange(a: SettingsState, b: SettingsState): 'route' | 'power' | 'none' {
  if (!sameRouteSettings(a, b)) return 'route'
  return a.disabled !== b.disabled ? 'power' : 'none'
}
