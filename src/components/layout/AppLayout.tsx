import { useAuth } from '@/hooks/use-auth'
import { useSite } from '@/hooks/use-site'
import { MaintenancePage } from '@/pages/MaintenancePage'
import { BottomNav } from './BottomNav'
import { Shell } from './Shell'
import { Sidebar } from './Sidebar'

const currentYear = new Date().getFullYear()

/** Khung của các trang dành cho khách. */
export function AppLayout() {
  const site = useSite()
  const { user, isPending } = useAuth()
  // Lúc bảo trì, quản trị viên vẫn xem được web như bình thường để kiểm tra.
  if (site.isMaintenance && !isPending && user?.role !== 'admin') return <MaintenancePage />

  return (
    <Shell
      Menu={Sidebar}
      bottomNav={<BottomNav />}
      footer={
        <footer className="border-t border-chrome-line bg-chrome p-6 text-base font-semibold text-ink-2 max-lg:px-16 max-lg:text-center max-lg:text-[15px]">
          Copyright {currentYear}💙 {site.name} - {site.tagline}
        </footer>
      }
    />
  )
}
