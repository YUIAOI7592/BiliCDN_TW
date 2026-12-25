import { type BufferTarget } from '../../domain/dynamic-buffer.ts'
import { type MonitorSnapshot } from './monitor-contracts.ts'
import { type PlayerPort } from './player-contracts.ts'

export interface DynamicBufferPort {
  tick(snapshot: MonitorSnapshot): void
  reset(): void
}

export interface BufferPlayerPort extends Pick<PlayerPort, 'controls'> {
  playbackRevision(): number
  adjustBuffer(target: BufferTarget, rate: number, current: () => boolean): void
  resetBuffer(): void
}
