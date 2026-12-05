import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { TRUSTED_CATALOG } from '../../../src-v2/domain/catalog.ts'
import { requestId } from '../../../src-v2/domain/model.ts'
import { type RequestContext } from '../../../src-v2/domain/transport-model.ts'
import { testScope } from '../../support/scope.ts'
import { fixture, media } from './routing-fixture.ts'

const firstRange = { start: 100, end: 4099, length: 4000 }
const secondRange = { start: 4100, end: 8099, length: 4000 }

function audioFixture(t: TestContext) {
  const f = fixture(testScope(t))
  const url = media('audio-range', 'audio.m4s')
  function register(
    resource: string,
    key: string,
    kind: 'audio' | 'video' = 'audio',
    backups: readonly string[] = [],
  ) {
    const { generation, epoch } = f.session.get()
    const rep = f.vault.register({
      generation,
      epoch,
      kind,
      key,
      codec: kind === 'audio' ? 'mp4a' : 'av1',
      height: kind === 'audio' ? 0 : 1080,
      bandwidth: 160_000,
      urls: [resource, ...backups],
      source: 'trusted-api',
      refreshTrustedSources: true,
    })
    assert.ok(rep)
    return rep
  }
  const rep = register(url, 'audio')
  let serial = 0
  function choose(
    resource = url,
    range = true,
    basis: 'xhr-terminal' | 'fetch-consumer' = 'xhr-terminal',
  ) {
    return f.routes.apply(resource, null, undefined, false, firstRange.length, basis, range)
  }
  function dispatch(resource = url, started = true) {
    const applied = choose(resource)
    const id = applied.context
    assert.ok(id && applied.url && applied.decision.host && applied.sourceHost)
    const request: RequestContext = {
      requestId: requestId(`audio-range-${++serial}`),
      generation: id.generation,
      epoch: id.epoch,
      representation: id.representation,
      authorityRevision: id.authorityRevision,
      routePolicyRevision: f.routes.policyRevision(),
      kind: id.kind,
      decisionId: applied.decision.id,
      attributionStatus: applied.attributionStatus!,
      attributionSource: applied.attributionSource!,
      ...(applied.audioRangeEligible && { audioRangeEligible: true }),
      routeType: applied.decision.routeType,
      originalHost: new URL(resource).host,
      targetHost: applied.decision.host,
      sourceHost: applied.sourceHost,
      playurlHostChanged: false,
      playurlOutput: null,
      hostChanged: false,
      startedAt: f.clock.now(),
      timingBasis: 'xhr-terminal',
      expectedBytes: firstRange.length,
    }
    const owned = f.routes.prepareRequest(request)
    if (started) f.routes.requestStarted(owned)
    return owned
  }
  return { f, rep, url, register, choose, dispatch }
}

test('audio Range reroutes two admitted nonreplaceable Native URLs without generating a Catalog URL', async (t) => {
  const c = audioFixture(t)
  const a = 'http://a.localhost/upgcxcode/audio.m4s?route=A'
  const b = 'http://b.localhost/upgcxcode/audio.m4s?route=B'
  await c.f.settings.update({
    considerNativeSources: true,
    catalogOverrides: Object.fromEntries(TRUSTED_CATALOG.map((host) => [host, false])),
  })
  const rep = c.register(a, 'native-only', 'audio', [b])
  c.f.routes.unlockNative(rep, 'b.localhost')
  const first = c.dispatch(a)
  assert.equal(first.targetHost, 'a.localhost')
  c.f.routes.noteXhrAudioRange(first, firstRange, 'oversized')
  const next = c.choose(a)
  assert.equal(next.url, b)
  assert.equal(next.audioRangeEligible, true)
  assert.notEqual(c.choose(a + '&another=resource').audioRangeEligible, true)
})

test('audio Range skips the marked host on the next eligible XHR in normal and Catalog-only routing', async (t) => {
  for (const considerNativeSources of [true, false]) {
    const c = audioFixture(t)
    await c.f.settings.update({ considerNativeSources })
    const owner = c.dispatch()
    c.f.routes.noteXhrAudioRange?.(owner, firstRange, 'oversized')
    assert.equal(c.choose(c.url, false).decision.host, owner.targetHost)
    assert.equal(c.choose(c.url, true, 'fetch-consumer').decision.host, owner.targetHost)
    assert.equal(c.f.routes.snapshot().affinity, null)
    const next = c.choose()
    assert.ok(next.url)
    assert.notEqual(new URL(next.url).host, owner.targetHost)
    assert.equal(next.audioRangeEligible, true)
    if (!considerNativeSources)
      assert.ok(TRUSTED_CATALOG.some((host) => host === next.decision.host))
  }
})

test('audio Range clears only on a newer exact-range completion including an already dispatched request', (t) => {
  for (const scenario of ['matching', 'different', 'older', 'new-complete-before-old-bad']) {
    const c = audioFixture(t)
    const earlier = c.dispatch(),
      later = c.dispatch()
    if (scenario === 'new-complete-before-old-bad') {
      c.f.routes.noteXhrAudioRange?.(later, firstRange, 'complete')
      c.f.routes.noteXhrAudioRange?.(earlier, firstRange, 'oversized')
    } else {
      c.f.routes.noteXhrAudioRange?.(
        scenario === 'older' ? later : earlier,
        firstRange,
        'oversized',
      )
      c.f.routes.noteXhrAudioRange?.(
        scenario === 'older' ? earlier : later,
        scenario === 'different' ? secondRange : firstRange,
        'complete',
      )
    }
    assert.equal(
      c.choose().decision.host === earlier.targetHost,
      ['matching', 'new-complete-before-old-bad'].includes(scenario),
      scenario,
    )
  }
})

