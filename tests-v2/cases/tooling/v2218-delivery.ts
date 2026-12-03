import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, sep } from 'node:path'
import * as esbuild from 'esbuild'
import { build } from '../../../scripts/build.mts'
import { packageRelease } from '../../../scripts/package.mts'
import { readRelease, sha256 } from '../../../scripts/lib/lib.mts'
import { supervise } from '../../../scripts/testing/test-process.mts'
import { testScope } from '../../support/scope.ts'

function directory(t: TestContext): string {
  const root = mkdtempSync(join(tmpdir(), 'bilicdn-delivery-'))
  assert.ok(resolve(root).startsWith(resolve(tmpdir()) + sep))
  testScope(t).defer(() => rmSync(root, { recursive: true }))
  return root.replaceAll('\\', '/')
}

for (const occupied of ['artifact', 'unrelated', 'empty-directory'] as const)
  test(`V2218 packaging refuses occupied destination without changing it: ${occupied}`, async (t) => {
    const root = directory(t)
    const path = `${root}/${occupied === 'artifact' ? readRelease().artifactName : 'retained'}`
    if (occupied === 'empty-directory') mkdirSync(path)
    else writeFileSync(path, 'original bytes\r\n')
    const before = readdirSync(root)
    await assert.rejects(packageRelease({ directory: root }), /not empty/)
    assert.deepEqual(readdirSync(root), before)
    if (occupied !== 'empty-directory')
      assert.equal(readFileSync(path, 'utf8'), 'original bytes\r\n')
  })

for (const existing of [true, false])
  test(`V2218 packaging creates exactly five checked artifacts in an empty destination: ${existing}`, async (t) => {
    const root = directory(t),
      destination = existing ? root : `${root}/new`
    const result = await packageRelease({ directory: destination })
    const version = readRelease().version
    const artifacts = [
      readRelease().artifactName,
      `BUILD_MANIFEST_v${version}.json`,
      `CHANGELOG_v${version}.md`,
      `TEST_REPORT_v${version}.md`,
    ].sort()
    assert.deepEqual(
      readdirSync(destination).sort(),
      [...artifacts, `SHA256SUMS_v${version}.txt`].sort(),
    )
    assert.equal(readFileSync(result.script, 'utf8'), (await build({ write: false })).output)
    const manifest = JSON.parse(
      readFileSync(`${destination}/BUILD_MANIFEST_v${version}.json`, 'utf8'),
    )
    assert.equal(manifest.userscriptSha256, sha256(readFileSync(result.script)))
    const rows = readFileSync(`${destination}/SHA256SUMS_v${version}.txt`, 'utf8')
      .trim()
      .split('\n')
    assert.equal(rows.length, 4)
    const paths: string[] = []
    for (const row of rows) {
      const [, hash, path] = /^([a-f0-9]{64})  (.+)$/.exec(row)!
      assert.equal(sha256(readFileSync(path!)), hash)
      paths.push(path!)
    }
    assert.deepEqual(
      paths.sort(),
      artifacts.map((name) => `${destination}/${name}`),
    )
  })

