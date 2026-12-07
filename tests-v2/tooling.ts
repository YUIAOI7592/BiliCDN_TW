import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, readFileSync, mkdirSync, rmSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'
import { BrowserScheduler } from '../src-v2/adapters/scheduler.ts'
import { supervise } from '../scripts/testing/test-process.mts'
import { inspectImportPurity } from '../scripts/testing/import-purity.mts'
import { formattedSource } from '../scripts/checks/format.mts'
import { testScope } from './support/scope.ts'
import { FakeClock } from './support/clock.ts'
import { deferred } from './support/deferred.ts'
import './cases/tooling/documentation.ts'
import './cases/tooling/archive.ts'
import './cases/tooling/project-config.ts'
import './cases/tooling/upstream-comparison.ts'
import './cases/tooling/v227-evaluation.ts'
import { renderMetadata } from '../scripts/build.mts'
import './cases/tooling/definition-imports.ts'
import './cases/tooling/archive-compressed.ts'
import './cases/tooling/v2218-delivery.ts'

test('UP142 built metadata covers the four supported locale prefixes on playback pages', () => {
  const header = renderMetadata(readFileSync('src-v2/metadata.txt', 'utf8'), '2.2.23')
  const localizedMatches = header.split(/\r?\n/).flatMap((line) => {
    const match = /^\/\/ @match\s+https:\/\/www\.bilibili\.com\/(.+)$/.exec(line)?.[1]
    return match?.split('/').length === 3 &&
      !match.startsWith('bangumi/') &&
      !match.startsWith('medialist/')
      ? [match]
      : []
  })
  assert.deepEqual(
    localizedMatches.sort(),
    ['zh-Hant', 'zh-Hans', 'en', 'ja']
      .flatMap((locale) =>
        ['video', 'list', 'watchlater'].map((category) => `${locale}/${category}/*`),
      )
      .sort(),
  )
})

test('V2214 metadata injects exactly one explicit release version placeholder', () => {
  assert.equal(
    renderMetadata('// @version      __VERSION__\n', '2.2.14'),
    '// @version      2.2.14\n',
  )
  for (const template of [
    '',
    '// @version 2.2.1\n',
    '// @version __VERSION__\n// @version __VERSION__\n',
    '// @version __VERSION__\n// @version 2.2.1\n',
    '// @version __VERSION__\n// __VERSION__\n',
  ])
    assert.throws(() => renderMetadata(template, '2.2.14'), /version placeholder/)
})

test('formatting reaches a stable source before the next check', { timeout: 5000 }, async () => {
  const source =
    'const values=Object.freeze(rows.slice(0,3).map(row=>Object.freeze({host:row.host,type:row.type,valid:row.valid,safeMbps:row.safeMbps,status:row.status,reason:row.reason})))'
  const formatted = await formattedSource('fixture.ts', source)
  assert.notEqual(formatted, source)
  assert.equal(await formattedSource('fixture.ts', formatted), formatted)
})

test(
  'format check is read-only and write mode excludes release archive evidence and generated JS',
  { timeout: 5000 },
  async (t) => {
    const scope = testScope(t),
      dir = mkdtempSync(join(tmpdir(), 'bilicdn-format-'))
    const parent = resolve(tmpdir()),
      target = resolve(dir)
    assert.ok(
      target.startsWith(parent + sep) && target.split(sep).at(-1)?.startsWith('bilicdn-format-'),
    )
    scope.defer(() => rmSync(target, { recursive: true }))
    const protectedFiles = [
      'Release/v9/sample.ts',
      'archive/sample.mts',
      'baseline/sample.ts',
      '.work/sample.ts',
      'scripts/generated.mjs',
    ]
    for (const file of [...protectedFiles, 'src-v2/fixture.ts']) {
      const absolute = join(dir, file)
      mkdirSync(resolve(absolute, '..'), { recursive: true })
      writeFileSync(absolute, 'export const amount:number=1\n')
    }
    writeFileSync(join(dir, '.prettierrc.json'), readFileSync('.prettierrc.json', 'utf8'))
    const entry = pathToFileURL(resolve('scripts/checks/format.mts')).href
    const run = (check: boolean) =>
      supervise(
        process.execPath,
        [
          '--input-type=module',
          '-e',
          `import {formatProject} from ${JSON.stringify(entry)};try{await formatProject(${check});}catch(error){console.error(error.message);process.exitCode=1;}`,
        ],
        { cwd: dir },
      )
    const checked = await run(true)
    assert.equal(checked.code, 1)
    assert.match(checked.stderr, /src-v2\/fixture\.ts/)
    assert.equal(
      readFileSync(join(dir, 'src-v2/fixture.ts'), 'utf8'),
      'export const amount:number=1\n',
    )
    assert.equal((await run(false)).code, 0)
    assert.equal(
      readFileSync(join(dir, 'src-v2/fixture.ts'), 'utf8'),
      'export const amount: number = 1\n',
    )
    assert.equal((await run(true)).code, 0)
    for (const file of protectedFiles)
      assert.equal(readFileSync(join(dir, file), 'utf8'), 'export const amount:number=1\n')
  },
)

test(
  'scope unwinds asynchronously in reverse order and disposal is idempotent',
  { timeout: 5000 },
  async () => {
    const hooks: (() => void | Promise<void>)[] = [],
      scope = testScope({
        after(fn) {
          hooks.push(fn)
        },
      }),
      order: string[] = []
    scope.defer(() => {
      order.push('first')
    })
    scope.own({
      async dispose() {
        await Promise.resolve()
        order.push('second')
      },
    })
    const first = scope.dispose()
    assert.equal(scope.dispose(), first)
    await first
    assert.deepEqual(order, ['second', 'first'])
    await hooks[0]!()
    assert.throws(() => scope.defer(() => {}), /disposed/)
  },
)

