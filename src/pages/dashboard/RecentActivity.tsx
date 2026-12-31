import { PulseIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { Money } from '@/components/shared/Money'
import { Card } from '@/components/ui/Card'
import { SkeletonRows } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { paths } from '@/config/paths'
import { amountClass, transactionTypes } from '@/config/transactions'
import { useTransactions } from '@/hooks/use-payments'
import { cn } from '@/lib/cn'
import { formatRelativeTime } from '@/lib/format'

const ROWS = 6

export function RecentActivity() {
  const { data, isError, refetch } = useTransactions({ page: 1, pageSize: ROWS })
  return (
    <Card
      title="Hoạt động gần đây"
      icon={PulseIcon}
      extra={
        <Link to={paths.accountHistory} className="text-[13px] font-semibold text-primary-ink hover:underline">
          Xem tất cả
        </Link>
      }
      bodyClassName="p-3"
    >
      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : !data ? (
        <SkeletonRows rows={ROWS / 2} className="h-11" />
      ) : data.items.length === 0 ? (
        <EmptyState title="Chưa có hoạt động nào" />
      ) : (
        <ul className="grid gap-x-4 lg:grid-cols-2">
          {data.items.map((item) => {
            const { label, icon: TypeIcon, className } = transactionTypes[item.type]
            return (
              <li key={item.id} className="flex items-center gap-3 rounded-xl px-3 py-[7px] transition-colors hover:bg-primary/5">
                <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', className)}>
                  <TypeIcon size={20} weight="duotone" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm leading-snug font-semibold text-ink">{item.description}</p>
                  <p className="text-xs text-ink-3">
                    {label} · {formatRelativeTime(item.createdAt)}
                  </p>
                </div>
                <span className={cn('text-sm font-semibold whitespace-nowrap', amountClass(item.amount))}>
                  <Money value={item.amount} isSigned />
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
