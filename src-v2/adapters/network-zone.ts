import type { NetworkZonePort } from '../application/measurement/measurement-contracts.ts'

const ZONE_URL = 'https://api.bilibili.com/x/web-interface/zone'
const MAX_ZONE_BYTES = 16384
const label = (s: unknown): string =>
  typeof s === 'string' && s.length <= 96 && !/[\u0000-\u001f\u007f]/.test(s)
    ? s.trim().toLowerCase()
    : ''

// Only an opaque comparison key crosses the adapter boundary. Ignore IP and unknown fields.
async function zoneKey(body: string): Promise<string | null> {
  const value = JSON.parse(body)
  if (value?.code !== 0) return null
  const data = value.data
  const country = label(data?.country_code) || label(data?.country)
  const province = label(data?.province)
  const isp = label(data?.isp)
  if (!country || !isp || (data.province != null && data.province !== '' && !province)) return null
  const bytes = new TextEncoder().encode(JSON.stringify([country, province, isp]))
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, '0')).join('')
}

export class ZoneReader implements NetworkZonePort {
  constructor(private readonly dispatch: typeof fetch) {}

  async lookup(signal: AbortSignal): Promise<string | null> {
    try {
      if (signal.aborted) return null
      const request = new Request(ZONE_URL, {
        credentials: 'omit',
        redirect: 'error',
        referrerPolicy: 'no-referrer',
        cache: 'no-store',
        signal,
      })
      if (signal.aborted) return null
      const response = await this.dispatch(request)
      const reader = response.body?.getReader()
      if (!reader) return null
      let complete = false
      try {
        if (
          signal.aborted ||
          response.redirected ||
          response.url !== ZONE_URL ||
          response.status !== 200
        )
          return null
        const decoder = new TextDecoder('utf-8', { fatal: true })
        let text = '',
          bytes = 0
        while (!signal.aborted) {
          const chunk = await reader.read()
          if (chunk.done) {
            complete = true
            return signal.aborted ? null : await zoneKey(text + decoder.decode())
          }
          bytes += chunk.value.byteLength
          if (!chunk.value.byteLength || bytes > MAX_ZONE_BYTES) return null
          text += decoder.decode(chunk.value, { stream: true })
        }
        return null
      } finally {
        if (!complete) void reader.cancel().catch(() => undefined)
        reader.releaseLock()
      }
    } catch {
      return null
    }
  }
}