test(
  'scope aggregates cleanup errors and restores first global descriptor',
  { timeout: 5000 },
  async () => {
    const key = '__bilicdn_tooling_scope__',
      before = Object.getOwnPropertyDescriptor(globalThis, key)
    const scope = testScope({ after() {} }),
      order: string[] = []
    scope.defineGlobal(key, { value: 1, configurable: true, enumerable: false, writable: true })
    scope.defineGlobal(key, { get: () => 2, configurable: true })
    scope.defer(() => {
      order.push('one')
      throw Error('one')
    })
    scope.defer(async () => {
      order.push('two')
      throw Error('two')
    })
    await assert.rejects(scope.dispose(), (error: AggregateError) => error.errors.length === 2)
    assert.deepEqual(order, ['two', 'one'])
    assert.deepEqual(Object.getOwnPropertyDescriptor(globalThis, key), before)
    await assert.rejects(scope.dispose(), AggregateError)
  },
)

test('scope restores an existing accessor descriptor exactly', { timeout: 5000 }, async (t) => {
  const outer = testScope(t),
    key = '__bilicdn_tooling_descriptor__',
    get = () => 42
  outer.defineGlobal(key, { get, configurable: true, enumerable: true })
  const before = Object.getOwnPropertyDescriptor(globalThis, key),
    inner = testScope({ after() {} })
  inner.defineGlobal(key, { value: 7, writable: true, configurable: true, enumerable: false })
  inner.defineGlobal(key, { value: 9, configurable: true })
  await inner.dispose()
  assert.deepEqual(Object.getOwnPropertyDescriptor(globalThis, key), before)
})

test(
  'FakeClock timer FIFO, independent microtasks, cancellation and deadline boundary',
  { timeout: 5000 },
  (t) => {
    const clock = testScope(t).own(new FakeClock()),
      order: string[] = []
    const cancel = clock.timeout(() => order.push('cancelled'), 1)
    cancel()
    clock.timeout(() => {
      order.push('first')
      clock.microtask(() => order.push('nested microtask'))
    }, 3000)
    clock.timeout(() => order.push('second'), 3000)
    clock.microtask(() => order.push('microtask'))
    assert.equal(clock.pendingCount, 3)
    clock.advance(2999)
    assert.deepEqual(order, ['microtask'])
    clock.advance(1)
    assert.deepEqual(order, ['microtask', 'first', 'nested microtask', 'second'])
    assert.equal(clock.pendingCount, 0)
    clock.interval(() => order.push('interval'), 1)
    clock.dispose()
    assert.equal(clock.pendingCount, 0)
    assert.throws(() => clock.advance(1), /disposed/)
  },
)

test(
  'FakeClock rejects invalid input and bounds timer and microtask loops',
  { timeout: 5000 },
  (t) => {
    const scope = testScope(t),
      clock = scope.own(new FakeClock())
    for (const delay of [-1, NaN, Infinity])
      assert.throws(() => clock.timeout(() => {}, delay), RangeError)
    assert.throws(() => clock.interval(() => {}, 0), RangeError)
    assert.throws(() => clock.advance(-1), RangeError)
    let callbacks = 0
    const loop = () =>
      clock.timeout(() => {
        callbacks++
        loop()
      }, 0)
    loop()
    assert.throws(() => clock.advance(0), /10000/)
    assert.equal(callbacks, 10000)
    const micro = scope.own(new FakeClock()),
      repeat = () => micro.microtask(repeat)
    repeat()
    assert.throws(() => micro.advance(0), /10000/)
  },
)

test('deferred completion and rejection are explicit signals', { timeout: 5000 }, async () => {
  const done = deferred<number>()
  done.resolve(4)
  assert.equal(await done.promise, 4)
  const rejected = deferred<void>()
  rejected.reject(Error('cancelled'))
  await assert.rejects(rejected.promise, /cancelled/)
})

test(
  'BrowserScheduler owns real event-loop timers and completion signals',
  { timeout: 5000 },
  async (t) => {
    const scope = testScope(t),
      scheduler = new BrowserScheduler(),
      micro = deferred<void>(),
      timer = deferred<void>(),
      interval = deferred<void>()
    scheduler.microtask(() => micro.resolve())
    scope.defer(scheduler.timeout(() => timer.resolve(), 0))
    let ticks = 0
    const stop = scheduler.interval(() => {
      if (++ticks === 2) {
        stop()
        interval.resolve()
      }
    }, 1)
    scope.defer(stop)
    await Promise.all([micro.promise, timer.promise, interval.promise])
    assert.equal(ticks, 2)
  },
)

test(
  'raw import probe detects effects without loading the test framework',
  { timeout: 5000 },
  async (t) => {
    const scope = testScope(t),
      dir = mkdtempSync(join(tmpdir(), 'bilicdn-tooling-'))
    scope.defer(() => rmSync(dir, { recursive: true }))
    const pure = join(dir, 'pure.ts'),
      effect = join(dir, 'effect.ts')
    writeFileSync(pure, 'export const value=42')
    writeFileSync(effect, 'export const value=Date.now()')
    assert.equal((await inspectImportPurity([pure])).modules, 1)
    await assert.rejects(inspectImportPurity([effect]), /Import side effect: Date.now/)
  },
)
import './cases/tooling/v230-evaluation.ts'
import './cases/tooling/v2212-evaluation.ts'
import './cases/tooling/toolchain.ts'
import './cases/tooling/toolchain-launchers.ts'
import './cases/tooling/toolchain-config.ts'
import './cases/tooling/business-contracts.ts'
import './cases/tooling/test-runner.ts'
