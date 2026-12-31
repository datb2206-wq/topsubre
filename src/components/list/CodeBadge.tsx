import type { ReactNode } from 'react'

/** Mã đơn, mã hóa đơn hoặc ID trong ô nhỏ. Truyền thêm nút sao chép hay link vào `children` nếu cần. */
export function CodeBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-5 shrink-0 items-center gap-1.5 rounded bg-surface-2 px-1.5 text-xs font-semibold tracking-[0.5px] whitespace-nowrap text-ink">
      {children}
    </span>
  )
}
