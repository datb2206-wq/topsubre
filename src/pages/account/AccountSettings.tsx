import { DeviceMobileIcon, type Icon, KeyIcon, PaperPlaneTiltIcon, ShieldCheckIcon, UserIcon } from '@phosphor-icons/react'
import type { ComponentType } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ApiKeyPanel } from '@/components/shared/ApiKeyPanel'
import { useTelegram } from '@/hooks/use-account'
import { cn } from '@/lib/cn'
import type { User } from '@/types'
import { accountCardClass } from './account-styles'
import { ChangePasswordForm } from './ChangePasswordForm'
import { ProfileInfo } from './ProfileInfo'
import { TelegramPanel } from './TelegramPanel'
import { TwoFactorPanel } from './TwoFactorPanel'

interface Tab {
  /** Giá trị trên URL (?tab=...), rỗng là mục mặc định. */
  slug: string
  label: string
  icon: Icon
  title: string
  description: string
  Panel: ComponentType<{ user: User }>
}

const tabs: Tab[] = [
  {
    slug: '',
    label: 'Bảo mật',
    icon: ShieldCheckIcon,
    title: 'Đổi mật khẩu',
    description: 'Dùng mật khẩu dài, không trùng với trang khác.',
    Panel: ChangePasswordForm,
  },
  {
    slug: 'api-key',
    label: 'API Key',
    icon: KeyIcon,
    title: 'API Key của bạn',
    description: 'Dùng để đặt đơn từ website hoặc phần mềm khác.',
    Panel: ApiKeyPanel,
  },
  {
    slug: 'telegram',
    label: 'Telegram',
    icon: PaperPlaneTiltIcon,
    title: 'Thông báo qua Telegram',
    description: 'Nhận tin khi đơn chạy xong, đơn lỗi hoặc tiền nạp đã vào.',
    Panel: TelegramPanel,
  },
  {
    slug: 'bao-mat-2-lop',
    label: 'Bảo mật 2 lớp',
    icon: DeviceMobileIcon,
    title: 'Bảo mật 2 lớp',
    description: 'Mỗi lần đăng nhập cần thêm mã 6 số trên điện thoại, nên lộ mật khẩu cũng chưa vào được tài khoản.',
    Panel: TwoFactorPanel,
  },
  {
    slug: 'ho-so',
    label: 'Hồ sơ',
    icon: UserIcon,
    title: 'Thông tin cơ bản',
    description: 'Họ tên và số điện thoại giúp hỗ trợ liên hệ với bạn khi cần.',
    Panel: ProfileInfo,
  },
]

/** Các mục cài đặt của tài khoản, mỗi mục một tab trên URL. */
export function AccountSettings({ user }: { user: User }) {
  const [params] = useSearchParams()
  const { data: telegram } = useTelegram()
  const current = tabs.find((tab) => tab.slug === params.get('tab')) ?? tabs[0]
  if (!current) return null
  // Chấm đỏ nhắc khách liên kết Telegram.
  const needsAttention = (tab: Tab) => tab.slug === 'telegram' && telegram?.username === null

  return (
    // Đổi --line cho các phần bên trong, vì ô nhập ở trang này có viền đậm hơn các trang khác.
    <section className={cn(accountCardClass, 'min-w-0 *:[--line:var(--line-strong)]')}>
      <nav
        aria-label="Cài đặt tài khoản"
        className="relative -mt-1.5 flex gap-[21px] overflow-x-auto border-b border-line px-2.5 [scrollbar-width:none] max-sm:gap-3 max-sm:px-0"
      >
        {tabs.map((tab) => {
          const isCurrent = tab === current
          return (
            <Link
              key={tab.slug}
              to={{ search: tab.slug && `?tab=${tab.slug}` }}
              replace
              preventScrollReset
              aria-current={isCurrent ? 'page' : undefined}
              className={cn(
                'flex h-11 shrink-0 items-center gap-2 border-b-2 px-1.5 text-[15px] whitespace-nowrap transition-colors',
                isCurrent ? 'border-primary text-primary-ink' : 'border-transparent text-ink-2 hover:text-primary-ink',
              )}
            >
              <tab.icon size={17} weight={isCurrent ? 'duotone' : 'regular'} aria-hidden />
              {tab.label}
              {needsAttention(tab) && (
                <span className="size-1.5 rounded-full bg-red-500">
                  <span className="sr-only">Chưa liên kết</span>
                </span>
              )}
            </Link>
          )
        })}
      </nav>
      <h2 className="mt-5 text-lg leading-6 font-bold text-ink">{current.title}</h2>
      <p className="mt-1 mb-5 text-sm leading-relaxed font-normal text-ink-3">{current.description}</p>
      <current.Panel key={current.slug} user={user} />
    </section>
  )
}
