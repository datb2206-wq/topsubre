import type { Icon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface StatTileProps {
  label: string
  icon: Icon
  iconClassName: string
  children: ReactNode
}

/** Một con số kèm nhãn và icon. Phải nằm trong thẻ <dl>. */
export function StatTile({ label, icon: TileIcon, iconClassName, children }: StatTileProps) {
  return (
    <div className="flex min-h-[77px] items-center gap-3 rounded-xl bg-fill px-4 py-3">
      <span aria-hidden className={cn('grid size-10 shrink-0 place-items-center rounded-xl', iconClassName)}>
        <TileIcon size={20} weight="duotone" />
      </span>
      <div className="min-w-0">
        <dt className="text-[13px] leading-5 font-normal text-ink-3">{label}</dt>
        <dd className="mt-[3px] text-lg leading-7 font-bold break-words text-ink">{children}</dd>
      </div>
    </div>
  )
}
