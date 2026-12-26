import { test } from 'node:test'
for (const [scenario, file, source] of [
  [
    'retry permit import',
    'application/routing/early-retry-controller.ts',
    "import { RetryPermitState } from './retry-permit-state.ts'",
  ],
  [
    'route coordinator type import',
    'application/routing/retry-permit-state.ts',
    "import type { RouteCoordinator } from './route-coordinator.ts'",
  ],
  [
    'clock parameter read',
    'application/routing/retry-permit-state.ts',
    'export const run = (clock: {now(): number}) => clock.now()',
  ],
  [
    'request ownership import',
    'application/routing/early-retry-controller.ts',
    "import { RequestOwnership } from './request-ownership.ts'",
  ],
  [
    'session store type import',
    'application/routing/request-ownership.ts',
    "import type { SessionStore } from '../../state/session-store.ts'",
  ],
  [
    'session parameter read',
    'application/routing/request-ownership.ts',
    'export const run = (session: {get(): void}) => session.get()',
  ],
] as const)
  test(`V2216 request bookkeeping rejects capability leak: ${scenario} in ${file}`, () => {
    const modules = architectureFixture({ [file]: source })
    assert.throws(() => validateGraph([modules.get(file)!]), /private bookkeeping/)
  })
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import { tmpdir } from 'node:os'
import { withProjectAst } from '../lib/typescript-ast.mts'
import { inspectModule, validateGraph } from '../checks/architecture-rules.mts'

for (const [file, source] of [
  ['ui/leak.ts', "import { x } from '../application/routing/retry-evidence.ts'"],
  ['ui/probe-leak.ts', "import { x } from '../application/measurement/startup-evaluation.ts'"],
  ['application/measurement/leak.ts', "import { x } from '../routing/candidate-planning.ts'"],
  ['adapters/playurl/leak.ts', "import { x } from '../player/player-controls.ts'"],
  ['entry.ts', "import { x } from './adapters/transport/xhr-request.ts'"],
] as const)
  test(`V2215 feature-private implementation rejects external import: ${file}`, () => {
    const modules = architectureFixture({ [file]: source })
    assert.throws(() => validateGraph([modules.get(file)!]), /feature-private/)
  })

const baseFixtures: Readonly<Record<string, string>> = {
  'domain/pure.ts': 'export const same = (value: number) => value * 2',
  'state/store.ts': 'export interface Store {}',
  'domain/type-import.ts': "import type { Store } from '../state/store.ts'",
  'domain/re-export.ts': "export type { Store } from '../state/store.ts'",
  'domain/import-type.ts': "type X = import('../state/store.ts').Store",
  'domain/dynamic.ts': "export const load = () => import('./pure.ts')",
  'domain/variable-import.ts': 'export const load = (name: string) => import(name)',
  'domain/location.ts': 'export const current = () => location.href',
  'domain/qualified.ts': 'export const current = () => globalThis.location.href',
  'domain/clock.ts': 'export const current = () => Date.now()',
  'domain/date.ts': 'export const current = () => new Date()',
  'domain/gm.ts': 'export const current = () => GM_getValue("key")',
  'application/location.ts': 'export const key = () => location.pathname',
  'application/timer.ts': 'export const run = () => setTimeout(() => {}, 10)',
  'application/reload.ts': 'export const run = (player: any) => player.reload()',
  'adapters/affinity.ts': 'export const run = (session: any) => session.setAffinity(null)',
  'ui/storage.ts': 'export const run = () => GM_setValue("bilicdn.v2.meta", {})',
  'ui/reset.ts': 'export const run = (measurement: any) => measurement.reset()',
  'domain/cycle-a.ts': "export { b } from './cycle-b.ts'; export const a = 1",
  'domain/cycle-b.ts': "export { a } from './cycle-a.ts'; export const b = 2",
}

