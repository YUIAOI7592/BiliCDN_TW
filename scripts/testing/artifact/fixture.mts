import assert from 'node:assert/strict'
import { ComparisonPage, PageEvent, PageNode } from '../../evaluation/upstream-compare/page.mts'

export { PageEvent, PageNode }
export interface Artifact {
  readonly path: string
  readonly version: string
  readonly sha256: string
  readonly source: string
}
export interface ArtifactCase {
  name: string
  run: (artifact: Artifact) => Promise<void>
}
export interface WireSend {
  method: string
  url: string
  range: string | null
  timeout: number
}
export interface ModelXhr extends PageNode {
  addEventListener(
    type: string,
    listener: (event: PageEvent) => void,
    options?: boolean | { capture?: boolean; once?: boolean; signal?: AbortSignal },
  ): void
  open(method: string, url: string, async?: boolean): void
  send(body?: unknown): void
  abort(): void
  setRequestHeader(key: string, value: string): void
  timeout: number
  readyState: number
  status: number
  response: unknown
  responseText: string
  responseURL: string
  responseType: string
  getResponseHeader(key: string): string | null
  receiveHeaders(
    status: number,
    headers?: Headers | Record<string, string>,
    finalUrl?: string,
  ): void
  finish(body: string): void
  expire(): void
  fail(): void
  complete(body?: string, status?: number): void
}
function xhrConstructor(page: ArtifactPage) {
  // Each model page owns an isolated XHR prototype and its transport event sequence.
  return class Xhr extends PageNode implements ModelXhr {
    #state = 0
    #timeout = 0
    #responseURL = ''
    #body = ''
    #url = ''
    #method = ''
    #headers = new Headers()
    #responseHeaders = new Headers()
    #sendSequence = 0
    #status = 0
    responseType = ''
    withCredentials = false
    constructor() {
      super('XHR', page.nodes)
    }
    override addEventListener(
      type: string,
      listener: (event: PageEvent) => void,
      options: boolean | { capture?: boolean; once?: boolean; signal?: AbortSignal } = false,
    ) {
      const signal = typeof options === 'object' ? options.signal : undefined
      const capture = typeof options === 'boolean' ? options : !!options.capture
      if (
        signal?.aborted ||
        this.bindings.get(type)?.some((row) => row.callback === listener && row.capture === capture)
      )
        return
      super.addEventListener(type, listener, options)
      const binding = this.bindings.get(type)!.at(-1)!
      signal?.addEventListener(
        'abort',
        () => {
          if (this.bindings.get(type)?.includes(binding))
            this.removeEventListener(type, listener, capture)
        },
        { once: true },
      )
    }
    get readyState() {
      return this.#state
    }
    get status() {
      return this.#status
    }
    get responseURL() {
      return this.#responseURL
    }
    get response() {
      return this.responseType === 'json' ? JSON.parse(this.#body || 'null') : this.#body
    }
    get responseText() {
      if (this.responseType && this.responseType !== 'text')
        throw new DOMException('responseText is available only for text', 'InvalidStateError')
      return this.#body
    }
    get timeout() {
      return this.#timeout
    }
    set timeout(value: number) {
      this.#timeout = Number(value)
    }
    getResponseHeader(key: string) {
      return this.#responseHeaders.get(key)
    }
    #event(type: string, loaded = 0) {
      const event = Object.assign(new PageEvent(type, { trusted: true }), { loaded })
      this.dispatchEvent(event)
    }
    open(method: string, url: string) {
      ++this.#sendSequence
      this.#method = String(method)
      this.#url = String(url)
      this.#headers = new Headers()
      this.#responseHeaders = new Headers()
      this.#body = ''
      this.#responseURL = ''
      this.#status = 0
      const changed = this.#state !== 1
      this.#state = 1
      if (changed) this.#event('readystatechange')
    }
    setRequestHeader(key: string, value: string) {
      this.#headers.append(key, value)
    }
    send() {
      assert.equal(this.#state, 1, 'native send did not receive OPENED')
      if (page.nextSendError) {
        const error = page.nextSendError
        page.nextSendError = null
        throw error
      }
      const sequence = ++this.#sendSequence
      page.wire.push({
        method: this.#method,
        url: this.#url,
        range: this.#headers.get('range'),
        timeout: this.#timeout,
      })
      if (page.manualXhr) return
      void page
        .fetch(this.#url, { method: this.#method, headers: this.#headers })
        .then(async (response) => {
          if (sequence !== this.#sendSequence) return
          this.receiveHeaders(response.status, response.headers, response.url || this.#url)
          if (sequence !== this.#sendSequence) return
          const body = await response.text()
          if (sequence === this.#sendSequence) this.finish(body)
        })
        .catch(() => {
          if (sequence === this.#sendSequence) this.fail()
        })
    }
    receiveHeaders(
      status: number,
      headers: Headers | Record<string, string> = {},
      finalUrl = this.#url,
    ) {
      assert.equal(this.#state, 1)
      this.#status = status
      this.#responseHeaders = new Headers(headers)
      this.#responseURL = finalUrl
      this.#state = 2
      this.#event('readystatechange')
    }
    finish(body: string) {
      assert.equal(this.#state, 2)
      const sequence = this.#sendSequence
      this.#body = body
      this.#event('progress', Buffer.byteLength(body))
      if (sequence !== this.#sendSequence) return
      this.#state = 4
      this.#event('readystatechange')
      if (sequence !== this.#sendSequence) return
      this.#event('load')
      this.#event('loadend')
    }
    complete(body = '', status = 206) {
      const sequence = this.#sendSequence
      this.receiveHeaders(status)
      if (sequence === this.#sendSequence) this.finish(body)
    }
    #end(type: string) {
      this.#status = 0
      this.#responseURL = ''
      this.#state = 4
      this.#event('readystatechange')
      this.#event(type)
      this.#event('loadend')
    }
    expire() {
      this.#end('timeout')
    }
    fail() {
      this.#end('error')
    }
    abort() {
      const sequence = ++this.#sendSequence
      this.#end('abort')
      if (sequence === this.#sendSequence) this.#state = 0
    }
  }
}
class ControlElement extends PageNode {
  replaceChildren(...children: PageNode[]) {
    for (const child of this.children) child.parentElement = null
    this.children.length = 0
    this.append(...children)
  }
  focus() {}
}
export const zoneUrl = 'https://api.bilibili.com/x/web-interface/zone'
export class ArtifactPage extends ComparisonPage {
  fetchHandler: ((request: Request) => Promise<Response>) | null = null
  readonly zoneRequests: Request[] = []
  zoneHandler: ((request: Request) => Promise<Response>) | null = null
  readonly wire: WireSend[] = []
  manualXhr = false
  nextSendError: Error | null = null
  #menu: (() => void) | null = null
  #shadow: ControlElement | null = null
  #gmListeners = new Map<
    number,
    {
      key: string
      notify: (key: string, previous: unknown, value: unknown, remote: boolean) => void
    }
  >()
  #nextListener = 0
  constructor() {
    super(1, ['upos-sz-mirrorcosov.bilivideo.com', 'upos-sz-mirroraliov.bilivideo.com'])
    this.window.XMLHttpRequest = xhrConstructor(this)
    this.window.EventTarget = PageNode
    this.window.Option = class extends PageNode {
      value: string
      constructor(text: string, value: string) {
        super('OPTION')
        this.textContent = text
        this.value = value
      }
    }
    this.window.GM_registerMenuCommand = (_name: string, action: () => void) => {
      this.#menu = action
    }
    this.window.GM_addValueChangeListener = (
      key: string,
      notify: (key: string, previous: unknown, value: unknown, remote: boolean) => void,
    ) => {
      const id = ++this.#nextListener
      this.#gmListeners.set(id, { key, notify })
      this.subscriptions.add(id)
      return id
    }
    this.window.GM_removeValueChangeListener = (id: number) => {
      this.#gmListeners.delete(id)
      this.subscriptions.delete(id)
    }
    this.document.createElement = (tag: string) => {
      const node = new ControlElement(tag.toUpperCase(), this.nodes)
      return Object.assign(node, {
        attachShadow: () => (this.#shadow = new ControlElement('SHADOW', this.nodes)),
      })
    }
  }
  start(artifact: Artifact) {
    this.load(artifact.source, artifact.version)
  }
  xhr(): ModelXhr {
    return new (this.window.XMLHttpRequest as new () => ModelXhr)()
  }
  remoteSettings(patch: Record<string, unknown>) {
    const key = 'bilicdn.v2.settings'
    const prior = this.memory.get(key) as Record<string, unknown> | undefined
    const next = { schema: 2, ...prior, ...patch, updatedAt: this.clock.now() }
    this.memory.set(key, next)
    for (const row of this.#gmListeners.values())
      if (row.key === key) row.notify(key, prior, next, true)
  }
  openCenter(): PageNode {
    assert.ok(this.#menu, 'userscript did not register its control-center menu')
    this.#menu()
    const shadow = this.#shadow
    assert.ok(shadow, 'control center did not mount')
    return shadow
  }
  openOverview(): string {
    const shadow = this.openCenter()
    const open = shadow
      .querySelectorAll('button')
      .find((node) => node.textContent === '查看詳細狀態')
    assert.ok(open, 'overview did not offer its detail control')
    open.dispatchEvent(new PageEvent('click', { trusted: true }))
    const summary = shadow.querySelector('.summary')
    assert.ok(summary?.textContent, 'overview has no visible details')
    return summary.textContent
  }
  details(): string {
    return this.openOverview()
  }
  override async fetch(input: string | URL | Request, init?: RequestInit): Promise<Response> {
    // ComparisonPage classifies every non-website request as a CDN probe.
    // Keep the exact, non-Range network lookup visible as a separate request.
    if (input instanceof Request && !init && input.url === zoneUrl && !input.headers.has('range')) {
      this.zoneRequests.push(input)
      this.record('dispatch', 'zone', 'other', 'api.bilibili.com', 'platform')
      return this.zoneHandler ? await this.zoneHandler(input) : new Response(null, { status: 503 })
    }
    if (this.fetchHandler) return await this.fetchHandler(new Request(input, init))
    return await super.fetch(input, init)
  }
}
