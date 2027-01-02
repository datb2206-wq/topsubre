import { ClockCounterClockwiseIcon, ShieldStarIcon, SignOutIcon, UserIcon, WalletIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { Avatar } from '@/components/shared/Avatar'
import { Dropdown } from '@/components/ui/Dropdown'
import { roleLabels } from '@/config/labels'
import { adminPaths, paths } from '@/config/paths'
import { useLogout } from '@/hooks/use-auth'
import { useCountUp } from '@/hooks/use-count-up'
import { useCurrency } from '@/hooks/use-currency'
import { formatMoney } from '@/lib/format'
import { toast } from '@/lib/toast'
import type { User } from '@/types'
import { MotionToggle } from './MotionToggle'

const links = [
  { label: 'Thông tin tài khoản', to: paths.account, icon: UserIcon },
  { label: 'Nạp tiền', to: paths.deposit, icon: WalletIcon },
  { label: 'Lịch sử đơn hàng', to: paths.orderHistory, icon: ClockCounterClockwiseIcon },
]

const adminLink = { label: 'Trang quản trị', to: adminPaths.overview, icon: ShieldStarIcon }

const itemClass =
  'flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors'

interface UserMenuProps {
  user: User
  /** Trong khu quản trị thì hiện vai trò thay cho số dư. */
  isAdmin?: boolean
}

export function UserMenu({ user, isAdmin = false }: UserMenuProps) {
  const logout = useLogout()
  const { currency, usdRate } = useCurrency()
  // Số dư đổi thì số trên thanh đầu trang chạy dần tới số mới.
  const shownBalance = useCountUp(user.balance)

  return (
    <Dropdown
      label={`Tài khoản ${user.username}, ${isAdmin ? roleLabels[user.role] : `số dư ${formatMoney(user.balance, currency, usdRate)}`}`}
      trigger={
        <>
          <Avatar username={user.username} />
          <span className="text-left text-xs leading-none">
            <span className="block max-w-28 truncate py-0.5 font-semibold text-ink-2">{user.username}</span>
            <span className="mt-1.5 block whitespace-nowrap text-chrome-ink/80">
              {isAdmin ? roleLabels[user.role] : formatMoney(shownBalance, currency, usdRate)}
            </span>
          </span>
        </>
      }
      triggerClassName="flex items-center gap-2 rounded-lg"
      panelClassName="w-60 p-2"
    >
      {(close) => (
        <>
          <div className="mb-1 border-b border-line/70 px-3 pt-1.5 pb-3">
            <p className="truncate text-sm font-semibold text-ink">{user.fullName}</p>
            <p className="truncate text-[13px] font-normal text-ink-3">{user.email}</p>
          </div>
          {[...(user.role === 'admin' ? [adminLink] : []), ...links].map(({ label, to, icon: LinkIcon }) => (
            <Link key={to} to={to} onClick={close} className={`${itemClass} text-ink-2 hover:bg-primary/8 hover:text-primary-ink`}>
              <LinkIcon size={18} aria-hidden />
              {label}
            </Link>
          ))}
          <MotionToggle className={`${itemClass} text-ink-2 hover:bg-primary/8 hover:text-primary-ink`} />
          <button
            type="button"
            onClick={() => {
              close()
              logout.mutate(undefined, {
                onSuccess: () => toast.success('Đã đăng xuất'),
                onError: (error) => toast.error(error.message),
              })
            }}
            className={`${itemClass} text-red-600 hover:bg-red-500/10 dark:text-red-400`}
          >
            <SignOutIcon size={18} aria-hidden />
            Đăng xuất
          </button>
        </>
      )}
    </Dropdown>
  )
}
