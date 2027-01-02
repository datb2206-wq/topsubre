import { ArrowUUpLeftIcon, PencilSimpleIcon } from '@phosphor-icons/react'
import { ExcelButton, FilterBar, FilterSearch, FilterSelect, PeriodFilter, RefreshButton, SortFilter } from '@/components/list/FilterBar'
import { RecordList } from '@/components/list/RecordList'
import { orderColumns, orderRow } from '@/components/order/order-row'
import { orderSheet } from '@/components/order/order-sheet'
import { OrderDetail } from '@/components/order/OrderDetail'
import { UserLink } from '@/components/shared/UserLink'
import { Button } from '@/components/ui/Button'
import { pickKey } from '@/config/filters'
import { orderStatusLabels } from '@/config/labels'
import { useAdminCatalog, useAdminOrders } from '@/hooks/use-admin'
import { useDialog } from '@/hooks/use-dialog'
import { useExcelExport } from '@/hooks/use-excel-export'
import { useListParams } from '@/hooks/use-list-params'
import { fetchAll } from '@/lib/fetch-all'
import { formatMoney } from '@/lib/format'
import type { SheetColumn } from '@/lib/xlsx'
import { adminService } from '@/services/admin'
import type { AdminOrder, AdminOrderQuery } from '@/types'
import { EditOrderModal } from './EditOrderModal'
import { adminOrderStatusOptions, UNRESOLVED } from './order-filters'
import { RefundModal } from './RefundModal'

const PAGE_SIZES = [20, 50, 100]

const profitOf = (order: AdminOrder) => order.total - order.refunded - order.cost

const sheet: SheetColumn<AdminOrder>[] = [
  { header: 'Khách', width: 18, value: (order) => order.username },
  ...orderSheet,
  { header: 'Giá vốn (VNĐ)', width: 15, value: (order) => order.cost },
  { header: 'Lãi (VNĐ)', width: 14, value: profitOf },
  { header: 'Nguồn', width: 20, value: (order) => order.supplierName },
  { header: 'Mã đơn bên nguồn', width: 18, value: (order) => order.supplierOrderId },
]

const renderOwner = (order: AdminOrder) => <UserLink id={order.userId} username={order.username} />

function AdminOrderDetail({ order }: { order: AdminOrder }) {
  const [openEdit, editDialog] = useDialog((_: void, props) => <EditOrderModal order={order} {...props} />)
  const [openRefund, refundDialog] = useDialog((_: void, props) => <RefundModal order={order} {...props} />)
  return (
    <>
      <OrderDetail
        order={order}
        extraItems={[
          { label: 'Khách', value: renderOwner(order) },
          { label: 'Giá vốn', value: formatMoney(order.cost) },
          { label: 'Lãi', value: formatMoney(profitOf(order)) },
          { label: 'Nguồn', value: order.supplierName ?? 'Xử lý bằng tay' },
          { label: 'Mã đơn bên nguồn', value: order.supplierOrderId ?? 'Không có' },
        ]}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => openEdit()}>
              <PencilSimpleIcon size={16} aria-hidden />
              Sửa đơn
            </Button>
            <Button variant="outline" size="sm" disabled={order.refunded >= order.total} onClick={() => openRefund()}>
              <ArrowUUpLeftIcon size={16} aria-hidden />
              {order.refunded >= order.total ? 'Đã hoàn hết tiền' : 'Hoàn tiền'}
            </Button>
          </>
        }
      />
      {editDialog}
      {refundDialog}
    </>
  )
}

/** Đơn hàng của mọi khách. Truyền `userId` để chỉ xem đơn của một người. */
export function OrderList({ userId }: { userId?: number }) {
  const list = useListParams(PAGE_SIZES)
  const { data: catalog } = useAdminCatalog()
  const excel = useExcelExport({ fileName: 'don-hang-toan-web', sheetName: 'Đơn hàng', columns: sheet })
  const status = list.get('trang-thai')
  const orderQuery: AdminOrderQuery = {
    ...list.query,
    status: pickKey(orderStatusLabels, status),
    isUnresolved: status === UNRESOLVED || undefined,
    categoryId: Number(list.get('dich-vu')) || undefined,
    username: list.get('khach').trim() || undefined,
    userId,
  }
  const query = useAdminOrders(orderQuery)
  const categoryOptions = (catalog?.categories ?? []).map((category) => {
    const platform = catalog?.platforms.find(({ id }) => id === category.platformId)
    return { value: String(category.id), label: `${platform?.name ?? ''} - ${category.name}` }
  })
  const extras = userId === undefined ? { renderOwner } : {}

  return (
    <div className="space-y-5">
      <FilterBar
        actions={
          <>
            <RefreshButton query={query} />
            <ExcelButton
              isLoading={excel.isPending}
              disabled={!query.data?.total}
              onClick={() => excel.mutate(() => fetchAll(adminService.orders, orderQuery))}
            />
          </>
        }
      >
        <PeriodFilter list={list} />
        <FilterSelect list={list} filter="trang-thai" label="Trạng thái" options={adminOrderStatusOptions} />
        <FilterSelect list={list} filter="dich-vu" label="Dịch vụ" options={categoryOptions} />
        {userId === undefined && <FilterSearch list={list} filter="khach" label="Khách" placeholder="Tên tài khoản" />}
        <SortFilter list={list} />
      </FilterBar>
      <RecordList
        list={list}
        query={query}
        unit="đơn"
        emptyTitle="Chưa có đơn hàng nào"
        search={{ filter: 'tim', placeholder: 'Tìm mã, ID, link, mã đơn nguồn...' }}
        renderRow={(order) => orderRow(order, extras)}
        renderDetail={(order) => <AdminOrderDetail order={order} />}
        getLabel={(order) => `đơn #${order.id}`}
        columns={orderColumns(extras)}
      />
    </div>
  )
}
