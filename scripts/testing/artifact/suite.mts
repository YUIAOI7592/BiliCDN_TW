import test from 'node:test'
import { readArtifact } from '../../test-artifact.mts'
import { transportCases } from './transport-cases.mts'
import { measurementCases } from './measurement-cases.mts'
import { roleCases } from './roles.mts'
import { audioRangeCases } from './audio-range-cases.mts'
import { audioRangePolicyCases } from './audio-range-policy-cases.mts'
import { v240Cases } from './v240-cases.mts'

const artifact = readArtifact(
  process.env.BILICDN_ARTIFACT_PATH ?? '',
  process.env.BILICDN_ARTIFACT_SHA256 ?? '',
)
const match = new RegExp(process.env.BILICDN_ARTIFACT_CASE ?? '')
const selected = [
  ...transportCases,
  ...measurementCases,
  ...roleCases,
  ...audioRangeCases,
  ...audioRangePolicyCases,
  ...v240Cases,
].filter((row) => match.test(row.name))
if (!selected.length) throw Error('No artifact cases matched the requested name')
console.log('Artifact v' + artifact.version + ' SHA-256 ' + artifact.sha256 + ' ' + artifact.path)
for (const row of selected) test(row.name, { timeout: 5000 }, () => row.run(artifact))
