import { GearSixIcon, TelegramLogoIcon } from '@phosphor-icons/react'
import { AdminHeader } from '@/components/layout/AdminHeader'
import { Card } from '@/components/ui/Card'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/States'
import { useAdminData } from '@/hooks/use-admin'
import { adminService } from '@/services/admin'
import { SiteForm } from './SiteForm'
import { TelegramForm } from './TelegramForm'

export function SettingsPage() {
  const { data: settings, isError, refetch } = useAdminData('settings', adminService.settings)
  if (!settings) return isError ? <ErrorState onRetry={() => void refetch()} /> : <PageLoader />
  return (
    <>
      <AdminHeader title="Cài đặt" />
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
        <Card title="Thông tin chung" icon={GearSixIcon} bodyClassName="p-4 sm:p-6">
          <SiteForm settings={settings.site} />
        </Card>
        <Card title="Báo tin qua Telegram" icon={TelegramLogoIcon} bodyClassName="p-4 sm:p-6">
          <TelegramForm settings={settings.telegram} />
        </Card>
      </div>
    </>
  )
}
