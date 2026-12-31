import { http } from '@/lib/http'
import type { Deposit, DepositInfo, PageQuery, Paginated, Transaction } from '@/types'

export const paymentService = {
  depositInfo: () => http.get<DepositInfo>('/deposits/info'),
  deposits: (query: PageQuery) => http.get<Paginated<Deposit>>('/deposits', query),
  transactions: (query: PageQuery) => http.get<Paginated<Transaction>>('/transactions', query),
}
