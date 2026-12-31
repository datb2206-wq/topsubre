import { useSearchParams } from 'react-router'
import { isPeriod } from '@/config/filters'
import { periodRange } from '@/lib/dates'
import type { ListQuery } from '@/types'

const PAGE = 'trang'
const PAGE_SIZE = 'so-dong'
const SORT = 'sap-xep'
const FILTERS = ['thoi-gian', 'trang-thai', 'dich-vu', 'tim', 'ma', 'id'] as const

/** Tên các tham số lọc trên URL. */
export type ListFilter = (typeof FILTERS)[number] | typeof SORT

/**
 * Bộ lọc, số trang và số dòng của một danh sách. Tất cả nằm trên URL (?thoi-gian=7-ngay&trang=2),
 * nên tải lại, bấm quay lại hay gửi link cho người khác vẫn thấy đúng danh sách đó.
 */
export function useListParams(pageSizes: readonly number[]) {
  const [params, setParams] = useSearchParams()
  const get = (filter: ListFilter) => params.get(filter) ?? ''

  function update(change: (current: URLSearchParams) => void, isReplacing: boolean) {
    setParams(
      (current) => {
        change(current)
        return current
      },
      { replace: isReplacing, preventScrollReset: true },
    )
  }

  function assign(current: URLSearchParams, key: string, value: string) {
    if (value) current.set(key, value)
    else current.delete(key)
  }

  const period = get('thoi-gian')
  const requestedSize = Number(params.get(PAGE_SIZE))
  const query: ListQuery & { page: number; pageSize: number } = {
    page: Math.max(1, Math.floor(Number(params.get(PAGE))) || 1),
    pageSize: pageSizes.includes(requestedSize) ? requestedSize : (pageSizes[0] ?? 10),
    search: get('tim').trim() || undefined,
    codes: get('ma').trim() || undefined,
    sort: get(SORT) === 'cu-nhat' ? 'oldest' : undefined,
    ...(isPeriod(period) && periodRange(period)),
  }

  return {
    query,
    pageSizes,
    get,
    isFiltered: FILTERS.some((filter) => params.has(filter)),
    /** Đổi bộ lọc thì về trang đầu. */
    set: (filter: ListFilter, value: string) =>
      update((current) => {
        assign(current, filter, value)
        current.delete(PAGE)
      }, true),
    setPage: (page: number) => update((current) => assign(current, PAGE, page > 1 ? String(page) : ''), false),
    setPageSize: (size: number) =>
      update((current) => {
        assign(current, PAGE_SIZE, size === pageSizes[0] ? '' : String(size))
        current.delete(PAGE)
      }, true),
    clear: () => update((current) => [PAGE, ...FILTERS].forEach((key) => current.delete(key)), true),
  }
}

export type ListParams = ReturnType<typeof useListParams>
