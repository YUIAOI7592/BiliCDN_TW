import { classifyMediaRange } from '../../domain/media-range.ts'
import type { ClosedByteRange } from '../../domain/route-completion.ts'
import type { MediaRangeIssue, RequestContext } from '../../domain/transport-model.ts'
import type { TransportRoutes } from './transport-ports.ts'

/** One accepted response. Each adapter supplies only headers from its direct, current owner. */
export function mediaRangeResponse(
  routes: TransportRoutes,
  request: RequestContext | null,
  range: ClosedByteRange | null,
) {
  if (!range || (!request?.mediaRangeEligible && !request?.mpdRange?.temporary)) return null
  let reported = false
  let verdict: ReturnType<typeof classifyMediaRange> | null = null
  return {
    get reported() {
      return reported
    },
    read(status: 200 | 206, length: string | null, interval: string | null, delivered = 0) {
      if (reported) return
      verdict = classifyMediaRange(range, status, length, interval, delivered)
      if (verdict === 'oversized' || verdict === 'outside-range' || verdict === 'complete') {
        // Publish before calling out so a nested terminal event cannot renew the same avoidance.
        reported = true
        if (request.mediaRangeEligible) routes.noteMediaRange(request, range, verdict)
      }
    },
    issue(status: number): MediaRangeIssue | undefined {
      if (verdict === null && status === 200) return 'unverified-200'
      return verdict && verdict !== 'ordinary' && verdict !== 'complete' ? verdict : undefined
    },
  }
}
