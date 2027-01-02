import {
  ArrowCircleDownIcon,
  ArrowsLeftRightIcon,
  IdentificationCardIcon,
  ListChecksIcon,
  PackageIcon,
  ShieldCheckIcon,
  ShoppingCartIcon,
  WalletIcon,
} from '@phosphor-icons/react'
import type { ComponentType } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { AdminHeader } from '@/components/layout/AdminHeader'
import { Avatar } from '@/components/shared/Avatar'
import { Money } from '@/components/shared/Money'
import { StatTile } from '@/components/shared/StatTile'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { paddedCardClass } from '@/components/ui/card-styles'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/States'
import { type TabItem, TabNav } from '@/components/ui/TabNav'
import { roleLabels, userStatusLabels } from '@/config/labels'
import { adminPaths } from '@/config/paths'
import { useAdminUser } from '@/hooks/use-admin'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { ApiError } from '@/lib/http'
import { NotFoundPage } from '@/pages/NotFoundPage'
import type { AdminUser } from '@/types'
import { DepositList } from '../money/DepositList'
import { TransactionList } from '../money/TransactionList'
import { OrderList } from '../orders/OrderList'
import { LogList } from '../system/LogList'
import { LockNotice } from './LockNotice'
import { UserActions } from './UserActions'
import { UserProfileForm } from './UserProfileForm'
import { UserSecurity } from './UserSecurity'

const tabs: Array<TabItem & { Panel: ComponentType<{ user: AdminUser }> }> = [
  { slug: '', label: 'Hồ sơ', icon: IdentificationCardIcon, Panel: UserProfileForm },
  { slug: 'don-hang', label: 'Đơn hàng', icon: PackageIcon, Panel: ({ user }) => <OrderList userId={user.id} /> },
  { slug: 'nap-tien', label: 'Nạp tiền', icon: WalletIcon, Panel: ({ user }) => <DepositList userId={user.id} /> },
  { slug: 'bien-dong', label: 'Biến động số dư', icon: ArrowsLeftRightIcon, Panel: ({ user }) => <TransactionList userId={user.id} /> },
  { slug: 'nhat-ky', label: 'Nhật ký', icon: ListChecksIcon, Panel: ({ user }) => <LogList userId={user.id} /> },
  { slug: 'bao-mat', label: 'Bảo mật', icon: ShieldCheckIcon, Panel: UserSecurity },
]

/** Khung đầu trang: tên, trạng thái và các con số chính. */
function UserSummary({ user }: { user: AdminUser }) {
  return (
    <section className={cn(paddedCardClass, 'space-y-5')}>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar username={user.username} size={56} fontSize={20} className="rounded-2xl bg-primary/12 text-primary-ink" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-bold text-ink">{user.fullName}</p>
          <p className="text-sm font-normal break-all text-ink-3">{user.email}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <StatusBadge status={userStatusLabels[user.status]} />
            <Badge>{roleLabels[user.role]}</Badge>
            {user.discountPercent > 0 && <Badge tone="success">Giảm {user.discountPercent}%</Badge>}
          </div>
        </div>
      </div>
      {user.lock && <LockNotice lock={user.lock} />}
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Số dư" icon={WalletIcon} iconClassName="bg-primary/12 text-green-600 dark:text-green-400">
          <Money value={user.balance} />
        </StatTile>
        <StatTile label="Tổng nạp" icon={ArrowCircleDownIcon} iconClassName="bg-blue-500/12 text-blue-600 dark:text-blue-400">
          <Money value={user.totalDeposit} />
        </StatTile>
        <StatTile label="Đã chi" icon={ShoppingCartIcon} iconClassName="bg-amber-500/14 text-amber-600 dark:text-amber-400">
          <Money value={user.totalSpent} />
        </StatTile>
        <StatTile label="Đơn hàng" icon={PackageIcon} iconClassName="bg-violet-500/12 text-violet-600 dark:text-violet-400">
          {formatNumber(user.orderCount)}
        </StatTile>
      </dl>
    </section>
  )
}

export function UserPage() {
  const userId = Number(useParams().id)
  const [params] = useSearchParams()
  const { data: user, error, refetch } = useAdminUser(userId)
  const current = tabs.find((tab) => tab.slug === params.get('muc')) ?? tabs[0]

  if (error instanceof ApiError && error.status === 404) return <NotFoundPage />
  if (!user || !current) return error ? <ErrorState onRetry={() => void refetch()} /> : <PageLoader />
  return (
    <>
      <AdminHeader title={user.username} back={{ label: 'Thành viên', to: adminPaths.users }}>
        <UserActions user={user} />
      </AdminHeader>
      <UserSummary user={user} />
      <TabNav label={`Thông tin của ${user.username}`} param="muc" tabs={tabs} current={current} className="my-5" />
      <current.Panel key={`${user.id}-${current.slug}`} user={user} />
    </>
  )
}
