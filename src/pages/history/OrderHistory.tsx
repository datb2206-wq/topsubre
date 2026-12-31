import { EyeIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { type Column, DataTable, fluidColumn } from '@/components/shared/DataTable'
import { Money } from '@/components/shared/Money'
import { PlatformIcon } from '@/components/shared/PlatformIcon'
import { StatusBadge } from '@/components/ui/Badge'
import { SearchInput } from '@/components/ui/SearchInput'
import { orderStatusLabels } from '@/config/labels'
import { useOrders } from '@/hooks/use-orders'
import { usePageParam } from '@/hooks/use-page-param'
import { cn } from '@/lib/cn'
import { formatDateTime } from '@/lib/format'
import type { Order, OrderStatus } from '@/types'
import { OrderDetailModal } from './OrderDetailModal'
import { OrderLink } from './OrderLink'
import { OrderProgress } from './OrderProgress'
import { useOrderFilters } from './use-order-filters'

const statusTabs: Array<{ status: OrderStatus | undefined; label: string }> = [
  { status: undefined, label: 'Tất cả' },
  { status: 'running', label: orderStatusLabels.running.label },
  { status: 'completed', label: orderStatusLabels.completed.label },
  { status: 'cancelled', label: orderStatusLabels.cancelled.label },
  { status: 'error', label: orderStatusLabels.error.label },
]

function OrderPrice({ order }: { order: Order }) {
  return (
    <>
      <span className="font-semibold whitespace-nowrap text-ink">
        <Money value={order.total} />
      </span>
      {order.refunded > 0 && (
        <span className="block text-xs whitespace-nowrap text-ink-3">
          Hoàn <Money value={order.refunded} />
        </span>
      )}
    </>
  )
}

/** Danh sách đơn kèm bộ lọc. Truyền categoryId để chỉ xem đơn của một dịch vụ. */
export function OrderHistory({ categoryId }: { categoryId?: number }) {
  const { status, search, setStatus, setSearch } = useOrderFilters()
  const [page, setPage] = usePageParam()
  const query = useOrders({ status, search: search.trim(), categoryId, page })
  // Giữ đơn vừa xem khi đóng, để hộp thoại không bị trống trong lúc mờ dần.
  const [selected, setSelected] = useState<Order | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  function openDetail(order: Order) {
    setSelected(order)
    setIsDetailOpen(true)
  }

  const detailButton = (order: Order) => (
    <button
      type="button"
      onClick={() => openDetail(order)}
      aria-label={`Xem chi tiết đơn ${order.code}`}
      className="inline-grid size-9 cursor-pointer place-items-center rounded-lg bg-primary/10 text-primary-ink transition-colors hover:bg-primary hover:text-white"
    >
      <EyeIcon size={18} aria-hidden />
    </button>
  )

  const columns: Column<Order>[] = [
    {
      header: 'Mã đơn',
      cell: (order) => (
        <>
          <span className="font-semibold text-ink">{order.code}</span>
          <time dateTime={order.createdAt} className="block text-xs whitespace-nowrap text-ink-3">
            {formatDateTime(order.createdAt)}
          </time>
        </>
      ),
    },
    {
      header: 'Dịch vụ / Link',
      className: fluidColumn,
      cell: (order) => (
        <div className="flex items-center gap-3">
          <PlatformIcon slug={order.platform.slug} size={34} />
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">
              {order.category.name}
              <span className="ml-2 rounded bg-ink-3/10 px-1.5 py-0.5 text-[11px] text-ink-3" title={order.server.name}>
                Server {order.server.id}
              </span>
            </p>
            <OrderLink link={order.link} />
          </div>
        </div>
      ),
    },
    { header: 'Tiến độ', cell: (order) => <OrderProgress order={order} />, className: 'min-w-40' },
    { header: 'Thành tiền', cell: (order) => <OrderPrice order={order} /> },
    { header: 'Trạng thái', cell: (order) => <StatusBadge status={orderStatusLabels[order.status]} /> },
    { header: 'Chi tiết', cell: detailButton, className: 'text-center' },
  ]

  return (
    <>
      <div className="mb-4 flex gap-3 max-xl:flex-col xl:items-center xl:justify-between">
        <div role="group" aria-label="Lọc theo trạng thái" className="flex flex-wrap gap-2">
          {statusTabs.map((tab) => {
            const isActive = tab.status === status
            const count = query.data?.counts[tab.status ?? 'all']
            return (
              <button
                key={tab.label}
                type="button"
                aria-pressed={isActive}
                onClick={() => setStatus(tab.status)}
                className={cn(
                  'inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 text-[13px] font-semibold transition-colors',
                  isActive ? 'bg-primary text-white' : 'bg-ink-3/8 text-ink-2 hover:bg-primary/15 hover:text-primary-ink',
                )}
              >
                {tab.label}
                {count !== undefined && (
                  <span className={cn('rounded-full px-1.5 py-0.5 text-[11px] leading-none', isActive ? 'bg-white/25' : 'bg-ink-3/12')}>
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
        <SearchInput value={search} onSearch={setSearch} placeholder="Tìm theo mã đơn hoặc link" className="xl:w-72" />
      </div>

      <DataTable
        query={query}
        columns={columns}
        unit="đơn"
        emptyTitle={search || status ? 'Không có đơn nào khớp bộ lọc' : 'Chưa có đơn hàng nào'}
        onPageChange={setPage}
        renderCard={(order) => (
          <>
            <div className="flex items-start gap-3">
              <PlatformIcon slug={order.platform.slug} size={36} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">{order.category.name}</p>
                  <StatusBadge status={orderStatusLabels[order.status]} />
                </div>
                <p className="text-xs text-ink-3">
                  {order.code} · {formatDateTime(order.createdAt)}
                </p>
              </div>
            </div>
            <div className="mt-3">
              <OrderLink link={order.link} />
            </div>
            <div className="mt-3">
              <OrderProgress order={order} />
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-line/70 pt-3 text-sm">
              <div>
                <OrderPrice order={order} />
              </div>
              {detailButton(order)}
            </div>
          </>
        )}
      />

      <OrderDetailModal order={selected} isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} />
    </>
  )
}