function architectureFixture(fixtures: Readonly<Record<string, string>>) {
  // Keep historical case labels while checking the current exact owner locations.
  const currentPath = (name: string): string =>
    ({
      'application/route-coordinator.ts': 'application/routing/route-coordinator.ts',
      'application/recovery-controller.ts': 'application/playback/recovery-controller.ts',
      'application/measurement-controller.ts': 'application/measurement/measurement-controller.ts',
    })[name] ?? name
  const scratch = mkdtempSync(join(tmpdir(), 'bilicdn-architecture-'))
  try {
    for (const [name, source] of Object.entries(fixtures)) {
      const path = join(scratch, currentPath(name))
      mkdirSync(dirname(path), { recursive: true })
      writeFileSync(path, source)
    }
    const config = join(scratch, 'tsconfig.json')
    writeFileSync(
      config,
      JSON.stringify({
        compilerOptions: { noLib: true, noEmit: true, allowImportingTsExtensions: true },
        include: ['**/*.ts'],
      }),
    )
    return withProjectAst(
      config,
      (program) =>
        new Map(
          Object.keys(fixtures).map((name) => {
            const source = program.getSourceFile(join(scratch, currentPath(name)))
            if (!source) throw Error(`Missing fixture: ${name}`)
            return [name, inspectModule(source, scratch)]
          }),
        ),
    )
  } finally {
    const target = resolve(scratch),
      parent = resolve(tmpdir())
    if (
      !target.startsWith(`${parent}${sep}`) ||
      !target.split(sep).at(-1)?.startsWith('bilicdn-architecture-')
    )
      throw Error('Unsafe scratch cleanup')
    rmSync(target, { recursive: true })
  }
}
const rejected: readonly [string, RegExp][] = [
  ['domain/type-import.ts', /domain -> state/],
  ['domain/re-export.ts', /domain -> state/],
  ['domain/import-type.ts', /domain -> state/],
  ['domain/dynamic.ts', /dynamic runtime loading/],
  ['domain/variable-import.ts', /non-literal dynamic import/],
  ['domain/location.ts', /forbidden global location/],
  ['domain/qualified.ts', /forbidden global globalThis/],
  ['domain/clock.ts', /reads Date.now/],
  ['domain/date.ts', /reads current Date/],
  ['domain/gm.ts', /forbidden global GM_getValue/],
  ['application/location.ts', /forbidden global location/],
  ['application/timer.ts', /forbidden global setTimeout/],
  ['application/reload.ts', /only RecoveryController/],
  ['adapters/affinity.ts', /only RouteCoordinator/],
  ['ui/storage.ts', /forbidden global GM_setValue/],
  ['ui/reset.ts', /UI mutations must use the command port/],
]
test('pure domain module is allowed', { timeout: 5000 }, () => {
  const modules = architectureFixture({ 'domain/pure.ts': baseFixtures['domain/pure.ts']! })
  assert.doesNotThrow(() => validateGraph([modules.get('domain/pure.ts')!]))
})
for (const [name, reason] of rejected)
  test(`reject forbidden architecture: ${name}`, { timeout: 5000 }, () => {
    const modules = architectureFixture({ [name]: baseFixtures[name]! })
    assert.throws(
      () => validateGraph([modules.get(name)!]),
      reason,
      `Architecture rule failed to reject ${name}`,
    )
  })
test('reject re-export cycle', { timeout: 5000 }, () => {
  const modules = architectureFixture({
    'domain/cycle-a.ts': baseFixtures['domain/cycle-a.ts']!,
    'domain/cycle-b.ts': baseFixtures['domain/cycle-b.ts']!,
  })
  assert.throws(
    () => validateGraph([modules.get('domain/cycle-a.ts')!, modules.get('domain/cycle-b.ts')!]),
    /Import cycle/,
  )
})

for (const file of [
  'application/playback/player-monitor.ts',
  'application/playback/internal/recovery-controller.ts',
] as const)
  test(`V247 prepareReload rejects a non-owner: ${file}`, () => {
    const modules = architectureFixture({
      [file]: 'export const run = (player: {prepareReload(): void}) => player.prepareReload()',
    })
    assert.throws(() => validateGraph([modules.get(file)!]), /only RecoveryController/)
  })

test('V247 prepareReload permits the recovery owner and adapter forwarding', () => {
  const modules = architectureFixture({
    'application/playback/recovery-controller.ts':
      'export class Recovery { constructor(private player: {prepareReload(): void}) {} run() { this.player.prepareReload() } }',
    'adapters/player/player.ts':
      'export const forward = (controls: {prepareReload(): void}) => controls.prepareReload()',
  })
  assert.doesNotThrow(() => validateGraph([...modules.values()]))
})

