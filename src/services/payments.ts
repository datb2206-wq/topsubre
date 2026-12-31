import { http } from '@/lib/http'
import type { CreateDepositInput, Deposit, DepositInfo, DepositInvoice, DepositQuery, ListQuery, Paginated, Transaction } from '@/types'

export const paymentService = {
  depositInfo: () => http.get<DepositInfo>('/deposits/info'),
  deposits: (query: DepositQuery) => http.get<Paginated<Deposit>>('/deposits', query),
  createDeposit: (input: CreateDepositInput) => http.post<DepositInvoice>('/deposits', input),
  invoice: (code: string) => http.get<DepositInvoice>(`/deposits/${encodeURIComponent(code)}`),
  transactions: (query: ListQuery) => http.get<Paginated<Transaction>>('/transactions', query),
}
