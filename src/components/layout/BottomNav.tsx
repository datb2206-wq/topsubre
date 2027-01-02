import { NavLink, useLocation } from 'react-router'
import { bottomNav } from '@/config/navigation'
import { cn } from '@/lib/cn'

/** Trang con vẫn sáng mục cha: /dich-vu/... thuộc Dịch vụ, /lich-su/... thuộc Lịch sử. */
function isInSection(pathname: string, to: string): boolean {
  const section = (path: string) => path.split('/')[1]
  return section(pathname) === section(to)
}

export function BottomNav() {
  const { pathname } = useLocation()
  return (
    <nav
      aria-label="Điều hướng nhanh"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-chrome-line bg-chrome pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="grid h-16 grid-cols-5">
        {bottomNav.map(({ label, to, icon: ItemIcon }) => {
          const isActive = isInSection(pathname, to)
          return (
            <li key={to}>
              <NavLink
                end
                to={to}
                className={cn(
                  'relative flex h-full flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors',
                  isActive ? 'text-primary-ink' : 'text-chrome-ink',
                )}
              >
                {isActive && (
                  <span aria-hidden className="absolute top-0 h-[3px] w-8 rounded-b-full bg-linear-to-r from-accent to-primary" />
                )}
                <ItemIcon size={23} weight={isActive ? 'fill' : 'regular'} aria-hidden className={cn(isActive && 'animate-pop')} />
                {label}
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
