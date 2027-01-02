import assert from 'node:assert/strict'
import { test } from 'node:test'
import { axisTicks } from './axis.ts'

test('mốc trên trục tròn số và luôn phủ hết cột cao nhất', () => {
  assert.deepEqual(axisTicks(0), [0])
  assert.deepEqual(axisTicks(1_490_000), [0, 500_000, 1_000_000, 1_500_000])
  assert.deepEqual(axisTicks(2_000_000), [0, 500_000, 1_000_000, 1_500_000, 2_000_000])
  for (const max of [1, 7, 99, 1234, 45_678, 2_200_000, 987_654_321]) {
    const ticks = axisTicks(max)
    assert.ok((ticks.at(-1) ?? 0) >= max, `trục của ${max} bị thấp hơn cột`)
    assert.ok(ticks.length <= 6, `trục của ${max} có quá nhiều mốc`)
  }
})
