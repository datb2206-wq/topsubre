import type { Icon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface CardProps {
  id?: string
  title: string
  icon: Icon
  iconClassName?: string
  /** Nội dung bên phải tiêu đề. */
  extra?: ReactNode
  className?: string
  bodyClassName?: string
  children: ReactNode
}

export function Card({ id, title, icon: TitleIcon, iconClassName, extra, className, bodyClassName = 'p-4', children }: CardProps) {
  return (
    <section id={id} className={cn('soft-card scroll-mt-24 overflow-hidden', className)}>
      <header className="flex items-center justify-between gap-3 border-b border-line/60 bg-linear-to-r from-green-500/6 to-transparent px-4 py-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary-ink">
            <TitleIcon size={17} weight="duotone" aria-hidden className={iconClassName} />
          </span>
          {title}
        </h2>
        {extra}
      </header>
      <div className={bodyClassName}>{children}</div>
    </section>
  )
}
