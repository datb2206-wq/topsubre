import { CaretRightIcon } from '@phosphor-icons/react'
import { Fragment } from 'react'
import { Link } from 'react-router'
import type { NavLink } from '@/config/navigation'
import { paths } from '@/config/paths'
import { useSite } from '@/hooks/use-site'
import { cn } from '@/lib/cn'

interface BreadcrumbProps {
  /** Các cấp nằm giữa trang chủ và trang hiện tại. */
  parents?: NavLink[]
  current: string
  className?: string
  currentClassName: string
}

/** Thanh đường dẫn. Màu của các cấp cha đặt ở `className`. */
export function Breadcrumb({ parents = [], current, className, currentClassName }: BreadcrumbProps) {
  const site = useSite()
  return (
    <nav aria-label="Đường dẫn" className={cn('flex items-center gap-2.5 text-sm whitespace-nowrap', className)}>
      {[{ label: site.name, to: paths.home }, ...parents].map((parent) => (
        <Fragment key={parent.label}>
          <Link to={parent.to} className="transition-colors hover:text-primary-ink">
            {parent.label}
          </Link>
          <CaretRightIcon size={13} weight="bold" aria-hidden className="text-ink-3" />
        </Fragment>
      ))}
      <span aria-current="page" className={currentClassName}>
        {current}
      </span>
    </nav>
  )
}
