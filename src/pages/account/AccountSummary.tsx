import { ArrowCircleDownIcon, CalendarBlankIcon, type Icon, PlusCircleIcon, ShoppingCartIcon, WalletIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { Avatar } from '@/components/shared/Avatar'
import { Money } from '@/components/shared/Money'
import { pingClass } from '@/components/ui/Badge'
import { buttonClass } from '@/components/ui/button-styles'
import { paddedCardClass } from '@/components/ui/card-styles'
import { userStatusLabels } from '@/config/labels'
import { paths } from '@/config/paths'
import { cn } from '@/lib/cn'
import { formatDate, formatRelativeTime } from '@/lib/format'
import type { User } from '@/types'

interface Tile {
  key: 'balance' | 'totalDeposit' | 'totalSpent'
  label: string
  icon: Icon
  iconClassName: string
}

const tiles: Tile[] = [
  { key: 'balance', label: 'Số dư hiện tại', icon: WalletIcon, iconClassName: 'bg-primary/12 text-green-600 dark:text-green-400' },
  { key: 'totalDeposit', label: 'Tổng đã nạp', icon: ArrowCircleDownIcon, iconClassName: 'bg-blue-500/12 text-blue-600 dark:text-blue-400' },
  { key: 'totalSpent', label: 'Đã sử dụng', icon: ShoppingCartIcon, iconClassName: 'bg-amber-500/14 text-amber-600 dark:text-amber-400' },
]

/** Khung đầu trang tài khoản: tên, trạng thái và các con số chính. */
export function AccountSummary({ user }: { user: User }) {
  const { label, tone } = userStatusLabels[user.status]
  const isActive = tone === 'success'
  return (
    <section className={cn(paddedCardClass, 'sm:pb-[23px]')}>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar username={user.username} size={64} fontSize={22} className="rounded-2xl bg-primary/12 text-primary-ink" />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[22px] leading-[26px] font-bold text-ink">{user.username}</h1>
          <div className="mt-[7px] flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span
              className={cn(
                'inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold',
                isActive ? 'bg-primary/12 text-green-700 dark:text-green-400' : 'bg-red-500/10 text-red-700 dark:text-red-300',
              )}
            >
              <span aria-hidden className={cn('size-2 rounded-full bg-current', isActive && pingClass)} />
              {label}
            </span>
            <time
              dateTime={user.createdAt}
              title={formatDate(user.createdAt)}
              className="inline-flex items-center gap-2 pb-0.5 text-sm font-normal text-ink-3"
            >
              <CalendarBlankIcon size={14} aria-hidden />
              Tham gia {formatRelativeTime(user.createdAt)}
            </time>
          </div>
        </div>
        <Link to={paths.deposit} className={buttonClass({ variant: 'strong', size: 'form', className: 'relative shine overflow-hidden max-sm:w-full' })}>
          <PlusCircleIcon size={16} weight="bold" aria-hidden />
          Nạp tiền
        </Link>
      </div>
      <dl className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
        {tiles.map(({ key, label: tileLabel, icon: TileIcon, iconClassName }) => (
          <div key={key} className="flex min-h-[77px] items-center gap-3 rounded-xl bg-fill px-4 py-3">
            <span aria-hidden className={cn('grid size-10 shrink-0 place-items-center rounded-xl', iconClassName)}>
              <TileIcon size={20} weight="duotone" />
            </span>
            <div className="min-w-0">
              <dt className="text-[13px] leading-5 font-normal text-ink-3">{tileLabel}</dt>
              <dd className="mt-[3px] text-lg leading-7 font-bold break-words text-ink">
                <Money value={user[key]} />
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  )
}
