/** Cách hiện một đơn hàng trong danh sách, dùng chung cho trang của khách và khu quản trị. */
import type { ReactNode } from 'react'
import { type Column, fluidColumn } from '@/components/list/RecordTable'
import { MetaLine, type RowContent } from '@/components/list/RowLayout'
import { Money } from '@/components/shared/Money'
import { PlatformIcon } from '@/components/shared/PlatformIcon'
import { StatusBadge } from '@/components/ui/Badge'
import { orderStatusLabels } from '@/config/labels'
import { formatDateTime, formatTime } from '@/lib/format'
import type { Order } from '@/types'
import { OrderCode, OrderSourceLabel } from './OrderLabels'
import { OrderLink } from './OrderLink'
import { OrderCount, OrderProgressBar } from './OrderProgress'

interface OrderRowExtras<T extends Order> {
  /** Đứng trước số đơn, ví dụ ô chọn. */
  renderBefore?: (order: T) => ReactNode
  /** Người đặt đơn. */
  renderOwner?: (order: T) => ReactNode
}

export function orderRow<T extends Order>(order: T, { renderBefore, renderOwner }: OrderRowExtras<T>): RowContent {
  const status = orderStatusLabels[order.status]
  return {
    icon: status.icon,
    tone: status.tone,
    isLive: status.isLive,
    title: (
      <span className="flex flex-wrap items-center gap-x-[7px]">
        {renderBefore?.(order)}
        Đơn #{order.id}
        <span className="text-[13px] font-medium text-ink-3">{order.category.name}</span>
      </span>
    ),
    meta: (
      <MetaLine isSingleLine>
        <OrderCode code={order.code} />
        {renderOwner?.(order)}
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
          <StatusBadge status={status} />
        </span>
      </>
    ),
  }
}

export function orderColumns<T extends Order>({ renderBefore, renderOwner }: OrderRowExtras<T>): Column<T>[] {
  return [
    {
      header: 'Đơn hàng',
      cell: (order) => (
        <span className="flex items-center gap-2.5">
          {renderBefore?.(order)}
          <span>
            <span className="block font-semibold text-ink">#{order.id}</span>
            <span className="mt-0.5 -ml-1.5 block">
              <OrderCode code={order.code} />
            </span>
          </span>
        </span>
      ),
    },
    ...(renderOwner ? [{ header: 'Khách', cell: renderOwner }] : []),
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
}