test('V2227 artifact CLI uses the repository Release digest or an independent explicit digest', async (t) => {
  const root = directory(t)
  const repo = join(root, 'repo')
  const scripts = join(repo, 'scripts')
  const suite = join(scripts, 'testing', 'artifact')
  const downloads = join(root, 'downloads')
  const version = '1.2.3'
  const { artifactName } = readRelease()
  const official = join(repo, 'Release', 'v' + version)
  for (const path of [suite, downloads, official]) mkdirSync(path, { recursive: true })
  writeFileSync(join(repo, 'release.json'), JSON.stringify({ ...readRelease(), version }))
  await esbuild.build({
    entryPoints: ['scripts/test-artifact.mts'],
    outfile: join(scripts, 'test-artifact.mts'),
    bundle: true,
    platform: 'node',
    format: 'esm',
  })
  // The stub stops immediately before page creation. Its inputs contain metadata and comments only.
  const boundary = 'ARTIFACT_PASSED_IDENTITY_CHECK'
  writeFileSync(
    join(suite, 'suite.mts'),
    [
      "import { readArtifact } from '../../test-artifact.mts'",
      'readArtifact(process.env.BILICDN_ARTIFACT_PATH, process.env.BILICDN_ARTIFACT_SHA256)',
      'console.log(' + JSON.stringify(boundary) + ')',
    ].join('\n'),
  )
  const source = (v: string, comment: string) =>
    ['// ==UserScript==', '// @version ' + v, '// ==/UserScript==', '// ' + comment].join('\n')
  const manifest = (dir: string, v: string, digest: string) =>
    writeFileSync(
      join(dir, 'BUILD_MANIFEST_v' + v + '.json'),
      JSON.stringify({ version: v, userscriptSha256: digest }),
    )
  const script = join(downloads, artifactName)
  const canonical = source(version, 'repository bytes')
  const other = source(version, 'different bytes')
  writeFileSync(join(official, artifactName), canonical)
  manifest(official, version, sha256(canonical))
  writeFileSync(script, other)
  manifest(downloads, version, sha256(other))
  const invoke = (...args: string[]) =>
    supervise(process.execPath, ['scripts/test-artifact.mts', ...args], { cwd: repo })
  const denied = await invoke(script)
  assert.equal(
    denied.code,
    1,
    'a matching adjacent manifest cannot admit different downloaded bytes',
  )
  assert.match(denied.stdout + denied.stderr, /Artifact SHA-256 mismatch/)
  assert.ok(!denied.stdout.includes(boundary))
  writeFileSync(script, canonical)
  for (const path of [join(official, artifactName), script]) {
    const allowed = await invoke(path)
    assert.equal(allowed.code, 0)
    assert.ok(
      allowed.stdout.includes(boundary),
      'official and identical downloaded bytes must reach the suite',
    )
  }
  const unknown = source('9.9.9', 'no repository release exists')
  writeFileSync(script, unknown)
  manifest(downloads, '9.9.9', sha256(unknown))
  const absent = await invoke(script)
  assert.equal(absent.code, 1)
  assert.match(absent.stderr, /explicit --sha256/)
  assert.ok(!absent.stdout.includes(boundary))
  const pinned = await invoke(script, '--sha256', sha256(unknown))
  assert.equal(pinned.code, 0)
  assert.ok(pinned.stdout.includes(boundary))
})

test('V2218 verify CLI reports failed suite phases without dumping attached outcomes', async (t) => {
  const root = directory(t)
  mkdirSync(`${root}/scripts`)
  await esbuild.build({
    entryPoints: ['scripts/verify.mts'],
    outfile: `${root}/scripts/verify.mts`,
    bundle: true,
    platform: 'node',
    format: 'esm',
    plugins: [
      {
        name: 'controlled-verification-failure',
        setup(builder) {
          builder.onResolve({ filter: /^\.\// }, (args) => {
            if (args.importer === resolve('scripts/verify.mts'))
              return { path: args.path, namespace: 'fixture' }
            return undefined
          })
          builder.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({
            contents: `
        export const readRelease = () => ({version:'fixture'});
        export const assertRuntimeCapabilities = async () => {};
        export const checkProjectConfiguration = () => ({success:true,checkedDependencies:9});
        export const formatProject = async () => {};
        export const checkArchive = async () => ({success:true,entries:0,records:0});
        export const checkDocumentation = async () => ({success:true,legacyLinks:[],archivedReferences:[],privateEvidenceNotChecked:[],externalLinksNotFetched:0});
        export const typecheck = () => {};
        export const command = () => {};
        export const build = () => {};
        export const packageRelease = () => {};
        export const runArtifactTests = () => {};
        export const sha256 = () => '';
        export const errorMessage = error => error instanceof Error ? error.message : String(error);
        export async function runTests() {
          throw Object.assign(new AggregateError([new Error('adapters (report): controlled failure')], 'Test suites failed'), {outcome:{stdout:'PRIVATE_OUTCOME_MARKER'}});
        }
      `,
          }))
        },
      },
    ],
  })
  const result = await supervise(process.execPath, ['scripts/verify.mts'], { cwd: root })
  assert.equal(result.code, 1)
  assert.match(result.stderr, /Test suites failed/)
  assert.match(result.stderr, /adapters \(report\): controlled failure/)
  assert.doesNotMatch(result.stderr, /PRIVATE_OUTCOME_MARKER/)
})
