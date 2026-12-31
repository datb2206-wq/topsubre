import { PageHeader } from '@/components/layout/PageHeader'
import { GuestCard } from '@/components/shared/GuestCard'
import { useAuth } from '@/hooks/use-auth'
import { AnnouncementList } from './AnnouncementList'
import { AnnouncementPopup } from './AnnouncementPopup'
import { FaqList } from './FaqList'
import { PlatformGrid } from './PlatformGrid'
import { ProfileCard } from './ProfileCard'
import { PromoBanner } from './PromoBanner'
import { RecentActivity } from './RecentActivity'
import { StatCards } from './StatCards'
import { WelcomeBanner } from './WelcomeBanner'

export function DashboardPage() {
  const { user, isPending } = useAuth()
  const isGuest = !user && !isPending
  return (
    <>
      <PageHeader title="Trang chủ" />
      <div className="space-y-5">
        <WelcomeBanner />
        {!isGuest && <StatCards />}
        <PromoBanner />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(320px,1fr)]">
          <div className="min-w-0 space-y-5">
            <AnnouncementList />
            <PlatformGrid />
            {!isGuest && <RecentActivity />}
          </div>
          <div className="space-y-4">
            {isGuest ? (
              <GuestCard
                title="Đăng nhập để đặt đơn"
                description="Xem bảng giá ở mục Dịch vụ, rồi đăng nhập hoặc đăng ký miễn phí để đặt đơn."
                className="mx-auto max-w-[440px]"
              />
            ) : (
              <ProfileCard />
            )}
            <FaqList />
          </div>
        </div>
      </div>
      <AnnouncementPopup />
    </>
  )
}
