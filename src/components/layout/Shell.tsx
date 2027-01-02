import { type ComponentType, type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { Drawer } from '@/components/ui/Dialog'
import { cn } from '@/lib/cn'
import { isMotionOn } from '@/lib/motion'
import { FloatingButtons } from './FloatingButtons'
import { Header } from './Header'
import { PageProgress } from './PageProgress'

/** Mỗi lần chuyển trang, nội dung mới hiện dần và trồi nhẹ lên. */
function usePageEnter() {
  const { pathname } = useLocation()
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    // Trang có #mục sẽ tự cuộn tới mục đó ngay khi mở, nội dung đang trồi lên thì cuộn bị lệch.
    if (!isMotionOn() || window.location.hash) return
    ref.current?.animate(
      { opacity: [0, 1], transform: ['translateY(10px)', 'none'] },
      { duration: 400, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    )
  }, [pathname])
  return ref
}

interface ShellProps {
  /** Nội dung sidebar, dùng cho cả thanh cố định trên máy tính và ngăn kéo trên điện thoại. */
  Menu: ComponentType<{ onNavigate?: () => void }>
  isAdmin?: boolean
  /** Hiện phía trên nội dung của mọi trang. */
  notice?: ReactNode
  footer?: ReactNode
  /** Thanh điều hướng dưới đáy màn hình điện thoại. */
  bottomNav?: ReactNode
}

/** Khung web: sidebar, thanh đầu trang và nội dung trang đang mở. Dùng chung cho trang của khách và khu quản trị. */
export function Shell({ Menu, isAdmin, notice, footer, bottomNav }: ShellProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const closeMenu = () => setIsMenuOpen(false)
  const mainRef = usePageEnter()

  return (
    <>
      <PageProgress />
      <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-chrome-line bg-chrome max-lg:hidden">
        <Menu />
      </aside>
      <Drawer isOpen={isMenuOpen} onClose={closeMenu} label="Menu">
        <Menu onNavigate={closeMenu} />
      </Drawer>

      <div className={cn('flex min-h-dvh flex-col lg:pl-64', bottomNav !== undefined && 'max-lg:pb-[calc(4rem+env(safe-area-inset-bottom))]')}>
        <Header isAdmin={isAdmin} onOpenMenu={() => setIsMenuOpen(true)} />
        {notice}
        {/* Không có chân trang thì chừa chỗ, để cụm nút nổi không che nút cuối trang. */}
        <main ref={mainRef} className={cn('flex-1 px-3 pt-3', footer === undefined ? 'pb-24' : 'pb-3')}>
          <Outlet />
        </main>
        {footer}
      </div>

      {bottomNav}
      {/* Có thanh dưới đáy thì nằm phía trên thanh đó. */}
      <FloatingButtons className={cn('max-lg:right-3', bottomNav !== undefined && 'max-lg:bottom-[calc(4.75rem+env(safe-area-inset-bottom))]')} />
      <ScrollRestoration />
    </>
  )
}
