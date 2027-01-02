import { CaretLeftIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { NavLink } from '@/config/navigation'
import { usePageTitle } from '@/hooks/use-page-title'

interface AdminHeaderProps {
  title: string
  /** Trang danh sách chứa mục đang xem. */
  back?: NavLink
  /** Các nút bên phải, ví dụ Thêm server. */
  children?: ReactNode
}

/** Tiêu đề trang trong khu quản trị. */
export function AdminHeader({ title, back, children }: AdminHeaderProps) {
  usePageTitle(title)
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <div className="min-w-0">
        {back && (
          <Link to={back.to} className="mb-1 flex w-fit items-center gap-1 text-[13px] text-ink-3 transition-colors hover:text-primary-ink">
            <CaretLeftIcon size={13} weight="bold" aria-hidden />
            {back.label}
          </Link>
        )}
        <h1 className="truncate text-lg font-semibold text-ink">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap gap-2.5">{children}</div>}
    </div>
  )
}