for (const [file, source] of [
  [
    'application/routing/route-coordinator.ts',
    'export const run = (session: {setAffinity(value: null): void}) => session.setAffinity(null)',
  ],
  [
    'adapters/route-coordinator.ts',
    'export const run = (session: {setAffinity(value: null): void}) => session.setAffinity(null)',
  ],
  [
    'application/recovery/recovery-controller.ts',
    'export const run = (player: {reload(): void}) => player.reload()',
  ],
  [
    'application/measurement/measurement-controller.ts',
    'export const run = (probe: {read(): void}) => probe.read()',
  ],
  [
    'application/other-probe.ts',
    'export class Reader { constructor(private probe: {read(): void}) {} run() { return this.probe.read() } }',
  ],
] as const)
  test(`sole effect owner rejects a spoofed module path: ${file}`, { timeout: 5000 }, () => {
    const inspected =
      file === 'application/routing/route-coordinator.ts'
        ? 'application/routing/internal/route-coordinator.ts'
        : file === 'application/measurement/measurement-controller.ts'
          ? 'application/measurement/internal/measurement-controller.ts'
          : file
    const modules = architectureFixture({ [inspected]: source })
    assert.throws(
      () => validateGraph([modules.get(inspected)!]),
      /only (RouteCoordinator|RecoveryController|MeasurementController)/,
    )
  })

for (const [file, source] of [
  [
    'application/route-coordinator.ts',
    'export const run = (session: {setAffinity(value: null): void}) => session.setAffinity(null)',
  ],
  [
    'application/recovery-controller.ts',
    'export const run = (player: {reload(): void}) => player.reload()',
  ],
  [
    'application/measurement-controller.ts',
    'export const run = (probe: {read(): void}) => probe.read()',
  ],
  ['application/body-reader.ts', 'export const run = (reader: {read(): void}) => reader.read()'],
] as const)
  test(
    `sole effect owner permits the exact path or ordinary reader: ${file}`,
    { timeout: 5000 },
    () => {
      const modules = architectureFixture({ [file]: source })
      assert.doesNotThrow(() => validateGraph([modules.get(file)!]))
    },
  )

for (const [file, source] of [
  ['state/settings-ports.ts', "import type { Store } from './store.ts'"],
  ['state/settings-contracts.ts', "import type { Store } from './store.ts'"],
  ['application/route-contracts.ts', "import type { Controller } from './route-coordinator.ts'"],
  ['application/recovery-contracts.ts', "import type { Observer } from './observer.ts'"],
  [
    'ui/control-contracts.ts',
    "import { ControlCommands } from '../application/control-commands.ts'",
  ],
  ['state/settings-model.ts', "export type { Store } from './store.ts'"],
  [
    'application/route-model.ts',
    "type Controller = import('./route-coordinator.ts').RouteCoordinator",
  ],
  ['application/ports.ts', "import type { Controller } from './runtime-controller.ts'"],
  ['application/measurement-contracts.ts', "import type { Observer } from './observer.ts'"],
  ['application/early-retry-contracts.ts', "export type { Observer } from './observer.ts'"],
  ['platform/storage-port.ts', "import type { TampermonkeyStorage } from './storage.ts'"],
  ['platform/runtime-id-port.ts', "import type { createRuntimeIds } from './runtime-ids.ts'"],
  [
    'ui/control-center-ports.ts',
    "import { ControlCommands } from '../application/control-commands.ts'",
  ],
] as const)
  test(
    `contract module rejects implementation dependency including types: ${file}`,
    { timeout: 5000 },
    () => {
      const modules = architectureFixture({ [file]: source })
      assert.throws(
        () => validateGraph([modules.get(file)!]),
        /contract modules must not import implementation/,
      )
    },
  )

test(
  'contract modules can compose model, capability and pure domain types',
  { timeout: 5000 },
  () => {
    const modules = architectureFixture({
      'domain/model.ts': 'export interface Value { readonly count: number }',
      'state/record-model.ts':
        "import type { Value } from '../domain/model.ts'; export interface Record { readonly value: Value }",
      'state/record-ports.ts':
        "import type { Record } from './record-model.ts'; export interface Reader { get(): Record }",
      'application/reader-ports.ts':
        "import type { Reader } from '../state/record-ports.ts'; export interface Consumer { reader: Reader }",
    })
    assert.doesNotThrow(() =>
      validateGraph(
        [
          'domain/model.ts',
          'state/record-model.ts',
          'state/record-ports.ts',
          'application/reader-ports.ts',
        ].map((file) => modules.get(file)!),
      ),
    )
  },
)
