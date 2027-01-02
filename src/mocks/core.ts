/** Phần dùng chung của API giả lập: khung yêu cầu, lỗi, lọc và phân trang. */
import type { Paginated } from '@/types'

export interface MockRequest {
  params: Record<string, string>
  query: URLSearchParams
  body: unknown
}

export type Handler = (request: MockRequest) => unknown
export type Route = [method: string, pattern: string, handler: Handler]

export class MockError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string>

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

/** Lỗi của một ô nhập, hiện ngay dưới ô đó. */
export const fieldError = (field: string, message: string) => new MockError(422, message, { [field]: message })

interface ListRules<T> {
  codeOf?: (item: T) => string
  /** Các đoạn chữ mà ô tìm kiếm sẽ dò. */
  textOf: (item: T) => string[]
}

/** Tách "a, b c" thành ["a", "b", "c"], bỏ phần trống. */
export const splitTerms = (text: string | null) => (text ?? '').toLowerCase().split(/[\s,;]+/).filter(Boolean)

export const includesAny = (text: string, terms: string[]) => terms.length === 0 || terms.some((term) => text.toLowerCase().includes(term))

/** Áp dụng các tham số chung trong ListQuery. `items` phải xếp sẵn theo thứ tự cần hiện. */
export function listItems<T extends { createdAt: string }>(items: T[], query: URLSearchParams, { codeOf, textOf }: ListRules<T>): Paginated<T> {
  const search = (query.get('search') ?? '').trim().toLowerCase()
  const codes = splitTerms(query.get('codes'))
  const from = query.get('from') ?? ''
  const to = query.get('to')
  const matched = items.filter(
    (item) =>
      item.createdAt >= from &&
      (to === null || item.createdAt < to) &&
      (!codeOf || includesAny(codeOf(item), codes)) &&
      (search === '' || textOf(item).some((text) => text.toLowerCase().includes(search))),
  )
  if (query.get('sort') === 'oldest') matched.reverse()

  const pageSize = Math.min(Math.max(Number(query.get('pageSize')) || 10, 1), 100)
  const page = Math.max(Number(query.get('page')) || 1, 1)
  return { items: matched.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: matched.length }
}
