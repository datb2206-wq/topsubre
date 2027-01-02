import { NavLink } from 'react-router'
import { Logo } from '@/components/shared/Logo'
import { adminNav, type AdminNavItem } from '@/config/admin'
import { adminPaths } from '@/config/paths'
import { useAdminOverview } from '@/hooks/use-admin'
import { formatNumber } from '@/lib/format'
import { sidebarIconClass, sidebarItemClass } from './sidebar-styles'

function MenuItem({ item: { label, to, icon: ItemIcon }, count, onNavigate }: { item: AdminNavItem; count: number; onNavigate?: () => void }) {
  return (
    <li>
      <NavLink end={to === adminPaths.overview} to={to} onClick={onNavigate} className={({ isActive }) => sidebarItemClass(isActive)}>
        <ItemIcon size={20} aria-hidden className={sidebarIconClass} />
        <span className="flex-1">{label}</span>
        {count > 0 && (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1.5 text-xs leading-none font-bold text-white tabular-nums">
            {formatNumber(count)}
            <span className="sr-only"> việc cần xử lý</span>
          </span>
        )}
      </NavLink>
    </li>
  )
}

/** Menu của khu quản trị, mục nào có việc đang chờ thì hiện số màu đỏ. */
export function AdminSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { data } = useAdminOverview()
  return (
    <>
      <div className="flex h-[72px] shrink-0 items-center justify-center border-b border-dashed border-chrome-line">
        <Logo onClick={onNavigate} />
      </div>
      <nav aria-label="Menu quản trị" className="flex-1 space-y-1.5 overflow-y-auto overscroll-contain p-4">
        {adminNav.map(({ title, items }) => (
          <section key={title ?? ''}>
            {title && <h2 className="px-2 py-3 text-sm font-medium text-chrome-ink">{title}</h2>}
            <ul className="space-y-1">
              {items.map((item) => (
                <MenuItem key={item.to} item={item} count={(item.todo && data?.todo[item.todo]) ?? 0} onNavigate={onNavigate} />
              ))}
            </ul>
          </section>
        ))}
      </nav>
    </>
  )
}
