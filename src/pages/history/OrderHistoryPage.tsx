import { PageHeader } from '@/components/layout/PageHeader'
import { OrderHistory } from './OrderHistory'

export function OrderHistoryPage() {
  return (
    <>
      <PageHeader title="Lịch sử đơn hàng" />
      <section className="soft-card p-4 sm:p-5">
        <OrderHistory />
      </section>
    </>
  )
}
