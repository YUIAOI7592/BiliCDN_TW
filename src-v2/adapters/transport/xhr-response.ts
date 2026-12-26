import { type PlayurlPort } from '../../application/playurl/playurl-contracts.ts'
import {
  type PlayurlEndpointKind,
  type PlayurlRequestContext,
  type PlayurlTransformResult,
} from '../../domain/playurl-model.ts'
import { blockedPlayurl, blockedPlayurlText, rejectedPlayurl } from './transport-context.ts'
interface XhrResponseContext {
  readonly playurl: PlayurlPort
  notePlayurl(
    transport: 'xhr',
    status: number,
    result: PlayurlTransformResult,
    endpoint?: PlayurlEndpointKind,
  ): void
}

interface XhrResponseState {
  readonly responseKey: string
  readonly requestContext: PlayurlRequestContext
  readonly apiEndpoint?: PlayurlEndpointKind | null
  transformedText: string | null
  transformedJson: unknown
}

type TransformInputs = [
  context: XhrResponseContext,
  state: XhrResponseState,
  xhr: Pick<XMLHttpRequest, 'status'>,
  strict: boolean,
]

// The hook selects the owner. Read status only when reporting, even during synchronous reentry.
export function transformXhrResponse(...args: [...TransformInputs, raw: string]): string
export function transformXhrResponse(
  ...args: [...TransformInputs, raw: unknown, format: 'json']
): unknown
export function transformXhrResponse(
  context: XhrResponseContext,
  state: XhrResponseState,
  xhr: Pick<XMLHttpRequest, 'status'>,
  strict: boolean,
  raw: unknown,
  format?: 'json',
): unknown {
  if (state.requestContext.auxiliary && !strict) return raw
  const text = format !== 'json' && typeof raw === 'string'
  if (text ? state.transformedText === null : state.transformedJson === undefined) {
    try {
      const payload: unknown = text
        ? JSON.parse(raw)
        : state.requestContext.auxiliary
          ? structuredClone(raw)
          : raw
      const result = context.playurl.transform(
        payload,
        'trusted-api',
        state.responseKey,
        state.requestContext,
      )
      context.notePlayurl('xhr', xhr.status, result, state.apiEndpoint ?? 'playurl')
      const blocked = strict && !result.accepted
      if (text) state.transformedText = blocked ? blockedPlayurlText() : JSON.stringify(payload)
      else state.transformedJson = blocked ? blockedPlayurl() : payload
    } catch {
      context.notePlayurl(
        'xhr',
        xhr.status,
        rejectedPlayurl('malformed-payload'),
        state.apiEndpoint ?? 'playurl',
      )
      if (text) state.transformedText = strict ? blockedPlayurlText() : raw
      else state.transformedJson = strict ? blockedPlayurl() : raw
    }
  }
  return text ? state.transformedText : state.transformedJson
}
