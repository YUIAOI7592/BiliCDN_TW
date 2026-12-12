import { closedByteRange, type ClosedByteRange } from './route-completion.ts'
import { type MediaRangeIssue } from './transport-model.ts'

function byteCount(value: string | null): number | null {
  if (typeof value !== 'string' || !/^\d+$/.test(value.trim())) return null
  const count = Number(value)
  return Number.isSafeInteger(count) ? count : null
}

export function classifyMediaRange(
  requested: ClosedByteRange,
  status: 200 | 206,
  contentLength: string | null,
  contentRange: string | null,
  delivered: number,
): MediaRangeIssue | 'ordinary' | 'complete' {
  const length = byteCount(contentLength)
  const completeBody = delivered > 0 && delivered === length
  if (status === 200) {
    if (length !== null && length > requested.length) return 'oversized'
    return requested.start === 0 && completeBody ? 'ordinary' : 'unverified-200'
  }

  const match = /^bytes (\d+-\d+)\/(\d+|\*)$/i.exec(contentRange?.trim() ?? '')
  if (!match) return 'ordinary'
  const actual = closedByteRange(`bytes=${match[1]}`)
  const total = byteCount(match[2]!)
  if (!actual || (match[2] !== '*' && (total === null || actual.end >= total))) return 'ordinary'
  if (actual.start < requested.start || actual.end > requested.end) return 'outside-range'

  const expectedEnd = total === null ? requested.end : Math.min(requested.end, total - 1)
  return completeBody &&
    actual.start === requested.start &&
    actual.end === expectedEnd &&
    length === actual.length
    ? 'complete'
    : 'ordinary'
}
