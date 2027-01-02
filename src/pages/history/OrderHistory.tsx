import { useState } from 'react'
import { ExcelButton, FilterBar, FilterSearch, FilterSelect, PeriodFilter, RefreshButton, SortFilter } from '@/components/list/FilterBar'
import { RecordList } from '@/components/list/RecordList'
import { orderColumns, orderRow } from '@/components/order/order-row'
import { orderSheet } from '@/components/order/order-sheet'
import { OrderDetail } from '@/components/order/OrderDetail'
import { orderStatusOptions, pickKey } from '@/config/filters'
import { orderStatusLabels } from '@/config/labels'
import { useCatalog } from '@/hooks/use-catalog'
import { useExcelExport } from '@/hooks/use-excel-export'
import { useListParams } from '@/hooks/use-list-params'
import { useOrders } from '@/hooks/use-orders'
import { fetchAll } from '@/lib/fetch-all'
import { orderService } from '@/services/orders'
import type { Order, OrderQuery } from '@/types'
import { SelectionBar } from './SelectionBar'

const PAGE_SIZES = [12, 24, 48, 96]

/** Danh sách đơn kèm bộ lọc. Truyền categoryId để chỉ xem đơn của một dịch vụ. */
export function OrderHistory({ categoryId }: { categoryId?: number }) {
  const list = useListParams(PAGE_SIZES)
  const { data: platforms } = useCatalog()
  const [selected, setSelected] = useState<ReadonlyMap<number, Order>>(new Map())
  const excel = useExcelExport({ fileName: 'don-hang', sheetName: 'Đơn hàng', columns: orderSheet })

  const orderQuery: OrderQuery = {
    ...list.query,
    status: pickKey(orderStatusLabels, list.get('trang-thai')),
    categoryId: categoryId ?? (Number(list.get('dich-vu')) || undefined),
    ids: list.get('id').trim() || undefined,
  }
  const query = useOrders(orderQuery)
  // Tiến độ tự cập nhật, nên đơn đã chọn mà đang có trên trang thì lấy bản mới nhất.
  const selectedOrders = [...selected.values()].map((order) => query.data?.items.find(({ id }) => id === order.id) ?? order)

  const categoryOptions = (platforms ?? []).flatMap((platform) =>
    platform.categories.map((category) => ({ value: String(category.id), label: `${platform.name} - ${category.name}` })),
  )

  function toggle(order: Order) {
    const next = new Map(selected)
    if (!next.delete(order.id)) next.set(order.id, order)
    setSelected(next)
  }

  const checkbox = (order: Order) => (
    // Ô chọn nhỏ nên cho vùng bấm rộng thêm ra xung quanh.
    <label className="-m-2 inline-flex cursor-pointer p-2">
      <input
        type="checkbox"
        aria-label={`Chọn đơn #${order.id}`}
        checked={selected.has(order.id)}
        onChange={() => toggle(order)}
        className="size-4 cursor-pointer accent-strong"
      />
    </label>
  )

  return (
    <div className="space-y-6">
      <FilterBar
        actions={
          <>
            <RefreshButton query={query} />
            <ExcelButton
              isLoading={excel.isPending}
              disabled={!query.data?.total}
              onClick={() => excel.mutate(() => fetchAll(orderService.list, orderQuery))}
            />
          </>
        }
      >
        <PeriodFilter list={list} />
        <FilterSelect list={list} filter="trang-thai" label="Trạng thái" options={orderStatusOptions} />
        <SortFilter list={list} />
        {categoryId === undefined && <FilterSelect list={list} filter="dich-vu" label="Dịch vụ" options={categoryOptions} />}
        <FilterSearch list={list} filter="ma" label="Mã đơn" placeholder="Mã đơn (nhiều mã: cách nhau dấu phẩy)" />
        <FilterSearch list={list} filter="id" label="ID đơn" placeholder="ID đơn (nhiều ID: cách nhau dấu phẩy)" />
      </FilterBar>
      <RecordList
        list={list}
        query={query}
        unit="đơn"
        emptyTitle="Chưa có đơn hàng nào"
        search={{ filter: 'tim', placeholder: 'Tìm mã đơn, link...' }}
        renderRow={(order) => orderRow(order, { renderBefore: checkbox })}
        renderDetail={(order) => <OrderDetail order={order} />}
        getLabel={(order) => `đơn #${order.id}`}
        columns={orderColumns({ renderBefore: checkbox })}
        summary={
          selectedOrders.length > 0 && (
            <SelectionBar
              orders={selectedOrders}
              onSelectPage={() => setSelected(new Map([...selected, ...(query.data?.items ?? []).map((order) => [order.id, order] as const)]))}
              onExport={() => excel.mutate(() => Promise.resolve(selectedOrders))}
              onClear={() => setSelected(new Map())}
            />
          )
        }
      />
    </div>
  )
}
