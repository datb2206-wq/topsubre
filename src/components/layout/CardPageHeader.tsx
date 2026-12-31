import type { Icon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { usePageTitle } from '@/hooks/use-page-title'

interface CardPageHeaderProps {
  title: string
  description: string
  icon: Icon
  /** Nút bên phải tiêu đề. */
  extra?: ReactNode
}

/** Tiêu đề trang nằm trong thẻ, dùng thay cho PageHeader. */
export function CardPageHeader({ title, description, icon: TitleIcon, extra }: CardPageHeaderProps) {
  usePageTitle(title)
  return (
    <header className="flex items-start justify-between gap-x-6 gap-y-4 max-sm:flex-wrap">
      <div className="flex min-w-0 gap-[13px]">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/12 text-primary-ink">
          <TitleIcon size={22} weight="duotone" aria-hidden />
        </span>
        <div className="min-w-0">
          <h1 className="text-[22px] leading-[26px] font-bold text-ink max-sm:text-xl">{title}</h1>
          <p className="mt-1 text-sm leading-[22px] font-normal text-ink-3">{description}</p>
        </div>
      </div>
      {extra}
    </header>
  )
}
