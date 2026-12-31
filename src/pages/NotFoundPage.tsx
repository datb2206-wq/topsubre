import { CompassIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { buttonClass } from '@/components/ui/button-styles'
import { EmptyState } from '@/components/ui/States'
import { paths } from '@/config/paths'
import { usePageTitle } from '@/hooks/use-page-title'

export function NotFoundPage() {
  usePageTitle('Không tìm thấy trang')
  return (
    <EmptyState icon={CompassIcon} title="Không tìm thấy trang này">
      <p className="text-sm font-normal text-ink-3">Đường dẫn có thể đã đổi hoặc dịch vụ đã ngừng.</p>
      <Link to={paths.home} className={buttonClass()}>
        Về trang chủ
      </Link>
    </EmptyState>
  )
}
