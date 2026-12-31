import type { ReactNode } from 'react'

export interface DetailItem {
  label: string
  value: ReactNode
}

/** Danh sách nhãn - giá trị. Phần tử false sẽ bị bỏ qua, tiện cho dòng có điều kiện. */
export function DetailList({ items }: { items: Array<DetailItem | false> }) {
  return (
    <dl className="divide-y divide-line/70 text-sm">
      {items
        .filter((item) => item !== false)
        .map((item) => (
          <div key={item.label} className="flex items-start justify-between gap-6 py-2.5 first:pt-0 last:pb-0">
            <dt className="shrink-0 text-ink-3">{item.label}</dt>
            <dd className="min-w-0 text-right font-semibold break-words text-ink">{item.value}</dd>
          </div>
        ))}
    </dl>
  )
}
