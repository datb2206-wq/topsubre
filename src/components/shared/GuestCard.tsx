import { LockIcon } from '@phosphor-icons/react'
import { Link, useLocation } from 'react-router'
import { buttonClass } from '@/components/ui/button-styles'
import { paths } from '@/config/paths'
import { cn } from '@/lib/cn'

interface GuestCardProps {
  title?: string
  description?: string
  className?: string
}

/** Thẻ mời đăng nhập, thay cho nội dung cần tài khoản. */
export function GuestCard({
  title = 'Đăng nhập để sử dụng',
  description = 'Trang này cần có tài khoản. Đăng nhập hoặc đăng ký miễn phí để tiếp tục.',
  className = 'mx-auto my-6 max-w-[440px]',
}: GuestCardProps) {
  const location = useLocation()
  const state = { from: location.pathname + location.search }
  return (
    <section
      className={cn('w-full rounded-lg border border-line bg-surface px-6 py-7 text-center shadow-[var(--card-shadow)]', className)}
    >
      <span className="mx-auto grid size-[52px] place-items-center rounded-full bg-accent/12 text-accent dark:text-primary-ink">
        <LockIcon size={26} weight="bold" aria-hidden />
      </span>
      <h2 className="mt-3 text-lg font-semibold text-ink">{title}</h2>
      <p className="mt-1.5 text-sm leading-relaxed font-normal text-ink-3">{description}</p>
      <div className="mt-5 flex justify-center gap-2.5 max-sm:flex-col">
        <Link to={paths.login} state={state} className={buttonClass({ variant: 'accent', className: 'sm:w-30' })}>
          Đăng nhập
        </Link>
        <Link to={paths.register} state={state} className={buttonClass({ variant: 'outline', className: 'sm:w-30' })}>
          Đăng ký
        </Link>
      </div>
    </section>
  )
}
