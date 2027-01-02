import { pickPeriod } from '@/config/filters'
import { periodRange } from '@/lib/dates'
import type { ListQuery } from '@/types'
import { useUrlParams } from './use-url-params'

const PAGE = 'trang'
const PAGE_SIZE = 'so-dong'
const SORT = 'sap-xep'
const FILTERS = [
  'thoi-gian',
  'trang-thai',
  'dich-vu',
  'tim',
  'ma',
  'id',
  'khach',
  'loai',
  'vai-tro',
  'cach-nap',
  'nguon',
] as const

/** Tên các tham số lọc trên URL. */
export type ListFilter = (typeof FILTERS)[number] | typeof SORT

/**
 * Bộ lọc, số trang và số dòng của một danh sách. Tất cả nằm trên URL (?thoi-gian=7-ngay&trang=2),
 * nên tải lại, bấm quay lại hay gửi link cho người khác vẫn thấy đúng danh sách đó.
 */
export function useListParams(pageSizes: readonly number[]) {
  const [params, change] = useUrlParams()
  const get = (filter: ListFilter) => params.get(filter) ?? ''

  const period = pickPeriod(get('thoi-gian'))
  const requestedSize = Number(params.get(PAGE_SIZE))
  const query: ListQuery & { page: number; pageSize: number } = {
    page: Math.max(1, Math.floor(Number(params.get(PAGE))) || 1),
    pageSize: pageSizes.includes(requestedSize) ? requestedSize : (pageSizes[0] ?? 10),
    search: get('tim').trim() || undefined,
    codes: get('ma').trim() || undefined,
    sort: get(SORT) === 'cu-nhat' ? 'oldest' : undefined,
    ...(period && periodRange(period)),
  }

  return {
    query,
    pageSizes,
    get,
    isFiltered: FILTERS.some((filter) => params.has(filter)),
    /** Đổi bộ lọc thì về trang đầu. */
    set: (filter: ListFilter, value: string) => change({ [filter]: value, [PAGE]: '' }),
    /** Mỗi trang là một bước trong lịch sử trình duyệt, để nút quay lại về trang trước. */
    setPage: (page: number) => change({ [PAGE]: page > 1 ? String(page) : '' }, { replace: false }),
    setPageSize: (size: number) => change({ [PAGE_SIZE]: size === pageSizes[0] ? '' : String(size), [PAGE]: '' }),
    clear: () => change(Object.fromEntries([PAGE, ...FILTERS].map((key) => [key, '']))),
  }
}

export type ListParams = ReturnType<typeof useListParams>
