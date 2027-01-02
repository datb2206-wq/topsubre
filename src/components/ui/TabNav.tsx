import type { Icon } from '@phosphor-icons/react'
import { type ReactNode, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'

export interface TabItem {
  /** Giá trị trên URL, rỗng là mục mặc định. */
  slug: string
  label: string
  icon: Icon
}

interface TabNavProps<T extends TabItem> {
  label: string
  /** Tên tham số trên URL, ví dụ "tab" thành ?tab=... */
  param: string
  tabs: T[]
  current: T
  /** Dấu nhắc nhỏ sau tên của một tab. */
  renderMark?: (tab: T) => ReactNode
  className?: string
}

/** Hàng tab, mỗi tab là một đường dẫn riêng. Chuyển tab thì bỏ các tham số khác trên URL. */
export function TabNav<T extends TabItem>({ label, param, tabs, current, renderMark, className }: TabNavProps<T>) {
  const navRef = useRef<HTMLElement>(null)

  // Trên điện thoại hàng tab dài hơn màn hình, nên cuộn ngang tới tab đang mở.
  useLayoutEffect(() => {
    const nav = navRef.current
    const link = nav?.querySelector<HTMLElement>('[aria-current]')
    if (nav && link) nav.scrollLeft = link.offsetLeft + (link.offsetWidth - nav.clientWidth) / 2
  }, [current])

  return (
    <nav ref={navRef} aria-label={label} className={cn('relative flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none]', className)}>
      {tabs.map((tab) => {
        const isCurrent = tab === current
        return (
          <Link
            key={tab.slug}
            to={{ search: tab.slug && `?${param}=${tab.slug}` }}
            replace
            preventScrollReset
            aria-current={isCurrent ? 'page' : undefined}
            className={cn(
              'relative flex h-[43px] shrink-0 items-center gap-2 rounded-lg px-3.5 pb-[3px] text-[15px] font-semibold whitespace-nowrap -outline-offset-2 transition-colors',
              isCurrent
                ? 'text-primary-ink after:absolute after:inset-x-2.5 after:bottom-0 after:h-px after:bg-primary'
                : 'text-ink-2/90 hover:text-primary-ink',
            )}
          >
            <tab.icon size={18} weight="duotone" aria-hidden />
            {tab.label}
            {renderMark?.(tab)}
          </Link>
        )
      })}
    </nav>
  )
}
