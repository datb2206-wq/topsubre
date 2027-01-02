import { ShoppingCartSimpleIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { DetailGrid, type DetailGridItem } from '@/components/list/DetailGrid'
import { Money, UnitPrice } from '@/components/shared/Money'
import { buttonClass } from '@/components/ui/button-styles'
import { CopyButton } from '@/components/ui/CopyButton'
import { orderSourceLabels, reactionLabels } from '@/config/labels'
import { paths } from '@/config/paths'
import { formatDateTime, formatNumber } from '@/lib/format'
import type { Order } from '@/types'

function BuyAgainLink({ order }: { order: Order }) {
  return (
    <Link
      to={`${paths.order(order.platform.slug, order.category.slug)}?server=${order.server.id}`}
      className={buttonClass({ variant: 'outline', size: 'sm' })}
    >
      <ShoppingCartSimpleIcon size={16} aria-hidden />
      Mua lại dịch vụ này
    </Link>
  )
}

interface OrderDetailProps {
  order: Order
  /** Các mục đứng đầu, chỉ có trong khu quản trị. */
  extraItems?: DetailGridItem[]
  /** Thay cho nút mua lại. */
  actions?: ReactNode
}

/** Phần mở ra khi bấm vào một đơn. */
export function OrderDetail({ order, extraItems = [], actions = <BuyAgainLink order={order} /> }: OrderDetailProps) {
  return (
    <>
      {order.errorMessage && (
        <p className="mb-4 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">{order.errorMessage}</p>
      )}
      <DetailGrid
        items={[
          ...extraItems,
          { label: 'Dịch vụ', value: `${order.platform.name} - ${order.category.name}` },
          { label: 'Server', value: `${order.server.id} - ${order.server.name}` },
          {
            label: 'Link / ID',
            isWide: true,
            value: (
              <span className="flex items-start gap-2">
                <span className="min-w-0 break-all">{order.link}</span>
                <CopyButton look="inline" value={order.link} label="link" className="mt-0.5" />
              </span>
            ),
          },
          { label: 'Số ban đầu', value: formatNumber(order.startCount) },
          { label: 'Đơn giá', value: <UnitPrice rate={order.rate} isPerMinute={order.minutes !== null} /> },
          order.reaction !== null && { label: 'Cảm xúc', value: reactionLabels[order.reaction] },
          order.minutes !== null && { label: 'Thời gian xem', value: `${order.minutes} phút` },
          order.refunded > 0 && { label: 'Đã hoàn tiền', value: <Money value={order.refunded} /> },
          { label: 'Đặt qua', value: orderSourceLabels[order.source] },
          { label: 'Ngày tạo', value: formatDateTime(order.createdAt) },
          { label: 'Cập nhật', value: formatDateTime(order.updatedAt) },
          order.note !== null && { label: 'Ghi chú', isWide: true, value: order.note },
        ]}
      />
      {order.comments.length > 0 && (
        <div className="mt-4 text-sm">
          <h3 className="mb-2 text-[13px] text-ink-3">Nội dung bình luận</h3>
          <ol className="max-h-40 list-decimal space-y-1 overflow-y-auto rounded-lg border border-line bg-surface py-3 pr-4 pl-9 text-ink">
            {order.comments.map((comment, index) => (
              <li key={index}>{comment}</li>
            ))}
          </ol>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2.5">{actions}</div>
    </>
  )
}
