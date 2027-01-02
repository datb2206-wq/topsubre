import { CaretDownIcon } from '@phosphor-icons/react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Logo } from '@/components/shared/Logo'
import { PlatformIcon } from '@/components/shared/PlatformIcon'
import { SkeletonRows } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/ui/States'
import { mainNav, type NavLink as NavLinkItem } from '@/config/navigation'
import { paths } from '@/config/paths'
import { useCatalog } from '@/hooks/use-catalog'
import { cn } from '@/lib/cn'

const COLLAPSE_MS = 300

/** Icon nghiêng nhẹ khi rê chuột vào mục menu. */
const itemIconClass = 'transition-transform duration-300 group-hover/item:scale-115 group-hover/item:-rotate-8'

const itemClass = (isActive: boolean) =>
  cn(
    'group/item flex w-full cursor-pointer items-center gap-3.5 rounded-md px-5 py-3 text-left text-sm font-medium transition-colors',
    isActive ? 'bg-primary/10 text-primary-ink' : 'text-ink-2 hover:bg-primary/6 hover:text-primary-ink',
  )

interface SidebarGroupProps {
  icon: ReactNode
  label: string
  links: NavLinkItem[]
  hasCaret?: boolean
  isActive: boolean
  isOpen: boolean
  onToggle: () => void
  onNavigate?: () => void
}

function SidebarGroup({ icon, label, links, hasCaret = true, isActive, isOpen, onToggle, onNavigate }: SidebarGroupProps) {
  return (
    <li>
      <button type="button" aria-expanded={isOpen} onClick={onToggle} className={itemClass(isActive)}>
        {icon}
        <span className="flex-1">{label}</span>
        {hasCaret && (
          <CaretDownIcon size={15} weight="bold" aria-hidden className={cn('transition-transform duration-300', isOpen && 'rotate-180')} />
        )}
      </button>
      <div
        inert={!isOpen}
        className={cn('grid transition-[grid-template-rows] duration-300', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}
      >
        <ul className="overflow-hidden">
          {links.map((link) => (
            <li key={link.to} className="first:pt-1">
              <NavLink
                end
                to={link.to}
                onClick={onNavigate}
                className={({ isActive: isCurrent }) =>
                  cn(
                    'flex items-center gap-[17px] rounded-md py-3 pr-3 pl-[22px] text-sm font-medium transition-colors',
                    isCurrent ? 'text-primary-ink' : 'text-ink-2 hover:bg-primary/6 hover:text-primary-ink',
                  )
                }
              >
                <span aria-hidden className="size-[5px] shrink-0 rounded-full bg-current" />
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </li>
  )
}

const HISTORY_KEY = 'history'

/** Nhóm menu chứa trang đang mở, hoặc null nếu trang không thuộc nhóm nào. */
function findActiveGroup(pathname: string): string | null {
  if (pathname === paths.orderHistory || pathname === paths.accountHistory) return HISTORY_KEY
  const [, section, platform] = pathname.split('/')
  return `/${section}` === paths.services && platform ? platform : null
}

/** Nội dung sidebar, dùng cho cả thanh cố định trên máy tính và ngăn kéo trên điện thoại. */
export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation()
  const { data: platforms, isError, refetch } = useCatalog()
  const activeGroup = findActiveGroup(pathname)
  const [openGroup, setOpenGroup] = useState(activeGroup)
  const [lastPathname, setLastPathname] = useState(pathname)
  const navRef = useRef<HTMLElement>(null)

  // Chuyển sang trang thuộc nhóm nào thì mở nhóm đó.
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    if (activeGroup) setOpenGroup(activeGroup)
  }

  // Kéo mục đang mở vào tầm nhìn, sau khi nhóm mở ra xong.
  const isCatalogReady = platforms !== undefined
  useEffect(() => {
    const timer = setTimeout(() => {
      navRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' })
    }, COLLAPSE_MS)
    return () => clearTimeout(timer)
  }, [pathname, isCatalogReady])

  const groupProps = (key: string) => ({
    isActive: activeGroup === key,
    isOpen: openGroup === key,
    onToggle: () => setOpenGroup(openGroup === key ? null : key),
    onNavigate,
  })

  return (
    <>
      <div className="flex h-[72px] shrink-0 items-center justify-center border-b border-dashed border-chrome-line">
        <Logo onClick={onNavigate} />
      </div>
      <nav ref={navRef} aria-label="Menu chính" className="flex-1 overflow-y-auto overscroll-contain p-4">
        <ul className="space-y-1.5">
          {mainNav.map(({ label, to, icon: ItemIcon, children }) =>
            children ? (
              <SidebarGroup
                key={to}
                icon={<ItemIcon size={20} aria-hidden className={itemIconClass} />}
                label={label}
                links={children}
                hasCaret={false}
                {...groupProps(HISTORY_KEY)}
              />
            ) : (
              <li key={to}>
                {/* Trang con vẫn làm sáng mục cha, trừ trang tạo đơn vì đã có nhóm nền tảng bên dưới. */}
                <NavLink end={to === paths.services} to={to} onClick={onNavigate} className={({ isActive }) => itemClass(isActive)}>
                  <ItemIcon size={20} aria-hidden className={itemIconClass} />
                  {label}
                </NavLink>
              </li>
            ),
          )}
        </ul>
        <h2 className="px-2 py-3.5 text-sm font-medium text-chrome-ink">Sản phẩm & dịch vụ</h2>
        {platforms ? (
          <ul className="space-y-1.5">
            {platforms.map((platform) => (
              <SidebarGroup
                key={platform.id}
                icon={
                  <span className={cn('grid size-[25px] place-items-center', itemIconClass)}>
                    <PlatformIcon slug={platform.slug} size={21} />
                  </span>
                }
                label={platform.name}
                links={platform.categories.map((category) => ({
                  label: category.name,
                  to: paths.order(platform.slug, category.slug),
                }))}
                {...groupProps(platform.slug)}
              />
            ))}
          </ul>
        ) : isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : (
          <SkeletonRows rows={6} className="h-11" />
        )}
      </nav>
    </>
  )
}
