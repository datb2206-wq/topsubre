import { ArrowsOutIcon, ListIcon, StorefrontIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { Logo } from '@/components/shared/Logo'
import { buttonClass } from '@/components/ui/button-styles'
import { Skeleton } from '@/components/ui/Skeleton'
import { paths } from '@/config/paths'
import { useAuth } from '@/hooks/use-auth'
import { CurrencyMenu } from './CurrencyMenu'
import { headerButtonClass } from './header-button'
import { UserMenu } from './UserMenu'

function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen()
  else void document.documentElement.requestFullscreen()
}

interface HeaderProps {
  onOpenMenu: () => void
  /** Khu quản trị có nút về web thay cho ô chọn loại tiền, vì ở đó luôn tính bằng VNĐ. */
  isAdmin?: boolean
}

export function Header({ onOpenMenu, isAdmin = false }: HeaderProps) {
  const { user, isPending } = useAuth()

  return (
    <header className="sticky top-0 z-40 flex h-[72px] items-center gap-2 border-b border-chrome-line/80 bg-chrome/85 px-3 backdrop-blur-3xl sm:gap-4 lg:px-6 dark:bg-chrome">
      <button
        type="button"
        aria-label="Mở menu"
        onClick={onOpenMenu}
        className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-md text-ink-2 lg:hidden"
      >
        <ListIcon size={24} aria-hidden />
      </button>
      <div className="lg:hidden">
        <Logo isCompact />
      </div>
      <div className="ml-auto flex items-center gap-2.5 sm:gap-4">
        {isAdmin ? (
          <Link to={paths.home} className={buttonClass({ variant: 'soft', size: 'md' })}>
            <StorefrontIcon size={18} weight="duotone" aria-hidden />
            {/* Máy nhỏ chỉ còn biểu tượng, nhường chỗ cho tên đăng nhập dài. */}
            <span className="max-[389px]:sr-only">Xem web</span>
          </Link>
        ) : (
          <CurrencyMenu className="max-[359px]:hidden" />
        )}
        {document.fullscreenEnabled && (
          <button
            type="button"
            aria-label="Bật hoặc tắt toàn màn hình"
            onClick={toggleFullscreen}
            className={`${headerButtonClass} max-lg:hidden`}
          >
            <ArrowsOutIcon size={24} weight="duotone" aria-hidden />
          </button>
        )}
        {isPending ? (
          <Skeleton className="h-10 w-32" />
        ) : user ? (
          <UserMenu user={user} isAdmin={isAdmin} />
        ) : (
          <div className="flex items-center gap-2">
            <Link to={paths.login} className={buttonClass({ variant: 'outline', size: 'sm' })}>
              Đăng nhập
            </Link>
            <Link to={paths.register} className={buttonClass({ variant: 'accent', size: 'sm', className: 'relative shine overflow-hidden' })}>
              Đăng ký
            </Link>
          </div>
        )}
      </div>
    </header>
  )
}
