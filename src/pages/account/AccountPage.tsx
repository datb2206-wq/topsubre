import { useAuth } from '@/hooks/use-auth'
import { usePageTitle } from '@/hooks/use-page-title'
import { AccountSettings } from './AccountSettings'
import { AccountSidebar } from './AccountSidebar'
import { AccountSummary } from './AccountSummary'

export function AccountPage() {
  usePageTitle('Thông tin tài khoản')
  const { user } = useAuth()
  if (!user) return null
  return (
    <div className="space-y-5">
      <AccountSummary user={user} />
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <AccountSettings user={user} />
        <AccountSidebar />
      </div>
    </div>
  )
}
