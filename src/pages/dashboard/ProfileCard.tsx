import {
  ArrowCounterClockwiseIcon,
  CheckCircleIcon,
  CrownSimpleIcon,
  HourglassIcon,
  type Icon,
  PencilSimpleIcon,
  ShoppingCartSimpleIcon,
  WarningCircleIcon,
  XCircleIcon,
} from '@phosphor-icons/react'
import { Link } from 'react-router'
import { Avatar } from '@/components/shared/Avatar'
import { Sparkles, type Star } from '@/components/shared/Sparkles'
import { Skeleton } from '@/components/ui/Skeleton'
import { roleLabels } from '@/config/labels'
import { paths } from '@/config/paths'
import { useAuth } from '@/hooks/use-auth'
import { useDashboard } from '@/hooks/use-content'
import { formatNumber } from '@/lib/format'
import type { DashboardSummary } from '@/types'

interface OrderTile {
  key: keyof DashboardSummary['orders']
  label: string
  icon: Icon
  color: string
  to: string
}

const tiles: OrderTile[] = [
  { key: 'all', label: 'Đơn đã mua', icon: ShoppingCartSimpleIcon, color: '#8481ff', to: paths.orderHistory },
  { key: 'running', label: 'Đơn đang chạy', icon: HourglassIcon, color: '#f59e0b', to: `${paths.orderHistory}?trang-thai=running` },
  { key: 'completed', label: 'Đơn hoàn tất', icon: CheckCircleIcon, color: '#14b8a6', to: `${paths.orderHistory}?trang-thai=completed` },
  { key: 'cancelled', label: 'Đơn hủy', icon: XCircleIcon, color: '#ef4444', to: `${paths.orderHistory}?trang-thai=cancelled` },
  { key: 'error', label: 'Đơn lỗi', icon: WarningCircleIcon, color: '#ef4444', to: `${paths.orderHistory}?trang-thai=error` },
  { key: 'refunded', label: 'Đơn hoàn tiền', icon: ArrowCounterClockwiseIcon, color: '#71717a', to: paths.accountHistory },
]

/** Rải quanh ảnh đại diện. */
const stars: Star[] = [
  { x: 22, y: 7, size: 28 },
  { x: 31, y: 21, size: 20, className: 'text-primary' },
  { x: 78, y: 5, size: 22, className: 'text-primary' },
  { x: 71, y: 18, size: 30 },
]

/** Thẻ hồ sơ ở cột phải trang chủ, kèm số đơn theo từng trạng thái. */
export function ProfileCard() {
  const { user } = useAuth()
  const { data, isError } = useDashboard()
  if (!user) return <Skeleton className="h-[472px] rounded-2xl" />

  return (
    <section aria-label="Hồ sơ" className="soft-card relative overflow-hidden p-4 pt-5 text-center">
      <div aria-hidden className="absolute inset-x-0 top-0 h-52 bg-linear-to-b from-green-500/12 to-transparent" />
      <Sparkles stars={stars} />
      <div className="relative">
        <Avatar username={user.username} size={80} className="mx-auto rounded-2xl bg-[#22c55e] text-white shadow-lg shadow-black/10" />
        <h2 className="mt-5 truncate text-lg leading-6 font-bold text-ink">{user.username}</h2>
        <p className="relative mx-auto mt-2 flex h-6 w-fit shine items-center gap-1.5 overflow-hidden rounded-full bg-primary/12 px-3 text-xs text-primary-ink [--glint:var(--glint-tint)]">
          <CrownSimpleIcon size={14} weight="fill" aria-hidden />
          {roleLabels[user.role]}
        </p>

        <ul className="mt-5 grid grid-cols-3 gap-2">
          {tiles.map(({ key, label, icon: TileIcon, color, to }) => (
            <li key={key}>
              <Link to={to} className="block rounded-xl bg-ink-3/4 px-0.5 py-2 transition-colors hover:bg-primary/10">
                <span className="mx-auto grid size-8 place-items-center rounded-full text-white" style={{ background: color }}>
                  <TileIcon size={15} weight="bold" aria-hidden />
                </span>
                <span className="mt-1 block text-lg leading-7 font-bold text-ink">
                  {data ? formatNumber(data.orders[key]) : isError ? '--' : <Skeleton className="mx-auto my-1 h-5 w-7" />}
                </span>
                <span className="block text-[11px] leading-4 text-ink-3 2xl:text-xs">{label}</span>
              </Link>
            </li>
          ))}
        </ul>

        <Link
          to={`${paths.account}?tab=ho-so`}
          className="mt-4 flex h-10 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-primary to-primary/45 text-sm font-semibold text-white transition hover:to-primary"
        >
          <PencilSimpleIcon size={17} weight="bold" aria-hidden />
          Chỉnh sửa hồ sơ
        </Link>
      </div>
    </section>
  )
}
