import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { errorMessage, isRecord, readJson, readRelease, sha256 } from './lib/lib.mts'
import type { Artifact } from './testing/artifact/fixture.mts'

function metadataVersion(source: string): string {
  const header =
    source.startsWith('// ==UserScript==') &&
    source.match(/^\/\/ ==UserScript==\r?\n([\s\S]*?)^\/\/ ==\/UserScript==\r?$/m)
  const version = header && header[1]?.match(/^\/\/\s+@version\s+(\d+\.\d+\.\d+)\s*$/m)?.[1]
  if (!version) throw Error('Packaged userscript metadata has no valid version')
  return version
}

export function readArtifact(path: string, expected: string): Artifact {
  if (!/^[a-f0-9]{64}$/i.test(expected)) throw Error('Expected a 64-digit SHA-256')
  const bytes = readFileSync(path)
  const digest = sha256(bytes)
  if (digest !== expected.toLowerCase()) throw Error('Artifact SHA-256 mismatch: ' + digest)
  const source = bytes.toString('utf8')
  const version = metadataVersion(source)
  return Object.freeze({ path: resolve(path), version, source, sha256: digest })
}

export function runArtifactTests(path: string, expected: string, name = ''): void {
  const result = spawnSync(
    process.execPath,
    ['--test', '--test-reporter=spec', 'scripts/testing/artifact/suite.mts'],
    {
      stdio: 'inherit',
      timeout: 60_000,
      env: {
        ...process.env,
        BILICDN_ARTIFACT_PATH: resolve(path),
        BILICDN_ARTIFACT_SHA256: expected,
        BILICDN_ARTIFACT_CASE: name,
      },
    },
  )
  if (result.error) throw result.error
  if (result.status !== 0) throw Error('Packaged userscript functional checks failed')
}

if (process.argv[1] && resolve(process.argv[1]) === resolve('scripts/test-artifact.mts')) {
  try {
    const { values, positionals } = parseArgs({
      allowPositionals: true,
      options: {
        artifact: { type: 'string' },
        sha256: { type: 'string' },
        name: { type: 'string' },
      },
    })
    if (positionals.length > 1 || (positionals.length && values.artifact !== undefined))
      throw Error('Supply one userscript path')
    const supplied = values.artifact ?? positionals[0]
    const config = readRelease()
    const path = supplied ?? join('Release', 'v' + config.version, config.artifactName)
    let digest = values.sha256
    if (digest === undefined) {
      const version = metadataVersion(readFileSync(path, 'utf8'))
      const filename = 'BUILD_MANIFEST_v' + version + '.json'
      const manifestPath = fileURLToPath(
        new URL('../Release/v' + version + '/' + filename, import.meta.url),
      )
      if (!existsSync(manifestPath))
        throw Error('A matching repository Release manifest or an explicit --sha256 is required')
      const manifest = readJson(manifestPath)
      if (
        !isRecord(manifest) ||
        manifest.version !== version ||
        typeof manifest.userscriptSha256 !== 'string'
      )
        throw Error('Invalid Release build manifest')
      digest = manifest.userscriptSha256
    }
    runArtifactTests(path, digest, values.name)
  } catch (error) {
    console.error(errorMessage(error))
    process.exitCode = 1
  }
}
