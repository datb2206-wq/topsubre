import type { ListQuery, Paginated } from '@/types'

const PAGE_SIZE = 100
const MAX_ROWS = 10_000

/** Tải lần lượt mọi trang của một danh sách, dùng khi xuất file. */
export async function fetchAll<T, Q extends ListQuery>(load: (query: Q) => Promise<Paginated<T>>, query: Q): Promise<T[]> {
  const items: T[] = []
  for (let page = 1; items.length < MAX_ROWS; page++) {
    const result = await load({ ...query, page, pageSize: PAGE_SIZE })
    items.push(...result.items)
    if (result.items.length === 0 || items.length >= result.total) break
  }
  return items
}
