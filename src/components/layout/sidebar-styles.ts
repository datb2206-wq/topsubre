import { cn } from '@/lib/cn'

/** Icon nghiêng nhẹ khi rê chuột vào mục menu. */
export const sidebarIconClass = 'transition-transform duration-300 group-hover/item:scale-115 group-hover/item:-rotate-8'

export const sidebarItemClass = (isActive: boolean) =>
  cn(
    'group/item flex w-full cursor-pointer items-center gap-3.5 rounded-md px-5 py-3 text-left text-sm font-medium transition-colors',
    isActive ? 'bg-primary/10 text-primary-ink' : 'text-ink-2 hover:bg-primary/6 hover:text-primary-ink',
  )
