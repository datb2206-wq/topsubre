import type { AdminServer, ServerInput } from '../../../types/admin.ts'
import type { ServiceCategory } from '../../../types/service.ts'

/** Giá trị ban đầu của form thêm server. */
export const emptyServer: ServerInput = {
  categoryId: 0,
  code: '',
  name: '',
  rate: 0,
  cost: 0,
  min: 100,
  max: 10_000,
  status: 'active',
  description: '',
  tags: [],
  speed: '',
  warrantyDays: 0,
  isRefundable: true,
  supplierId: null,
  supplierServiceId: '',
}

/** Những phần sửa được của một server. */
export const toServerInput = ({ id: _id, sortOrder: _sortOrder, ...input }: AdminServer): ServerInput => input

/**
 * Gợi ý mã ngắn cho server mới, nối tiếp các mã đang có trong danh mục: có like1, like2 thì gợi ý like3.
 * Danh mục chưa có server thì lấy từ đường dẫn, ví dụ tang-like-bai-viet thành likebaiviet1.
 */
export function suggestCode(servers: AdminServer[], category?: ServiceCategory): string {
  if (!category) return ''
  const codes = new Set(servers.map((server) => server.code))
  const sibling = servers.findLast((server) => server.categoryId === category.id && /^[a-z]+\d+$/.test(server.code))
  const prefix = sibling ? sibling.code.replace(/\d+$/, '') : category.slug.replace(/^tang-/, '').replaceAll('-', '')
  let number = 1
  while (codes.has(prefix + number)) number++
  return prefix + number
}
