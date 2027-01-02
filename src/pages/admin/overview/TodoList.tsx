import { CheckCircleIcon, CaretRightIcon, HourglassMediumIcon, type Icon, PlugsIcon, QuestionIcon, WarningIcon, WrenchIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { ToneIcon } from '@/components/list/ToneIcon'
import type { Tone } from '@/config/labels'
import { adminPaths } from '@/config/paths'
import { formatNumber } from '@/lib/format'
import type { AdminOverview } from '@/types'
import { UNRESOLVED } from '../orders/order-filters'

const items: Array<{ key: keyof AdminOverview['todo']; label: string; icon: Icon; tone: Tone; to: string }> = [
  { key: 'errorOrders', label: 'đơn lỗi chưa hoàn tiền', icon: WarningIcon, tone: 'danger', to: `${adminPaths.orders}?trang-thai=${UNRESOLVED}` },
  {
    key: 'unmatchedTransfers',
    label: 'khoản tiền vào chưa rõ của ai',
    icon: QuestionIcon,
    tone: 'warning',
    to: `${adminPaths.deposits}?muc=ngan-hang&trang-thai=unmatched`,
  },
  { key: 'lowSuppliers', label: 'nguồn API sắp hết tiền hoặc lỗi', icon: PlugsIcon, tone: 'danger', to: adminPaths.suppliers },
  { key: 'pendingDeposits', label: 'hóa đơn chờ khách chuyển tiền', icon: HourglassMediumIcon, tone: 'info', to: `${adminPaths.deposits}?trang-thai=pending` },
  { key: 'maintenanceServers', label: 'server đang bảo trì', icon: WrenchIcon, tone: 'neutral', to: `${adminPaths.services}?trang-thai=maintenance` },
]

/** Những việc đang chờ quản trị viên, bấm vào là tới đúng danh sách đã lọc sẵn. */
export function TodoList({ todo }: { todo: AdminOverview['todo'] }) {
  const waiting = items.filter((item) => todo[item.key] > 0)
  if (waiting.length === 0) {
    return (
      <p className="flex items-center gap-2.5 soft-card px-5 py-4 text-sm text-ink-2">
        <CheckCircleIcon size={22} weight="fill" aria-hidden className="shrink-0 text-emerald-500" />
        Không có việc gì đang chờ xử lý.
      </p>
    )
  }
  return (
    <section aria-labelledby="viec-can-lam">
      <h2 id="viec-can-lam" className="mb-2.5 px-1 text-[15px] font-semibold text-ink">
        Cần xử lý
      </h2>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-3">
        {waiting.map(({ key, label, icon, tone, to }) => (
          <li key={key}>
            <Link to={to} className="group flex h-full items-center gap-3 soft-card px-4 py-3 transition-shadow hover:shadow-[var(--card-shadow-hover)]">
              <ToneIcon icon={icon} tone={tone} />
              <span className="min-w-0 flex-1 text-sm leading-snug text-ink-2">
                <b className="mr-1 text-lg font-bold text-ink">{formatNumber(todo[key])}</b>
                {label}
              </span>
              <CaretRightIcon size={16} weight="bold" aria-hidden className="shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
