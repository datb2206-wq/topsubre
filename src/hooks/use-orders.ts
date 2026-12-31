import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query'
import { orderService } from '@/services/orders'
import type { OrderQuery } from '@/types'

export function useOrders(query: OrderQuery) {
  return useQuery({
    queryKey: queryKeys.orderList(query),
    queryFn: () => orderService.list(query),
    placeholderData: keepPreviousData,
  })
}

export function useCreateOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: orderService.create,
    onSuccess: () => {
      // Đơn mới làm thay đổi số dư, lịch sử và số liệu trang chủ.
      for (const queryKey of [queryKeys.me, queryKeys.orders, queryKeys.transactions, queryKeys.dashboard]) {
        void queryClient.invalidateQueries({ queryKey })
      }
    },
  })
}
