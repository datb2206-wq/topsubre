import { ShieldStarIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { Button } from '@/components/ui/Button'
import { buttonClass } from '@/components/ui/button-styles'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/States'
import { paths } from '@/config/paths'
import { useAuth, useLogout } from '@/hooks/use-auth'
import { usePageTitle } from '@/hooks/use-page-title'
import { toast } from '@/lib/toast'

/** Đã đăng nhập nhưng không phải quản trị viên. Đăng xuất xong thì RequireAdmin tự đưa sang trang đăng nhập. */
function WrongAccountPage({ username }: { username: string }) {
  usePageTitle('Khu quản trị')
  const logout = useLogout()
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <section className="w-full max-w-[440px] animate-rise soft-card px-6 py-8 text-center">
        <span aria-hidden className="mx-auto grid size-14 place-items-center rounded-full bg-primary/12 text-primary-ink">
          <ShieldStarIcon size={28} weight="duotone" />
        </span>
        <h1 className="mt-4 text-lg font-bold text-ink">Khu này dành cho quản trị viên</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-3">
          Bạn đang đăng nhập bằng <b className="font-semibold text-ink">{username}</b>. Hãy đổi sang tài khoản quản trị để tiếp tục.
        </p>
        <div className="mt-6 flex justify-center gap-2.5 max-sm:flex-col">
          <Button
            variant="strong"
            isLoading={logout.isPending}
            onClick={() => logout.mutate(undefined, { onError: (error) => toast.error(error.message) })}
          >
            Đổi tài khoản
          </Button>
          <Link to={paths.home} className={buttonClass({ variant: 'outline' })}>
            Về trang chủ
          </Link>
        </div>
      </section>
    </main>
  )
}

/** Chặn khu quản trị. Chỉ là lớp giao diện, backend vẫn phải kiểm tra quyền ở từng API. */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, isPending, isError, refetch } = useAuth()
  const location = useLocation()
  if (isPending) return <PageLoader />
  if (isError) return <ErrorState onRetry={() => void refetch()} />
  if (!user) return <Navigate to={paths.login} state={{ from: location.pathname + location.search }} replace />
  if (user.role !== 'admin') return <WrongAccountPage username={user.username} />
  return children
}
