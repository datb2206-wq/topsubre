import { ChartLineUpIcon, type Icon, ShoppingCartIcon, UserPlusIcon } from '@phosphor-icons/react'
import { type CSSProperties, useEffect } from 'react'
import { Skeleton } from '@/components/ui/Skeleton'
import { useCountUp } from '@/hooks/use-count-up'
import { cn } from '@/lib/cn'
import { formatMoney, formatNumber } from '@/lib/format'
import type { AdminOverview, PeriodStats, StatPeriod } from '@/types'

/** Chữ trắng nằm trên nền này nên đầu nhạt nhất cũng phải đủ đậm. */
const cards: Array<{ period: StatPeriod; label: string; className: string }> = [
  { period: 'today', label: 'Hôm nay', className: 'from-[#5b58e4] to-[#3730a3]' },
  { period: 'week', label: 'Tuần này', className: 'from-[#2563eb] to-[#1e40af]' },
  { period: 'month', label: 'Tháng này', className: 'from-[#047857] to-[#064e3b]' },
  { period: 'all', label: 'Từ trước tới nay', className: 'from-[#c2410c] to-[#7c2d12]' },
]

const rows: Array<{ label: string; icon: Icon; valueOf: (stats: PeriodStats) => string }> = [
  { label: 'Lợi nhuận', icon: ChartLineUpIcon, valueOf: (stats) => formatMoney(stats.profit) },
  { label: 'Đơn hàng', icon: ShoppingCartIcon, valueOf: (stats) => formatNumber(stats.orders) },
  { label: 'Thành viên mới', icon: UserPlusIcon, valueOf: (stats) => formatNumber(stats.newUsers) },
]

let hasCounted = false

/** Mới mở thì số chạy từ 0 lên, sau đó chỉ chạy khi số thay đổi. */
function Revenue({ value }: { value: number }) {
  const shown = useCountUp(value, hasCounted ? value : 0)
  useEffect(() => {
    hasCounted = true
  }, [])
  return formatMoney(shown)
}

/** Bốn thẻ doanh thu theo khoảng thời gian. */
export function PeriodCards({ periods }: { periods?: AdminOverview['periods'] }) {
  return (
    <section aria-label="Kết quả kinh doanh" className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      {cards.map(({ period, label, className }, index) => {
        const stats = periods?.[period]
        if (!stats) return <Skeleton key={period} className="h-[214px] rounded-[20px]" />
        return (
          <div
            key={period}
            style={{ '--shine-delay': `${1 + index * 0.25}s`, '--glint': 'rgb(255 255 255 / 0.16)' } as CSSProperties}
            className={cn('relative shine overflow-hidden rounded-[20px] bg-linear-135 p-5 text-white shadow-[var(--card-shadow)]', className)}
          >
            <span aria-hidden className="absolute -top-10 -right-10 size-32 rounded-full bg-white/8" />
            <h2 className="text-sm font-semibold">{label}</h2>
            <p className="mt-3 text-[13px] font-normal">Doanh thu</p>
            <p className="text-[26px] leading-9 font-bold tracking-tight">
              <Revenue value={stats.revenue} />
            </p>
            <dl className="mt-3 space-y-1.5 border-t border-white/20 pt-3 text-[13px]">
              {rows.map(({ label: rowLabel, icon: RowIcon, valueOf }) => (
                <div key={rowLabel} className="flex items-center gap-2">
                  <RowIcon size={15} aria-hidden />
                  <dt className="flex-1 font-normal">{rowLabel}</dt>
                  <dd className="font-semibold">{valueOf(stats)}</dd>
                </div>
              ))}
            </dl>
          </div>
        )
      })}
    </section>
  )
}
