/** Khung phản hồi chung của mọi endpoint. */
export type ApiEnvelope<T> =
  | { success: true; data: T }
  | { success: false; message: string; fieldErrors?: Record<string, string> }

export interface Paginated<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
}

export type SortOrder = 'newest' | 'oldest'

/** Tham số chung của mọi danh sách có phân trang. */
export interface ListQuery {
  page?: number
  /** Tối đa 100. */
  pageSize?: number
  /** Tìm trong mã, nội dung hoặc link, khớp một phần cũng tính. */
  search?: string
  /** Một hoặc nhiều mã, cách nhau bằng dấu phẩy, khớp một phần cũng tính. */
  codes?: string
  /** Xếp theo thời gian tạo. Không gửi thì mới nhất trước. */
  sort?: SortOrder
  /** ISO 8601. Lấy từ `from` trở đi và trước `to`. */
  from?: string
  to?: string
}
