import { useState } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import { Drawer } from '@/components/ui/Dialog'
import { site } from '@/config/site'
import { BottomNav } from './BottomNav'
import { FloatingButtons } from './FloatingButtons'
import { Header } from './Header'
import { PageProgress } from './PageProgress'
import { Sidebar } from './Sidebar'

const currentYear = new Date().getFullYear()

export function AppLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const closeMenu = () => setIsMenuOpen(false)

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
        <main className="flex-1 p-3 pb-8">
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
