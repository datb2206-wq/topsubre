import { Outlet } from 'react-router'
import { GuestCard } from '@/components/shared/GuestCard'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/States'
import { useAuth } from '@/hooks/use-auth'
import { usePageTitle } from '@/hooks/use-page-title'

function GuestPage() {
  usePageTitle('Đăng nhập để sử dụng')
  return <GuestCard />
}

/** Chặn trang cần đăng nhập. */
export function RequireAuth() {
  const { user, isPending, isError, refetch } = useAuth()
  if (isPending) return <PageLoader />
  if (isError) return <ErrorState onRetry={() => void refetch()} />
  if (!user) return <GuestPage />
  return <Outlet />
}
