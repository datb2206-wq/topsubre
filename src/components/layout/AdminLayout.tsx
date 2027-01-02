import { WrenchIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { adminPaths } from '@/config/paths'
import { VndOnlyContext } from '@/hooks/use-currency'
import { useSite } from '@/hooks/use-site'
import { RequireAdmin } from '@/routes/RequireAdmin'
import { AdminSidebar } from './AdminSidebar'
import { Shell } from './Shell'

function MaintenanceNotice() {
  return (
    <p className="flex items-center gap-2.5 bg-amber-500/15 px-4 py-3 text-sm text-amber-800 lg:px-6 dark:text-amber-300">
      <WrenchIcon size={18} weight="bold" aria-hidden className="shrink-0" />
      <span>
        Web đang bảo trì, khách chỉ thấy lời nhắn.{' '}
        <Link to={adminPaths.settings} className="font-semibold underline underline-offset-2">
          Mở lại trong Cài đặt
        </Link>
      </span>
    </p>
  )
}

/** Khung của khu quản trị. */
export function AdminLayout() {
  const { isMaintenance } = useSite()
  return (
    <RequireAdmin>
      <VndOnlyContext value>
        <Shell isAdmin Menu={AdminSidebar} notice={isMaintenance && <MaintenanceNotice />} />
      </VndOnlyContext>
    </RequireAdmin>
  )
}
