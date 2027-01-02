import { DeviceMobileIcon, type Icon, KeyIcon, ShieldCheckIcon, TelegramLogoIcon, UserIcon } from '@phosphor-icons/react'
import { type ComponentType, useLayoutEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router'
import { paddedCardClass } from '@/components/ui/card-styles'
import { useTelegram } from '@/hooks/use-account'
import { PASSWORD_MIN_LENGTH } from '@/lib/account-rules'
import { cn } from '@/lib/cn'
import type { User } from '@/types'
import { ApiKeyPanel } from './ApiKeyPanel'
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
    description: `Dùng mật khẩu từ ${PASSWORD_MIN_LENGTH} ký tự, không trùng với trang khác.`,
    Panel: ChangePasswordForm,
  },
  {
    slug: 'api-key',
    label: 'API Key',
    icon: KeyIcon,
    title: 'API Key',
    description: 'Dùng để gọi API đặt đơn. Không chia sẻ cho người khác.',
    Panel: ApiKeyPanel,
  },
  {
    slug: 'telegram',
    label: 'Telegram',
    icon: TelegramLogoIcon,
    title: 'Liên kết Telegram',
    description: 'Nhận thông báo về đơn hàng và tài khoản qua Telegram.',
    Panel: TelegramPanel,
  },
  {
    slug: 'bao-mat-2-lop',
    label: 'Bảo mật 2 lớp',
    icon: DeviceMobileIcon,
    title: 'Bảo mật 2 lớp',
    description:
      'Khi bật, đăng nhập, đổi mật khẩu và đổi API key cần thêm mã 6 số từ ứng dụng xác thực (Google Authenticator, Microsoft Authenticator, Authy...).',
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
  const navRef = useRef<HTMLElement>(null)
  const current = tabs.find((tab) => tab.slug === params.get('tab')) ?? tabs[0]

  // Trên điện thoại hàng tab dài hơn màn hình, nên cuộn ngang tới tab đang mở.
  useLayoutEffect(() => {
    const nav = navRef.current
    const link = nav?.querySelector<HTMLElement>('[aria-current]')
    if (nav && link) nav.scrollLeft = link.offsetLeft + (link.offsetWidth - nav.clientWidth) / 2
  }, [current])

  if (!current) return null
  // Chấm đỏ nhắc khách liên kết Telegram.
  const needsAttention = (tab: Tab) => tab.slug === 'telegram' && telegram?.username === null

  return (
    // Đổi --line cho các phần bên trong, vì ô nhập ở trang này có viền đậm hơn các trang khác.
    <section className={cn(paddedCardClass, 'min-w-0 [--input-x:0.875rem] *:[--line:var(--line-strong)] [&_label]:mb-[7px]')}>
      <nav
        ref={navRef}
        aria-label="Cài đặt tài khoản"
        className="relative -mt-1.5 flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none]"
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
                'relative flex h-[43px] shrink-0 items-center gap-2 rounded-lg px-3.5 pb-[3px] text-[15px] font-semibold whitespace-nowrap -outline-offset-2 transition-colors',
                isCurrent
                  ? 'text-primary-ink after:absolute after:inset-x-2.5 after:bottom-0 after:h-px after:bg-primary'
                  : 'text-ink-2/90 hover:text-primary-ink',
              )}
            >
              <tab.icon size={18} weight="duotone" aria-hidden />
              {tab.label}
              {needsAttention(tab) && (
                <span className="size-[7px] rounded-full bg-red-500">
                  <span className="sr-only">Chưa liên kết</span>
                </span>
              )}
            </Link>
          )
        })}
      </nav>
      <h2 className="mt-[23px] text-lg leading-6 font-bold text-ink">{current.title}</h2>
      <p className="mt-0.5 mb-[21.5px] text-sm leading-5 font-normal text-ink-3">{current.description}</p>
      <current.Panel key={current.slug} user={user} />
    </section>
  )
}
