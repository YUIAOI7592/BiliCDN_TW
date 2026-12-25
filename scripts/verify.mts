import { existsSync, readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { build } from './build.mts'
import { runTests } from './test.mts'
import { runArtifactTests } from './test-artifact.mts'
import { typecheck } from './checks/typecheck.mts'
import { formatProject } from './checks/format.mts'
import { checkDocumentation } from './checks/docs-check.mts'
import { checkArchive } from './checks/archive-check.mts'
import { checkProjectConfiguration } from './checks/project-config.mts'
import { packageRelease } from './package.mts'
import { command, readRelease, sha256, errorMessage } from './lib/lib.mts'
import { assertRuntimeCapabilities } from './lib/toolchain.mts'

export async function verify() {
  const config = readRelease()
  await assertRuntimeCapabilities()
  const project = checkProjectConfiguration()
  if (!project.success) throw Error(project.findings.join('\n'))
  console.log(
    `Project configuration passed: ${project.checkedDependencies} pinned development tools.`,
  )
  await formatProject(true)
  const archived = await checkArchive()
  if (!archived.success)
    throw Error(
      archived.findings
        .map((item) => `${item.file}:${item.line} [${item.rule}] ${item.message}`)
        .join('\n'),
    )
  console.log(`Archive passed: ${archived.entries} entries, ${archived.records} reading copies.`)
  const documentation = await checkDocumentation()
  if (!documentation.success)
    throw Error(
      documentation.findings
        .map((item) => `${item.file}:${item.line} [${item.rule}] ${item.message}`)
        .join('\n'),
    )
  console.log(
    `Documentation passed; ${documentation.legacyLinks.length} immutable broken links retained, ${documentation.archivedReferences.length} historical URLs unavailable after archival, ${documentation.privateEvidenceNotChecked.length} private evidence references not checked, ${documentation.externalLinksNotFetched} external links not fetched.`,
  )
  typecheck()
  command(process.execPath, ['scripts/checks/architecture-check.mts'])
  await runTests()
  const first = await build({ write: false }),
    second = await build()
  if (
    first.output !== second.output ||
    JSON.stringify(first.manifest) !== JSON.stringify(second.manifest)
  )
    throw Error('Build is not reproducible')
  command(process.execPath, ['--check', 'dist/BiliCDN_TW.user.js'])
  const output = second.output
  for (const forbidden of [
    'unsafeWindow.BiliCDN',
    'EnableWorkerIntercept',
    'bilicdn:worker',
    'src/settings.txt',
    'workerStats_v1',
    'DiagnosticRecorder',
    'GM_setClipboard',
    'setOriginalComparison',
    'buffer-window-v6',
  ]) {
    if (output.includes(forbidden))
      throw Error(`Production bundle contains forbidden legacy marker: ${forbidden}`)
  }
  if (
    !['settings', 'routeEvidence', 'network'].every((key) => output.includes('bilicdn.v2.' + key))
  )
    throw Error('v2 storage namespace missing')
  if (/unsafeWindow\s*\.\s*Worker|MessageChannel\s*\(/.test(output))
    throw Error('Production bundle touches Worker interception primitives')
  // Verify the packaging contract without overwriting an already published release.
  const scratch = mkdtempSync('dist/verify-package-').replaceAll('\\', '/')
  try {
    const packaged = await packageRelease({ directory: scratch })
    if (!existsSync(packaged.script) || readFileSync(packaged.script, 'utf8') !== output)
      throw Error('Packaged userscript differs from deterministic build')
    const sumFile = `${packaged.dir}/SHA256SUMS_v${config.version}.txt`
    for (const row of readFileSync(sumFile, 'utf8').trim().split('\n')) {
      const match = /^([a-f0-9]{64})  (.+)$/.exec(row)
      if (!match || !match[2]?.startsWith(`${packaged.dir}/`) || match[2].includes('..'))
        throw Error(`Invalid checksum row: ${row}`)
      if (sha256(readFileSync(match[2])) !== match[1]) throw Error(`Checksum mismatch: ${match[2]}`)
    }
    runArtifactTests(packaged.script, second.manifest.userscriptSha256)
  } finally {
    const target = resolve(scratch),
      parent = resolve('dist')
    if (
      !target.startsWith(`${parent}${sep}`) ||
      !target.split(sep).at(-1)?.startsWith('verify-package-')
    )
      throw Error('Unsafe verification cleanup')
    rmSync(target, { recursive: true })
  }
  console.log(
    `Verified v${config.version}: typecheck, architecture, functional tests, deterministic build, syntax, v2-only bundle, checksums and packaged userscript functional tests.`,
  )
}

if (process.argv[1] && resolve(process.argv[1]) === resolve('scripts/verify.mts')) {
  try {
    await verify()
  } catch (error) {
    console.error(errorMessage(error))
    if (error instanceof AggregateError)
      for (const cause of error.errors) console.error(errorMessage(cause))
    process.exitCode = 1
  }
}
