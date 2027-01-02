import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { AdminServer } from '../../../types/admin.ts'
import type { ServiceCategory } from '../../../types/service.ts'
import { suggestCode } from './server-input.ts'

const server = (categoryId: number, code: string) => ({ categoryId, code }) as AdminServer
const category = (id: number, slug: string) => ({ id, slug }) as ServiceCategory

test('mã gợi ý cho server mới nối tiếp mã trong danh mục và không trùng', () => {
  const servers = [server(1, 'like1'), server(1, 'like2'), server(2, 'cmt1'), server(3, 'like3')]
  assert.equal(suggestCode(servers, category(1, 'tang-like-bai-viet')), 'like4')
  assert.equal(suggestCode(servers, category(2, 'tang-binh-luan')), 'cmt2')
  assert.equal(suggestCode(servers, category(9, 'tang-theo-doi')), 'theodoi1')
  assert.equal(suggestCode(servers), '')
})
