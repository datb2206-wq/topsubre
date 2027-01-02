import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query'
import { orderService } from '@/services/orders'
import type { OrderQuery } from '@/types'

/** Trang đang xem còn đơn đang chạy thì bao lâu hỏi lại tiến độ một lần. */
const PROGRESS_POLL_MS = 15_000

/** Danh sách đơn. Đơn đang chạy tự cập nhật tiến độ, khách không phải tải lại trang. */
export function useOrders(query: OrderQuery) {
  return useQuery({
    queryKey: queryKeys.orderList(query),
    queryFn: () => orderService.list(query),
    placeholderData: keepPreviousData,
    refetchInterval: ({ state }) => (state.data?.items.some((order) => order.status === 'running') ? PROGRESS_POLL_MS : false),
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
