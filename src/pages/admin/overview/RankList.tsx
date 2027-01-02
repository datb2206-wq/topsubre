import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/ui/States'
import { formatMoney, formatNumber } from '@/lib/format'

export interface RankItem {
  id: number
  name: string
  icon: ReactNode
  to: string
  orders: number
  revenue: number
}

/** Bảng xếp hạng theo doanh thu, vạch phía dưới cho thấy chênh nhau bao nhiêu. */
export function RankList({ items }: { items: RankItem[] }) {
  const top = items[0]?.revenue || 1
  if (items.length === 0) return <EmptyState title="Chưa có đơn nào trong thời gian này" />
  return (
    <ol className="space-y-1">
      {items.map((item) => (
        <li key={item.id}>
          <Link to={item.to} className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-primary/5">
            {item.icon}
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline gap-3 text-sm">
                <span className="min-w-0 flex-1 truncate font-semibold text-ink">{item.name}</span>
                <span className="font-semibold whitespace-nowrap text-ink tabular-nums">{formatMoney(item.revenue)}</span>
              </span>
              <span className="mt-1.5 flex items-center gap-3">
                <span aria-hidden className="h-1.5 flex-1">
                  <span className="block h-full min-w-1 rounded-r-full bg-strong dark:bg-primary" style={{ width: `${(item.revenue / top) * 100}%` }} />
                </span>
                <span className="w-16 text-right text-xs font-normal text-ink-3 tabular-nums">{formatNumber(item.orders)} đơn</span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  )
}
