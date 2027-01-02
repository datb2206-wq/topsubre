import { CompassIcon } from '@phosphor-icons/react'
import { Link, useLocation } from 'react-router'
import { buttonClass } from '@/components/ui/button-styles'
import { EmptyState } from '@/components/ui/States'
import { adminPaths, paths } from '@/config/paths'
import { usePageTitle } from '@/hooks/use-page-title'

export function NotFoundPage() {
  usePageTitle('Không tìm thấy trang')
  const isAdmin = useLocation().pathname.startsWith(adminPaths.overview)
  return (
    <EmptyState icon={CompassIcon} title="Không tìm thấy trang này">
      <p className="text-sm font-normal text-ink-3">Đường dẫn có thể đã đổi hoặc {isAdmin ? 'mục này đã bị xóa' : 'dịch vụ đã ngừng'}.</p>
      <Link to={isAdmin ? adminPaths.overview : paths.home} className={buttonClass({ variant: isAdmin ? 'strong' : 'primary' })}>
        {isAdmin ? 'Về Tổng quan' : 'Về trang chủ'}
      </Link>
    </EmptyState>
  )
}
