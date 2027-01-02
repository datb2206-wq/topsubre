import { useLayoutEffect, useRef, useState } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { Drawer } from '@/components/ui/Dialog'
import { site } from '@/config/site'
import { isMotionOn } from '@/lib/motion'
import { BottomNav } from './BottomNav'
import { FloatingButtons } from './FloatingButtons'
import { Header } from './Header'
import { PageProgress } from './PageProgress'
import { Sidebar } from './Sidebar'

const currentYear = new Date().getFullYear()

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

export function AppLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const closeMenu = () => setIsMenuOpen(false)
  const mainRef = usePageEnter()

  return (
    <>
      <PageProgress />
      <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-chrome-line bg-chrome max-lg:hidden">
        <Sidebar />
      </aside>
      <Drawer isOpen={isMenuOpen} onClose={closeMenu} label="Menu">
        <Sidebar onNavigate={closeMenu} />
      </Drawer>

      <div className="flex min-h-dvh flex-col max-lg:pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pl-64">
        <Header onOpenMenu={() => setIsMenuOpen(true)} />
        <main ref={mainRef} className="flex-1 p-3">
          <Outlet />
        </main>
        <footer className="border-t border-chrome-line bg-chrome p-6 text-base font-semibold text-ink-2 max-lg:px-16 max-lg:text-center max-lg:text-[15px]">
          Copyright {currentYear}💙 {site.name} - {site.tagline}
        </footer>
      </div>

      <BottomNav />
      {/* Trên điện thoại thì nằm phía trên thanh điều hướng dưới đáy. */}
      <FloatingButtons className="max-lg:right-3 max-lg:bottom-[calc(4.75rem+env(safe-area-inset-bottom))]" />
      <ScrollRestoration />
    </>
  )
}
