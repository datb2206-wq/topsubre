import { http } from '@/lib/http'
import type { CreateOrderInput, Order, OrderList, OrderQuery } from '@/types'

export const orderService = {
  list: (query: OrderQuery) => http.get<OrderList>('/orders', query),
  create: (input: CreateOrderInput) => http.post<Order>('/orders', input),
}
