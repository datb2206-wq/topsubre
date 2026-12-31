import type { NavLink } from '@/config/navigation'
import { usePageTitle } from '@/hooks/use-page-title'
import { Breadcrumb } from './Breadcrumb'

interface PageHeaderProps {
  title: string
  /** Các cấp nằm giữa trang chủ và trang hiện tại. */
  parents?: NavLink[]
  /** Tên trang hiện tại trên thanh đường dẫn, mặc định là title. */
  current?: string
}

export function PageHeader({ title, parents, current = title }: PageHeaderProps) {
  usePageTitle(title)
  return (
    <div className="mb-5 flex items-center justify-between gap-4">
      <h1 className="text-lg font-semibold text-ink">{title}</h1>
      <Breadcrumb parents={parents} current={current} className="text-ink max-md:hidden" currentClassName="text-primary-ink" />
    </div>
  )
}
