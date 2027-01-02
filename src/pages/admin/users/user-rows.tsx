/** Cách hiện một thành viên trong danh sách. */
import { ProhibitIcon, ShieldStarIcon, StorefrontIcon, UserIcon } from '@phosphor-icons/react'
import { type Column, fluidColumn } from '@/components/list/RecordTable'
import { MetaLine, type RowContent } from '@/components/list/RowLayout'
import { Money } from '@/components/shared/Money'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { roleLabels, userStatusLabels } from '@/config/labels'
import { formatDate, formatNumber, formatRelativeTime } from '@/lib/format'
import type { AdminUser } from '@/types'

const roleIcons = { member: UserIcon, agency: StorefrontIcon, admin: ShieldStarIcon }

export function userRow(user: AdminUser): RowContent {
  const isLocked = user.status === 'locked'
  return {
    icon: isLocked ? ProhibitIcon : roleIcons[user.role],
    tone: isLocked ? 'danger' : user.role === 'member' ? 'info' : 'primary',
    title: (
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {user.username}
        {user.role !== 'member' && <Badge>{roleLabels[user.role]}</Badge>}
        {user.discountPercent > 0 && <Badge tone="success">Giảm {user.discountPercent}%</Badge>}
      </span>
    ),
    meta: (
      <MetaLine>
        {`ID ${user.id}`}
        <span className="break-all">{user.email}</span>
        {`${formatNumber(user.orderCount)} đơn`}
        {`Vào web ${formatRelativeTime(user.lastLoginAt).toLowerCase()}`}
      </MetaLine>
    ),
    side: (
      <>
        <span className="text-[13px] font-normal text-ink-3 @4xl/rows:min-w-[140px] @4xl/rows:text-right">
          Số dư{' '}
          <b className="text-[15px] font-bold whitespace-nowrap text-ink @4xl/rows:block">
            <Money value={user.balance} />
          </b>
        </span>
        <span className="text-[13px] font-normal text-ink-3 @4xl/rows:min-w-[150px] @4xl/rows:text-right">
          Tổng nạp{' '}
          <b className="text-[15px] font-semibold whitespace-nowrap text-ink @4xl/rows:block">
            <Money value={user.totalDeposit} />
          </b>
        </span>
        <span className="@max-4xl/rows:ml-auto @4xl/rows:flex @4xl/rows:w-[165px] @4xl/rows:justify-end">
          <StatusBadge status={userStatusLabels[user.status]} />
        </span>
      </>
    ),
  }
}

export const userColumns: Column<AdminUser>[] = [
  { header: 'ID', cell: (user) => user.id },
  {
    header: 'Tài khoản',
    className: fluidColumn,
    cell: (user) => (
      <>
        <span className="block truncate font-semibold text-ink">{user.username}</span>
        <span className="block truncate text-[13px] font-normal text-ink-3">{user.email}</span>
      </>
    ),
  },
  { header: 'Cấp bậc', cell: (user) => <span className="whitespace-nowrap">{roleLabels[user.role]}</span> },
  {
    header: 'Số dư',
    className: 'text-right',
    cell: (user) => (
      <b className="font-bold whitespace-nowrap text-ink">
        <Money value={user.balance} />
      </b>
    ),
  },
  { header: 'Tổng nạp', className: 'text-right whitespace-nowrap', cell: (user) => <Money value={user.totalDeposit} /> },
  { header: 'Đã chi', className: 'text-right whitespace-nowrap', cell: (user) => <Money value={user.totalSpent} /> },
  { header: 'Đơn', className: 'text-right', cell: (user) => formatNumber(user.orderCount) },
  { header: 'Tham gia', cell: (user) => <span className="text-[13px] font-normal whitespace-nowrap">{formatDate(user.createdAt)}</span> },
  { header: 'Trạng thái', cell: (user) => <StatusBadge status={userStatusLabels[user.status]} /> },
]
