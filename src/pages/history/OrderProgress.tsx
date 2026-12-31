import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import type { Order, OrderStatus } from '@/types'

const barColors: Record<OrderStatus, string> = {
  running: 'bg-blue-500',
  completed: 'bg-emerald-500',
  cancelled: 'bg-ink-3',
  error: 'bg-red-500',
}

/** Số đã chạy trên tổng số, kèm thanh tiến độ. */
export function OrderProgress({ order }: { order: Order }) {
  const percent = Math.min(100, Math.round((order.delivered / order.quantity) * 100))
  return (
    <div>
      <div className="flex justify-between gap-3 text-[13px]">
        <span className="font-semibold whitespace-nowrap text-ink">
          {formatNumber(order.delivered)} / {formatNumber(order.quantity)}
        </span>
        <span className="text-ink-3">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={`Tiến độ đơn ${order.code}`}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-3/15"
      >
        <div className={cn('h-full rounded-full', barColors[order.status])} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
