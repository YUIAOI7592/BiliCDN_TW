import {
  restorePositionMatches,
  restorePositionMismatch,
  restoreTransition,
} from '../../domain/restore-policy.ts'
import type {
  RecoveryPlayerPort,
  RecoverySnapshot,
  RestoreAttempt,
  RestoreGuard,
  RestoreReadback,
} from './recovery-contracts.ts'

interface RestoreCommandStep {
  phase: 'position' | 'rate'
  attempt: RestoreAttempt | null
  positionAttempt: RestoreAttempt | null
  positionBaseline: { positionSec: number; at: number; rate: number; paused: boolean } | null
  issuedAt: number
}
interface RestorePlayStep {
  readonly phase: 'play'
  readonly attempt: RestoreAttempt
  readonly issuedAt: number
}
export interface RestoreProgressStep {
  readonly phase: 'progress'
  readonly attempt: RestoreAttempt
  readonly issuedAt: number
  readonly progress: {
    readonly positionSec: number
    readonly at: number
    readonly restoredAt: number
  }
}
type RestoreStep = RestoreCommandStep | RestorePlayStep | RestoreProgressStep

export interface RestorePlan {
  readonly targetSec: number
  step: RestoreStep
  nativeUsed: Record<'position' | 'rate', boolean>
  channel: RestoreReadback['channel']
  result: NonNullable<RecoverySnapshot['restoration']>['result']
}

export function advanceRestore(plan: RestorePlan, next: RestoreStep): boolean {
  const transition = restoreTransition(plan.step.phase, 'verified')
  if (transition.reason !== 'accepted' || transition.next !== next.phase) return false
  plan.step = next
  return true
}

function positionMatches(reading: RestoreReadback, now: () => number, plan?: RestorePlan): boolean {
  const anchor = plan?.step.phase === 'rate' ? plan.step.positionBaseline : null
  return restorePositionMatches(reading, anchor, now)
}

export function advanceRestoreCommands(
  plan: RestorePlan,
  player: Pick<RecoveryPlayerPort, 'performRestore' | 'readRestore' | 'correctRestore'>,
  {
    ready,
    restorePosition,
    guard,
    now,
    savedRate,
  }: {
    readonly ready: () => boolean
    readonly restorePosition: () => boolean
    readonly guard: () => RestoreGuard
    readonly now: () => number
    readonly savedRate: number
  },
): RestoreAttempt | undefined {
  for (let step = 0; step < 2; step++) {
    if (!ready()) return
    if (plan.step.phase !== 'position' && plan.step.phase !== 'rate') return
    if (!restorePosition() && plan.step.phase === 'position') {
      if (!advanceRestore(plan, { ...plan.step, phase: 'rate', attempt: null })) return
    }
    if (!plan.step.attempt) {
      if (plan.step.phase === 'rate' && plan.step.positionAttempt) {
        const beforeRate = player.readRestore(plan.step.positionAttempt)
        if (
          !beforeRate.owned ||
          !positionMatches(beforeRate, now, plan) ||
          !ready() ||
          beforeRate.positionSec === null ||
          beforeRate.rate === null ||
          beforeRate.paused === null
        )
          return
        plan.step.positionBaseline = {
          positionSec: beforeRate.positionSec,
          at: now(),
          rate: beforeRate.rate,
          paused: beforeRate.paused,
        }
      }
      plan.step.issuedAt = now()
      plan.step.attempt = player.performRestore(
        {
          kind: plan.step.phase,
          value: plan.step.phase === 'position' ? plan.targetSec : savedRate,
          at: plan.step.issuedAt,
        },
        guard(),
      )
      if (plan.step.phase === 'position') plan.step.positionAttempt = plan.step.attempt
    }
    if (!ready()) return
    let reading = player.readRestore(plan.step.attempt)
    plan.channel = reading.channel
    plan.result = reading.status === 'pending' ? 'pending' : 'unknown'
    if (!reading.owned || !ready()) return
    const correct = () =>
      plan.step.phase === 'position'
        ? positionMatches(reading, now)
        : reading.rate === savedRate && reading.seeking === false && reading.positionSec !== null
    if (!correct()) {
      if (reading.positionSec !== null && reading.rate !== null && reading.status !== 'pending')
        plan.result = 'mismatch'
      if (reading.channel === 'native') {
        plan.nativeUsed[plan.step.phase] = true
      }
      const used = plan.nativeUsed[plan.step.phase]
      const known =
        plan.step.phase === 'position'
          ? restorePositionMismatch(reading, plan.targetSec, now)
          : reading.rate !== null && reading.rate !== savedRate
      if (
        !used &&
        known &&
        (plan.step.phase === 'position' || positionMatches(reading, now, plan)) &&
        reading.status !== 'pending' &&
        reading.seeking === false &&
        reading.readyState !== null &&
        reading.readyState >= 1 &&
        now() - plan.step.issuedAt >= 1000
      ) {
        plan.nativeUsed[plan.step.phase] = true
        if (!ready()) return
        player.correctRestore(plan.step.attempt)
        if (!ready()) return
        reading = player.readRestore(plan.step.attempt)
        plan.channel = reading.channel
      }
      if (!reading.owned || !correct()) return
    }
    plan.result = 'verified'
    if (plan.step.phase === 'position') {
      if (reading.positionSec === null || reading.rate === null || reading.paused === null) return
      plan.step.positionBaseline = {
        positionSec: reading.positionSec,
        at: now(),
        rate: reading.rate,
        paused: reading.paused,
      }
      if (!advanceRestore(plan, { ...plan.step, phase: 'rate', attempt: null })) return
      continue
    }
    if (
      plan.step.positionAttempt &&
      !positionMatches(player.readRestore(plan.step.positionAttempt), now, plan)
    )
      return
    if (reading.positionSec === null || reading.rate === null || reading.paused === null) return
    plan.step.positionBaseline = {
      positionSec: reading.positionSec,
      at: now(),
      rate: reading.rate,
      paused: reading.paused,
    }
    return plan.step.attempt
  }
}
