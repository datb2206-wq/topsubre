import { PageHeader } from '@/components/layout/PageHeader'
import { OrderHistory } from './OrderHistory'

export function OrderHistoryPage() {
  return (
    <>
      <PageHeader title="Lịch sử đơn hàng" />
      <OrderHistory />
    </>
  )
}
