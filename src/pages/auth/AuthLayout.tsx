import { Navigate, Outlet, useLocation } from 'react-router'
import background from '@/assets/auth-background.webp'
import { FloatingButtons } from '@/components/layout/FloatingButtons'
import { Logo } from '@/components/shared/Logo'
import { PageLoader } from '@/components/ui/Spinner'
import { paths } from '@/config/paths'
import { useAuth } from '@/hooks/use-auth'
import { LightSpecks } from './LightSpecks'

/** Trang mà người dùng định vào trước khi bị yêu cầu đăng nhập. */
function getReturnPath(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'from' in state && typeof state.from === 'string') return state.from
  return paths.home
}

/** Khung chung của các trang đăng nhập, đăng ký và quên mật khẩu. Đăng nhập xong thì tự quay về trang trước đó. */
export function AuthLayout() {
  const { user, isPending } = useAuth()
  const location = useLocation()
  if (isPending) return <PageLoader />
  if (user) return <Navigate to={getReturnPath(location.state)} replace />
  return (
    <main className="relative isolate grid min-h-dvh place-items-center p-4">
      <img src={background} alt="" className="fixed inset-0 -z-10 size-full bg-sky-400 object-cover object-bottom dark:brightness-[0.4] dark:saturate-75" />
      <LightSpecks />
      <div className="w-full max-w-[416px] animate-rise rounded-lg bg-surface p-6 shadow-lg 2xl:max-w-[502px]">
        <Logo size={48} />
        <Outlet />
      </div>
      <FloatingButtons />
    </main>
  )
}
