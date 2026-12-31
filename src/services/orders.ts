import { http } from '@/lib/http'
import type { CreateOrderInput, Order, OrderQuery, Paginated } from '@/types'

export const orderService = {
  list: (query: OrderQuery) => http.get<Paginated<Order>>('/orders', query),
  create: (input: CreateOrderInput) => http.post<Order>('/orders', input),
}
