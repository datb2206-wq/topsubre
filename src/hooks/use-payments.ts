import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { queryKeys } from '@/lib/query'
import { paymentService } from '@/services/payments'
import type { DepositQuery, ListQuery } from '@/types'

/** Cách bao lâu thì hỏi lại xem tiền đã vào chưa. */
const INVOICE_POLL_MS = 5000

export function useDepositInfo() {
  return useQuery({ queryKey: queryKeys.depositInfo, queryFn: paymentService.depositInfo })
}

export function useDeposits(query: DepositQuery) {
  return useQuery({
    queryKey: queryKeys.depositList(query),
    queryFn: () => paymentService.deposits(query),
    placeholderData: keepPreviousData,
  })
}

export function useCreateDeposit() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: paymentService.createDeposit,
    onSuccess: (invoice) => {
      queryClient.setQueryData(queryKeys.invoice(invoice.code), invoice)
      void queryClient.invalidateQueries({ queryKey: queryKeys.deposits })
    },
  })
}

/** Hóa đơn nạp tiền, tự hỏi lại cho tới khi tiền vào hoặc hết hạn. */
export function useInvoice(code: string) {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: queryKeys.invoice(code),
    queryFn: () => paymentService.invoice(code),
    refetchInterval: ({ state }) => (state.data?.status === 'pending' ? INVOICE_POLL_MS : false),
  })

  const isPaid = query.data?.status === 'success'
  useEffect(() => {
    if (!isPaid) return
    // Tiền vào thì số dư, lịch sử và số liệu trang chủ đều đổi.
    for (const queryKey of [queryKeys.me, queryKeys.dashboard, queryKeys.transactions]) {
      void queryClient.invalidateQueries({ queryKey })
    }
    // Lịch sử nạp tải lại ở lần mở sau, không cần tải ngay vì khách đang xem hóa đơn.
    void queryClient.invalidateQueries({ queryKey: queryKeys.deposits, refetchType: 'none' })
  }, [isPaid, queryClient])

  return query
}

export function useTransactions(query: ListQuery) {
  return useQuery({
    queryKey: queryKeys.transactionList(query),
    queryFn: () => paymentService.transactions(query),
    placeholderData: keepPreviousData,
  })
}
