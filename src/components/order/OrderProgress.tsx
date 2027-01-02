import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import type { Order, OrderStatus } from '@/types'

const colors: Record<OrderStatus, { bar: string; text: string }> = {
  running: { bar: 'bg-blue-500', text: 'text-blue-700 dark:text-blue-300' },
  completed: { bar: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-400' },
  cancelled: { bar: 'bg-ink-3', text: 'text-ink-3' },
  error: { bar: 'bg-red-500', text: 'text-red-700 dark:text-red-400' },
}

const percentOf = (order: Order) => Math.min(100, Math.round((order.delivered / order.quantity) * 100))

export function OrderProgressBar({ order, className }: { order: Order; className?: string }) {
  const percent = percentOf(order)
  return (
    <div
      role="progressbar"
      aria-label={`Tiến độ đơn #${order.id}`}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn('h-[5px] overflow-hidden rounded-full bg-ink-3/15', className)}
    >
      <div
        className={cn(
          'h-full origin-left animate-grow rounded-full transition-[width] duration-700',
          colors[order.status].bar,
          order.status === 'running' && 'relative shine overflow-hidden [--glint:rgb(255_255_255/0.85)] [--shine-motion:shine-often]',
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}

/** Số đã chạy trên số đã đặt, ví dụ 500/500 100%. */
export function OrderCount({ order }: { order: Order }) {
  return (
    <span className="text-[13px] font-normal whitespace-nowrap text-ink-3">
      <b className="font-semibold text-ink">{formatNumber(order.delivered)}</b>/{formatNumber(order.quantity)}
      <b className={cn('ml-1.5 font-semibold', colors[order.status].text)}>{percentOf(order)}%</b>
    </span>
  )
}
