import { AdminHeader } from '@/components/layout/AdminHeader'
import { OrderList } from './OrderList'

export function OrdersPage() {
  return (
    <>
      <AdminHeader title="Đơn hàng" />
      <OrderList />
    </>
  )
}
