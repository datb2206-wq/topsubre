import { CaretRightIcon, CodeIcon, type Icon, PackageIcon, PlusCircleIcon, ReceiptIcon, ShieldStarIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { paddedCardClass } from '@/components/ui/card-styles'
import { paths } from '@/config/paths'
import { cn } from '@/lib/cn'

interface Shortcut {
  label: string
  to: string
  icon: Icon
  iconClassName: string
}

const shortcuts: Shortcut[] = [
  { label: 'Nạp tiền', to: paths.deposit, icon: PlusCircleIcon, iconClassName: 'bg-primary/12 text-green-600 dark:text-green-400' },
  { label: 'Lịch sử đơn hàng', to: paths.orderHistory, icon: PackageIcon, iconClassName: 'bg-blue-500/12 text-blue-600 dark:text-blue-400' },
  { label: 'Lịch sử giao dịch', to: paths.accountHistory, icon: ReceiptIcon, iconClassName: 'bg-amber-500/14 text-amber-600 dark:text-amber-400' },
  { label: 'Tài liệu API', to: paths.apiDocs, icon: CodeIcon, iconClassName: 'bg-violet-500/12 text-violet-600 dark:text-violet-400' },
]

const tips = [
  'Không chia sẻ mật khẩu và API Key.',
  'Đổi API Key nếu nghi bị lộ.',
  'Liên kết Telegram để nhận thông báo kịp thời.',
]

/** Cột phải của trang tài khoản. */
export function AccountSidebar() {
  return (
    <div className="space-y-5">
      <section className={cn(paddedCardClass, 'sm:pb-[22.5px]')}>
        <h2 className="text-base leading-[22px] font-bold text-ink">Lối tắt</h2>
        <ul className="mt-[8.5px]">
          {shortcuts.map(({ label, to, icon: ShortcutIcon, iconClassName }) => (
            <li key={to}>
              <Link to={to} className="group flex items-center gap-3 py-[9px] text-[15px] font-semibold text-ink transition-colors hover:text-primary-ink">
                <span aria-hidden className={cn('grid size-10 shrink-0 place-items-center rounded-xl', iconClassName)}>
                  <ShortcutIcon size={20} weight="duotone" />
                </span>
                <span className="flex-1">{label}</span>
                <CaretRightIcon size={16} weight="bold" aria-hidden className="text-ink-3/55 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className={cn(paddedCardClass, 'sm:pb-[23px]')}>
        <h2 className="flex items-center gap-2 pt-px text-base leading-[18px] font-bold text-ink">
          <ShieldStarIcon size={18} weight="duotone" aria-hidden className="text-primary" />
          Giữ tài khoản an toàn
        </h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-[18px] text-sm leading-[23px] font-normal text-ink-3">
          {tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
