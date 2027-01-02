import { AdminHeader } from '@/components/layout/AdminHeader'
import { TransactionList } from './TransactionList'

export function TransactionsPage() {
  return (
    <>
      <AdminHeader title="Biến động số dư" />
      <TransactionList />
    </>
  )
}
