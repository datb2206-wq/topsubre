import { CaretRightIcon } from '@phosphor-icons/react'
import { Fragment } from 'react'
import { Link } from 'react-router'
import type { NavLink } from '@/config/navigation'
import { paths } from '@/config/paths'
import { site } from '@/config/site'
import { usePageTitle } from '@/hooks/use-page-title'

interface PageHeaderProps {
  title: string
  /** Các cấp nằm giữa trang chủ và trang hiện tại. */
  parents?: NavLink[]
  /** Tên trang hiện tại trên thanh đường dẫn, mặc định là title. */
  current?: string
}

export function PageHeader({ title, parents = [], current = title }: PageHeaderProps) {
  usePageTitle(title)
  return (
    <div className="mb-5 flex items-center justify-between gap-4">
      <h1 className="text-lg font-semibold text-ink">{title}</h1>
      <nav aria-label="Đường dẫn" className="flex items-center gap-2.5 text-sm whitespace-nowrap max-md:hidden">
        {[{ label: site.name, to: paths.home }, ...parents].map((parent) => (
          <Fragment key={parent.label}>
            <Link to={parent.to} className="text-ink transition-colors hover:text-primary-ink">
              {parent.label}
            </Link>
            <CaretRightIcon size={13} weight="bold" aria-hidden className="text-ink-3" />
          </Fragment>
        ))}
        <span aria-current="page" className="text-primary-ink">
          {current}
        </span>
      </nav>
    </div>
  )
}
