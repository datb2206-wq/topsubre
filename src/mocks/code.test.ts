import assert from 'node:assert/strict'
import { test } from 'node:test'
import { codeFromId } from './code.ts'

test('mã sinh từ số thứ tự không trùng nhau và không có ký tự dễ nhầm', () => {
  const codes = Array.from({ length: 20_000 }, (_, id) => codeFromId(id))
  assert.equal(new Set(codes).size, codes.length)
  for (const code of codes) assert.match(code, /^[A-HJ-NP-Z2-9]{6}$/)
})
