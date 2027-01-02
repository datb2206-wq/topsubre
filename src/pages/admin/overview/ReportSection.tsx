import { ChartBarIcon, PackageIcon, UsersIcon, WalletIcon } from '@phosphor-icons/react'
import { ColumnChart } from '@/components/chart/ColumnChart'
import { Avatar } from '@/components/shared/Avatar'
import { PlatformIcon } from '@/components/shared/PlatformIcon'
import { Card } from '@/components/ui/Card'
import { Select } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/ui/States'
import { periodLabels, pickPeriod } from '@/config/filters'
import { adminPaths } from '@/config/paths'
import { useAdminList } from '@/hooks/use-admin'
import { useUrlParams } from '@/hooks/use-url-params'
import { cn } from '@/lib/cn'
import { type Period, periodRange } from '@/lib/dates'
import { formatDate, formatDayMonth, formatMoney, formatNumber, formatWeekday } from '@/lib/format'
import { adminService } from '@/services/admin'
import type { DayStats } from '@/types'
import { RankList } from './RankList'

const PERIODS: Period[] = ['7-ngay', '30-ngay', 'thang-nay', 'thang-truoc']
const DEFAULT_PERIOD: Period = '30-ngay'

interface DayChartProps {
  title: string
  days: DayStats[]
  valueOf: (day: DayStats) => number
  noteOf?: (day: DayStats) => string
  columnClassName: string
}

/** Tổng của cả khoảng thời gian và biểu đồ từng ngày. */
function DayChart({ title, days, valueOf, noteOf, columnClassName }: DayChartProps) {
  const total = days.reduce((sum, day) => sum + valueOf(day), 0)
  return (
    <>
      <p className="text-2xl font-bold tracking-tight text-ink">{formatMoney(total)}</p>
      <p className="mb-5 text-[13px] font-normal text-ink-3">Trung bình {formatMoney(Math.round(total / Math.max(days.length, 1)))} mỗi ngày</p>
      <ColumnChart
        label={`${title} từng ngày`}
        columnClassName={columnClassName}
        columns={days.map((day) => ({
          key: day.date,
          label: formatDayMonth(day.date),
          title: `${formatWeekday(day.date)}, ${formatDayMonth(day.date)}`,
          value: valueOf(day),
          valueText: formatMoney(valueOf(day)),
          note: noteOf?.(day),
        }))}
      />
    </>
  )
}

/** Cùng số liệu với hai biểu đồ, cho ai muốn đọc số chính xác. */
function DayTable({ days }: { days: DayStats[] }) {
  return (
    <details className="group soft-card smooth-details px-5 py-3.5">
      <summary className="cursor-pointer text-sm font-semibold text-primary-ink">Xem số liệu từng ngày</summary>
      <div className="mt-3 max-h-96 overflow-auto">
        <table className="w-full text-right text-sm whitespace-nowrap tabular-nums">
          <thead className="sticky top-0 bg-surface text-[13px] text-ink-3">
            <tr>
              <th scope="col" className="py-2 pr-4 text-left font-semibold">
                Ngày
              </th>
              {['Đơn hàng', 'Doanh thu', 'Lợi nhuận', 'Tiền nạp'].map((header) => (
                <th key={header} scope="col" className="py-2 pl-4 font-semibold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.toReversed().map((day) => (
              <tr key={day.date} className="border-t border-line">
                <th scope="row" className="py-2 pr-4 text-left font-medium text-ink">
                  {formatDate(day.date)}
                </th>
                <td className="py-2 pl-4">{formatNumber(day.orders)}</td>
                <td className="py-2 pl-4">{formatMoney(day.revenue)}</td>
                <td className="py-2 pl-4">{formatMoney(day.profit)}</td>
                <td className="py-2 pl-4">{formatMoney(day.deposits)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}

/** Biểu đồ và bảng xếp hạng, tất cả theo cùng một khoảng thời gian. */
export function ReportSection() {
  const [params, setParams] = useUrlParams()
  const period = pickPeriod(params.get('thoi-gian') ?? '') ?? DEFAULT_PERIOD
  const { data, isError, isPlaceholderData, refetch } = useAdminList('report', adminService.report, periodRange(period))

  return (
    <section aria-label="Báo cáo" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <h2 className="text-[15px] font-semibold text-ink">Báo cáo</h2>
        <div className="w-40">
          <Select
            controlSize="sm"
            aria-label="Thời gian của báo cáo"
            value={period}
            onChange={(event) => setParams({ 'thoi-gian': event.target.value === DEFAULT_PERIOD ? '' : event.target.value })}
            className="font-normal"
          >
            {PERIODS.map((value) => (
              <option key={value} value={value}>
                {periodLabels[value]}
              </option>
            ))}
          </Select>
        </div>
      </div>
      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : data ? (
        <div className={cn('space-y-4 transition-opacity', isPlaceholderData && 'opacity-60')}>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <Card title="Doanh thu" icon={ChartBarIcon}>
              <DayChart
                title="Doanh thu"
                days={data.days}
                valueOf={(day) => day.revenue}
                noteOf={(day) => `${formatNumber(day.orders)} đơn, lãi ${formatMoney(day.profit)}`}
                columnClassName="bg-strong dark:bg-primary"
              />
            </Card>
            <Card title="Tiền khách nạp" icon={WalletIcon}>
              <DayChart title="Tiền khách nạp" days={data.days} valueOf={(day) => day.deposits} columnClassName="bg-emerald-600 dark:bg-emerald-500" />
            </Card>
          </div>
          <DayTable days={data.days} />
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <Card title="Dịch vụ bán chạy" icon={PackageIcon} bodyClassName="p-3">
              <RankList
                items={data.topServices.map(({ categoryId, platformSlug, ...service }) => ({
                  ...service,
                  id: categoryId,
                  icon: <PlatformIcon slug={platformSlug} size={28} />,
                  to: `${adminPaths.orders}?dich-vu=${categoryId}`,
                }))}
              />
            </Card>
            <Card title="Khách mua nhiều" icon={UsersIcon} bodyClassName="p-3">
              <RankList
                items={data.topCustomers.map(({ userId, username, ...customer }) => ({
                  ...customer,
                  id: userId,
                  name: username,
                  icon: <Avatar username={username} size={32} className="rounded-full bg-primary/12 text-primary-ink" />,
                  to: adminPaths.user(userId),
                }))}
              />
            </Card>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Skeleton className="h-[400px] rounded-2xl" />
          <Skeleton className="h-[400px] rounded-2xl" />
        </div>
      )}
    </section>
  )
}
