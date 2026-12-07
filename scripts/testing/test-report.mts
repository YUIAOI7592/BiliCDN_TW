import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { isRecord } from '../lib/lib.mts'

export const TEST_REPORT_VERSION = 1
export const testCaseStatuses = Object.freeze([
  'passed',
  'failed',
  'cancelled',
  'skipped',
  'todo',
] as const)

export type CaseStatus = (typeof testCaseStatuses)[number]
export interface ReportLocation {
  file: string | null
  line: number | null
  column: number | null
}
export interface CaseRecord extends ReportLocation {
  name: string
  status: CaseStatus
  kind: 'test' | 'suite'
  durationMs: number
}
export interface FailureRecord extends ReportLocation {
  name: string
  message: string
  stack: string
}
export interface TestCounts {
  tests: number
  passed: number
  failed: number
  cancelled: number
  skipped: number
  todo: number
  suites: number
  topLevel: number
}
export interface TestReport {
  version: number
  nodeVersion: string
  durationMs: number
  success: boolean
  counts: TestCounts
  cases: CaseRecord[]
  failures: FailureRecord[]
}

export function jsonTestReporterArgs(summaryFile: string): readonly string[] {
  return [
    `--test-reporter=${pathToFileURL(resolve('scripts/testing/test-reporter.mts')).href}`,
    `--test-reporter-destination=${summaryFile}`,
  ]
}

const countKeys = [
  'tests',
  'passed',
  'failed',
  'cancelled',
  'skipped',
  'todo',
  'suites',
  'topLevel',
] as const
function validCounts(value: unknown): value is TestCounts {
  return (
    isRecord(value) &&
    countKeys.every(
      (key) =>
        typeof value[key] === 'number' && Number.isSafeInteger(value[key]) && value[key] >= 0,
    )
  )
}
function validLocation(row: Record<string, unknown>): boolean {
  return (
    (typeof row.file === 'string' || row.file === null) &&
    (row.line === null ||
      (typeof row.line === 'number' && Number.isSafeInteger(row.line) && row.line > 0)) &&
    (row.column === null ||
      (typeof row.column === 'number' && Number.isSafeInteger(row.column) && row.column > 0))
  )
}
function validCase(value: unknown): value is CaseRecord {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    (value.kind === 'test' || value.kind === 'suite') &&
    testCaseStatuses.some((status) => value.status === status) &&
    validLocation(value) &&
    typeof value.durationMs === 'number' &&
    Number.isFinite(value.durationMs) &&
    value.durationMs >= 0
  )
}
function validFailure(value: unknown): value is FailureRecord {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    validLocation(value) &&
    typeof value.message === 'string' &&
    typeof value.stack === 'string'
  )
}
export function assertReportShape(report: unknown): asserts report is TestReport {
  if (
    !isRecord(report) ||
    report.version !== TEST_REPORT_VERSION ||
    report.nodeVersion !== process.versions.node ||
    typeof report.success !== 'boolean' ||
    typeof report.durationMs !== 'number' ||
    !Number.isFinite(report.durationMs) ||
    report.durationMs < 0 ||
    !Array.isArray(report.cases) ||
    !Array.isArray(report.failures)
  )
    throw Error('Invalid structured test summary')
  if (!validCounts(report.counts)) throw Error('Invalid case counts')
  if (!report.cases.every(validCase)) throw Error('Invalid case records')
  if (!report.failures.every(validFailure)) throw Error('Invalid failure records')
}
