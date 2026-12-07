import {
  type RestoreAttempt,
  type RestoreCommand,
  type RestoreGuard,
  type RestoreReadback,
  type RestoreReadMode,
} from '../../application/playback/recovery-contracts.ts'

export interface RestoreCommandResult {
  channel: RestoreReadback['channel']
  result: unknown
}

interface RestoreOperations {
  video(): HTMLVideoElement | null
  currentWriteGuard(): () => boolean
  ownedReload(revision: number): boolean
  seek(value: number, current: () => boolean): RestoreCommandResult
  setRate(value: number, current: () => boolean): RestoreCommandResult
  correctPosition(video: HTMLVideoElement, value: number, current: () => boolean): void
}

interface RestoreRecord {
  readonly command: RestoreCommand
  readonly guard: RestoreGuard
  readonly attempt: RestoreAttempt
  readonly localCurrent: () => boolean
  channel: RestoreReadback['channel']
  status: RestoreReadback['status']
  landing: RestoreReadback['landing']
  readonly originPosition: number | null
  inCall: boolean
}

export class PlayerRestoreCommands {
  #position: RestoreRecord | null = null
  #rate: RestoreRecord | null = null

  constructor(private readonly operations: RestoreOperations) {}

  reset(): void {
    this.#position = null
    this.#rate = null
  }

  #restoreRecord(attempt: RestoreAttempt): RestoreRecord | null {
    const record = attempt.kind === 'position' ? this.#position : this.#rate
    return record?.attempt.proof === attempt.proof ? record : null
  }

  #restoreCurrent(record: RestoreRecord, policy = true): boolean {
    return (
      this.#restoreRecord(record.attempt) === record &&
      (!policy || record.guard.valid()) &&
      this.operations.ownedReload(record.guard.reloadRevision) &&
      record.localCurrent() &&
      this.#restoreRecord(record.attempt) === record
    )
  }

  #settleRestore(attempt: RestoreAttempt, rejected: boolean): void {
    const record = this.#restoreRecord(attempt)
    if (record && this.#restoreCurrent(record, false))
      record.status = rejected ? 'rejected' : 'settled'
  }

  pendingSeek(position: number | null): boolean {
    const record = this.#position
    return (
      !!record &&
      (record.inCall || record.status === 'pending') &&
      (position === record.originPosition || position === record.command.value) &&
      this.#restoreCurrent(record, false)
    )
  }

  #watchRestoreResult(attempt: RestoreAttempt, result: unknown): void {
    const record = this.#restoreRecord(attempt)
    if (!record) return
    if (result !== null && (typeof result === 'object' || typeof result === 'function')) {
      record.status = 'pending'
      void Promise.resolve(result).then(
        () => this.#settleRestore(attempt, false),
        () => this.#settleRestore(attempt, true),
      )
    }
  }

  performRestore(command: RestoreCommand, guard: RestoreGuard): RestoreAttempt {
    if (
      !Number.isFinite(command.value) ||
      command.value < 0 ||
      (command.kind === 'rate' && command.value === 0) ||
      !Number.isFinite(command.at)
    )
      throw Error('invalid restore command')
    const attempt = Object.freeze({ kind: command.kind, proof: Object.freeze({}) })
    const origin = this.operations.video()?.currentTime
    const record: RestoreRecord = {
      command: Object.freeze({ ...command }),
      guard,
      attempt,
      localCurrent: this.operations.currentWriteGuard(),
      channel: 'none',
      status: 'settled',
      landing: null,
      originPosition: typeof origin === 'number' && Number.isFinite(origin) ? origin : null,
      inCall: true,
    }
    if (command.kind === 'position') this.#position = record
    else this.#rate = record
    const current = () => this.#restoreCurrent(record)
    let applied: RestoreCommandResult
    try {
      applied =
        command.kind === 'position'
          ? this.operations.seek(command.value, current)
          : this.operations.setRate(command.value, current)
    } catch {
      record.channel = 'sdk'
      record.status = 'rejected'
      return attempt
    } finally {
      record.inCall = false
    }
    if (this.#restoreRecord(attempt) === record) {
      record.channel = applied.channel
      this.#watchRestoreResult(attempt, applied.result)
    }
    return attempt
  }

  noteLanding(): void {
    const record = this.#position
    if (!record || record.landing || !this.#restoreCurrent(record, false)) return
    try {
      const video = this.operations.video(),
        at = record.guard.now()
      if (!video) return
      const positionSec = video.currentTime
      if (
        video.seeking ||
        video.readyState < 1 ||
        !Number.isFinite(positionSec) ||
        !Number.isFinite(at) ||
        Math.abs(positionSec - record.command.value) > 1
      )
        return
      if (this.#restoreCurrent(record, false)) record.landing = Object.freeze({ positionSec, at })
    } catch {
      /* unavailable native facts cannot acknowledge a command */
    }
  }

  readRestore(attempt: RestoreAttempt, mode: RestoreReadMode = 'command'): RestoreReadback {
    const unknown = (): RestoreReadback => ({
      owned: false,
      channel: 'none',
      status: 'settled',
      positionSec: null,
      rate: null,
      paused: null,
      seeking: null,
      readyState: null,
      landing: null,
    })
    const record = this.#restoreRecord(attempt)
    if (!record) return unknown()
    // Progress-only observation never extends the reload/command write lease.
    // The controller separately enforces its stable-owner confirmation policy.
    const current = () =>
      mode === 'progress'
        ? this.#restoreRecord(attempt) === record &&
          record.localCurrent() &&
          this.#restoreRecord(attempt) === record
        : this.#restoreCurrent(record)
    if (!current()) return unknown()
    try {
      this.noteLanding()
      const video = this.operations.video()
      if (!video) return unknown()
      const position = video.currentTime,
        rate = video.playbackRate,
        paused = video.paused,
        seeking = video.seeking,
        ready = video.readyState
      if (!current()) return unknown()
      return Object.freeze({
        owned: true,
        channel: record.channel,
        status: record.status,
        positionSec:
          typeof position === 'number' && Number.isFinite(position) && position >= 0
            ? position
            : null,
        rate: typeof rate === 'number' && Number.isFinite(rate) && rate > 0 ? rate : null,
        paused: typeof paused === 'boolean' ? paused : null,
        seeking: typeof seeking === 'boolean' ? seeking : null,
        readyState: Number.isInteger(ready) && ready >= 0 && ready <= 4 ? ready : null,
        landing: record.landing ? Object.freeze({ ...record.landing }) : null,
      })
    } catch {
      return {
        ...unknown(),
        owned: current(),
        channel: record.channel,
        status: record.status,
      }
    }
  }

  correctRestore(attempt: RestoreAttempt): void {
    const record = this.#restoreRecord(attempt)
    if (
      !record ||
      record.channel === 'native' ||
      record.status === 'pending' ||
      record.guard.now() - record.command.at < 1000 ||
      !this.#restoreCurrent(record)
    )
      return
    const video = this.operations.video()
    if (!video || video.seeking || video.readyState < 1 || !this.#restoreCurrent(record)) return
    record.channel = 'native'
    record.status = 'settled'
    if (record.command.kind === 'position') {
      record.landing = null
      this.operations.correctPosition(video, record.command.value, () =>
        this.#restoreCurrent(record),
      )
    } else {
      try {
        if (this.#restoreCurrent(record)) video.playbackRate = record.command.value
      } catch {
        /* consumed correction remains unverified until the original deadline */
      }
    }
  }
}