test('audio Range expires at 15000 monotonic milliseconds and cannot escape fixed or single-source policy', async (t) => {
  for (const scenario of ['before', 'expiry', 'only', 'fixed']) {
    const c = audioFixture(t)
    const owner = c.dispatch()
    if (scenario === 'only')
      await c.f.settings.update({
        catalogOverrides: Object.fromEntries(
          TRUSTED_CATALOG.map((host) => [host, host === owner.targetHost]),
        ),
      })
    if (scenario === 'fixed') await c.f.settings.update({ fixedHost: owner.targetHost })
    c.f.routes.noteXhrAudioRange?.(owner, firstRange, 'oversized')
    c.f.clock.advance(scenario === 'expiry' ? 15_000 : 14_999)
    assert.equal(c.choose().decision.host === owner.targetHost, scenario !== 'before', scenario)
  }
})

test('audio Range rejects weak and promoted aliases and preserves unrelated media choices', (t) => {
  const c = audioFixture(t)
  const owner = c.dispatch()
  c.f.routes.noteXhrAudioRange?.(owner, firstRange, 'oversized')
  const weak = media('audio-range', 'audio.m4s', 'different')
  const first = c.choose(weak)
  assert.notEqual(first.audioRangeEligible, true)
  assert.ok(first.url)
  // Even an explicit alias for this other signature supplies no trusted resource proof.
  c.f.vault.registerAlias(c.rep, first.url)
  assert.notEqual(c.choose(first.url).audioRangeEligible, true)
  assert.equal(c.choose(first.url).decision.host, owner.targetHost)
  for (const kind of ['video', 'audio'] as const) {
    const other = media('audio-range', `${kind}-other.m4s`)
    c.register(other, kind + '-other', kind)
    assert.equal(c.choose(other).decision.host, owner.targetHost)
  }
  assert.notEqual(c.choose().decision.host, owner.targetHost)
})

test('audio Range rejects copied, only prepared and retired audio owners', (t) => {
  for (const scenario of ['copy', 'prepared', 'policy', 'authority', 'representation', 'epoch']) {
    const c = audioFixture(t)
    const owner = c.dispatch(c.url, scenario !== 'prepared')
    let current = c.url
    if (scenario === 'policy') c.f.routes.invalidateForUserSetting()
    if (scenario === 'authority') {
      current = media('audio-range', 'new-authority.m4s')
      assert.equal(c.register(current, 'audio'), c.rep)
    }
    if (scenario === 'representation') {
      const other = media('audio-range', 'other-language.m4s')
      c.register(other, 'other-language')
      c.dispatch(other)
      c.dispatch(c.url)
    }
    if (scenario === 'epoch') c.f.routes.resetEpoch()
    c.f.routes.noteXhrAudioRange(
      scenario === 'copy' ? { ...owner } : owner,
      firstRange,
      'oversized',
    )
    assert.equal(c.choose(current).decision.host, owner.targetHost, scenario)
  }
})

test('audio Range keeps other bad ranges when the same host supplies one valid partial response', (t) => {
  const c = audioFixture(t)
  const first = c.dispatch(),
    second = c.dispatch(),
    recovered = c.dispatch()
  c.f.routes.noteXhrAudioRange(first, firstRange, 'oversized')
  c.f.routes.noteXhrAudioRange(second, secondRange, 'oversized')
  c.f.routes.noteXhrAudioRange(recovered, secondRange, 'complete')
  assert.notEqual(c.choose().decision.host, first.targetHost)
})

test('audio Range permits a newer in-flight completion to clear its host after a backup is selected', (t) => {
  const c = audioFixture(t)
  const bad = c.dispatch(),
    good = c.dispatch()
  const original = c.choose()
  c.f.routes.noteXhrAudioRange(bad, firstRange, 'oversized')
  const backup = c.choose()
  assert.ok(backup.url && original.url && backup.decision.host !== original.decision.host)
  c.f.vault.registerOutput(
    c.rep,
    c.url,
    backup.url,
    [original.url],
    backup.decision.id,
    'trusted-api',
    true,
  )
  c.f.routes.noteXhrAudioRange(good, firstRange, 'complete')
  assert.equal(c.choose(original.url).decision.host, bad.targetHost)
})

test('audio Range caps cross-request results at 32 and ignores the invalidated monotonic clock', (t) => {
  for (const scenario of ['32', '33', 'clock-backwards', 'clock-missing']) {
    const c = audioFixture(t)
    let tick = 1000
    c.f.clock.monotonicNow = () => tick
    const bad = c.dispatch()
    const parallel = Array.from({ length: 32 }, () => c.dispatch())
    c.f.routes.noteXhrAudioRange(bad, firstRange, 'oversized')
    const count = scenario === '33' ? 32 : 31
    for (let i = 0; i < count; i++) {
      const start = firstRange.end + 1 + i * firstRange.length
      const end = start + firstRange.length - 1
      c.f.routes.noteXhrAudioRange(
        parallel[i]!,
        { start, end, length: firstRange.length },
        'complete',
      )
    }
    if (scenario === 'clock-backwards') tick--
    if (scenario === 'clock-missing') tick = NaN
    assert.equal(c.choose().decision.host === bad.targetHost, scenario !== '32', scenario)
  }
})
