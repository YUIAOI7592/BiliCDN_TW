import { test } from 'node:test'
import assert from 'node:assert/strict'
import { stallProgressTransition } from '../../../src-v2/domain/playback-progress.ts'

test('V226 stall progress transition preserves a bounded confirmation count', () => {
  let state = stallProgressTransition({ phase: 'stalled', ticks: 0 }, 'progress', 0, 1000).next
  assert.equal(state.phase, 'confirming')
  state = stallProgressTransition(state, 'stalled', 0, 0).next
  assert.deepEqual(state, { phase: 'stalled', ticks: 0 })
  for (let i = 0; i < 30; i++) {
    const step = stallProgressTransition(state, 'progress', 9, (i + 1) * 1000)
    assert.equal(step.complete, false)
    state = step.next
  }
  assert.equal(state.ticks, 10)
  assert.equal(stallProgressTransition(state, 'progress', 10, 31_000).complete, true)
})
