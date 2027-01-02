import type { ListQuery } from './api.ts'
import type { CategorySummary, PlatformSummary } from './service.ts'

export type OrderStatus = 'running' | 'completed' | 'cancelled' | 'error'

export type Reaction = 'like' | 'love' | 'care' | 'haha' | 'wow' | 'sad' | 'angry'

/** Đơn đặt trên web hay do hệ thống khác đặt qua API. */
export type OrderSource = 'web' | 'api'

export interface Order {
  id: number
  /** Mã ngắn 6 ký tự, dễ đọc khi nhắn hỗ trợ. */
  code: string
  userId: number
  source: OrderSource
  /** Thông tin dịch vụ chụp lại lúc đặt, không đổi khi admin sửa dịch vụ. */
  platform: PlatformSummary
  category: CategorySummary
  server: { id: number; name: string }
  link: string
  quantity: number
  /** Số lượng có sẵn trước khi chạy. */
  startCount: number
  delivered: number
  rate: number
  total: number
  refunded: number
  status: OrderStatus
  note: string | null
  reaction: Reaction | null
  comments: string[]
  minutes: number | null
  errorMessage: string | null
  createdAt: string
  updatedAt: string
}

/** Không gửi giá hay tổng tiền: backend tự tính theo server. */
export interface CreateOrderInput {
  serverId: number
  link: string
  quantity: number
  note?: string
  reaction?: Reaction
  comments?: string[]
  minutes?: number
}

export interface OrderQuery extends ListQuery {
  status?: OrderStatus
  categoryId?: number
  /** Một hoặc nhiều ID đơn, cách nhau bằng dấu phẩy, khớp một phần cũng tính. */
  ids?: string
}
