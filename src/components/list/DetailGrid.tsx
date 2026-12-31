import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface DetailGridItem {
  label: string
  value: ReactNode
  /** Chiếm hai cột, dành cho giá trị dài như link. */
  isWide?: boolean
}

/** Các cặp nhãn - giá trị xếp theo cột, dùng trong phần chi tiết của một dòng. Phần tử false sẽ bị bỏ qua. */
export function DetailGrid({ items }: { items: Array<DetailGridItem | false> }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-3.5 text-sm @2xl/rows:grid-cols-3 @4xl/rows:grid-cols-4 @6xl/rows:grid-cols-5">
      {items
        .filter((item) => item !== false)
        .map((item) => (
          <div key={item.label} className={cn('min-w-0', item.isWide && 'col-span-2')}>
            <dt className="text-[13px] font-normal text-ink-3">{item.label}</dt>
            <dd className="mt-0.5 font-semibold break-words text-ink">{item.value}</dd>
          </div>
        ))}
    </dl>
  )
}
