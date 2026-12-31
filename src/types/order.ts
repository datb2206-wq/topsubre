import type { PageQuery, Paginated } from './api'
import type { CategorySummary, PlatformSummary } from './service'

export type OrderStatus = 'running' | 'completed' | 'cancelled' | 'error'

export type Reaction = 'like' | 'love' | 'care' | 'haha' | 'wow' | 'sad' | 'angry'

export interface Order {
  id: number
  code: string
  userId: number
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

export interface OrderQuery extends PageQuery {
  status?: OrderStatus
  /** Tìm theo mã đơn hoặc link. */
  search?: string
  categoryId?: number
}

export interface OrderList extends Paginated<Order> {
  /** Số đơn theo từng trạng thái, đã áp dụng ô tìm kiếm. */
  counts: Record<OrderStatus | 'all', number>
}
