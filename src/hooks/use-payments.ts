import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query'
import { paymentService } from '@/services/payments'
import type { PageQuery } from '@/types'

export function useDepositInfo() {
  return useQuery({ queryKey: queryKeys.depositInfo, queryFn: paymentService.depositInfo })
}

export function useDeposits(query: PageQuery) {
  return useQuery({
    queryKey: queryKeys.depositList(query),
    queryFn: () => paymentService.deposits(query),
    placeholderData: keepPreviousData,
  })
}

export function useTransactions(query: PageQuery) {
  return useQuery({
    queryKey: queryKeys.transactionList(query),
    queryFn: () => paymentService.transactions(query),
    placeholderData: keepPreviousData,
  })
}
