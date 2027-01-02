import { GlobeIcon, PlugsConnectedIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { CodeBadge } from '@/components/list/CodeBadge'
import { ExcelButton, FilterBar, FilterSearch, FilterSelect, PeriodFilter, RefreshButton, SortFilter } from '@/components/list/FilterBar'
import { RecordList } from '@/components/list/RecordList'
import { type Column, fluidColumn } from '@/components/list/RecordTable'
import { MetaLine, type RowContent } from '@/components/list/RowLayout'
import { Money } from '@/components/shared/Money'
import { PlatformIcon } from '@/components/shared/PlatformIcon'
import { StatusBadge } from '@/components/ui/Badge'
import { CopyButton } from '@/components/ui/CopyButton'
import { orderStatusOptions } from '@/config/filters'
import { orderSourceLabels, orderStatusLabels } from '@/config/labels'
import { useCatalog } from '@/hooks/use-catalog'
import { useExcelExport } from '@/hooks/use-excel-export'
import { useListParams } from '@/hooks/use-list-params'
import { useOrders } from '@/hooks/use-orders'
import { fetchAll } from '@/lib/fetch-all'
import { formatDateTime, formatTime } from '@/lib/format'
import { orderService } from '@/services/orders'
import type { Order, OrderQuery, OrderSource, OrderStatus } from '@/types'
import { orderSheet } from './order-sheet'
import { OrderDetail } from './OrderDetail'
import { OrderLink } from './OrderLink'
import { OrderCount, OrderProgressBar } from './OrderProgress'
import { SelectionBar } from './SelectionBar'

const PAGE_SIZES = [12, 24, 48, 96]

const sourceIcons = { web: GlobeIcon, api: PlugsConnectedIcon }

const isOrderStatus = (value: string): value is OrderStatus => Object.hasOwn(orderStatusLabels, value)

function OrderCode({ code }: { code: string }) {
  return (
    <CodeBadge>
      {code}
      <CopyButton look="inline" value={code} label="mã đơn" />
    </CodeBadge>
  )
}

function OrderSourceLabel({ source }: { source: OrderSource }) {
  const SourceIcon = sourceIcons[source]
  return (
    <>
      <SourceIcon size={13} aria-hidden />
      {orderSourceLabels[source]}
    </>
  )
}

/** Danh sách đơn kèm bộ lọc. Truyền categoryId để chỉ xem đơn của một dịch vụ. */
export function OrderHistory({ categoryId }: { categoryId?: number }) {
  const list = useListParams(PAGE_SIZES)
  const { data: platforms } = useCatalog()
  const [selected, setSelected] = useState<ReadonlyMap<number, Order>>(new Map())
  const excel = useExcelExport({ fileName: 'don-hang', sheetName: 'Đơn hàng', columns: orderSheet })

  const status = list.get('trang-thai')
  const orderQuery: OrderQuery = {
    ...list.query,
    status: isOrderStatus(status) ? status : undefined,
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

  const renderRow = (order: Order): RowContent => ({
    icon: orderStatusLabels[order.status].icon,
    tone: orderStatusLabels[order.status].tone,
    isLive: orderStatusLabels[order.status].isLive,
    title: (
      <span className="flex flex-wrap items-center gap-x-[7px]">
        {checkbox(order)}
        Đơn #{order.id}
        <span className="text-[13px] font-medium text-ink-3">{order.category.name}</span>
      </span>
    ),
    meta: (
      <MetaLine isSingleLine>
        <OrderCode code={order.code} />
        <OrderLink link={order.link} />
        <OrderSourceLabel source={order.source} />
        <time dateTime={order.createdAt}>{formatTime(order.createdAt)}</time>
      </MetaLine>
    ),
    side: (
      <>
        {/* Khung vừa thì thanh tiến độ nằm dưới số lượng, khung rộng thì nằm ngang hàng. */}
        <div className="contents @4xl/rows:ml-5 @4xl/rows:flex @4xl/rows:min-w-[126px] @4xl/rows:flex-col-reverse @4xl/rows:gap-1.5 @6xl/rows:grow @6xl/rows:basis-[146px] @6xl/rows:flex-row @6xl/rows:items-center">
          <OrderProgressBar order={order} className="w-full @6xl/rows:flex-1" />
          <span className="@max-md/rows:w-full @4xl/rows:text-right @6xl/rows:min-w-[146px] @6xl/rows:pl-5">
            <OrderCount order={order} />
          </span>
        </div>
        <span className="text-[15px] font-bold whitespace-nowrap text-ink @4xl/rows:min-w-[124px] @4xl/rows:pl-4 @4xl/rows:text-right">
          <Money value={order.total} />
        </span>
        <span className="@max-4xl/rows:ml-auto @4xl/rows:flex @4xl/rows:w-[143px] @4xl/rows:justify-end">
          <StatusBadge status={orderStatusLabels[order.status]} />
        </span>
      </>
    ),
  })

  const columns: Column<Order>[] = [
    {
      header: 'Đơn hàng',
      cell: (order) => (
        <span className="flex items-center gap-2.5">
          {checkbox(order)}
          <span>
            <span className="block font-semibold text-ink">#{order.id}</span>
            <span className="mt-0.5 -ml-1.5 block">
              <OrderCode code={order.code} />
            </span>
          </span>
        </span>
      ),
    },
    {
      header: 'Dịch vụ',
      className: fluidColumn,
      cell: (order) => (
        <span className="flex items-center gap-3">
          <PlatformIcon slug={order.platform.slug} size={32} />
          <span className="min-w-0">
            <span className="block truncate font-semibold text-ink">{order.category.name}</span>
            <span className="flex text-[13px] font-normal text-ink-3">
              <OrderLink link={order.link} />
            </span>
          </span>
        </span>
      ),
    },
    {
      header: 'Tiến độ',
      cell: (order) => (
        <>
          <OrderCount order={order} />
          <OrderProgressBar order={order} className="mt-1.5" />
        </>
      ),
    },
    {
      header: 'Thành tiền',
      className: 'text-right',
      cell: (order) => (
        <span className="font-bold whitespace-nowrap text-ink">
          <Money value={order.total} />
        </span>
      ),
    },
    { header: 'Trạng thái', cell: (order) => <StatusBadge status={orderStatusLabels[order.status]} /> },
    { header: 'Ngày tạo', cell: (order) => <span className="text-[13px] font-normal whitespace-nowrap">{formatDateTime(order.createdAt)}</span> },
  ]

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
        renderRow={renderRow}
        renderDetail={(order) => <OrderDetail order={order} />}
        getLabel={(order) => `đơn #${order.id}`}
        columns={columns}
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
