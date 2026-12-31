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

export interface PageQuery {
  page?: number
  pageSize?: number
}
