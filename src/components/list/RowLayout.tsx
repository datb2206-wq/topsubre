import type { Icon } from '@phosphor-icons/react'
import { Children, type ReactNode } from 'react'
import type { Tone } from '@/config/labels'
import { cn } from '@/lib/cn'
import { ToneIcon } from './ToneIcon'

export interface RowContent {
  icon: Icon
  tone: Tone
  isLive?: boolean
  title: ReactNode
  /** Các mẩu thông tin ở dòng dưới, dùng MetaLine. */
  meta: ReactNode
  /** Số liệu bên phải. Khung hẹp thì xuống dưới dòng phụ. */
  side: ReactNode
}

interface MetaLineProps {
  /** Khung rộng thì giữ trên một dòng, link dài tự rút gọn. */
  isSingleLine?: boolean
  children: ReactNode
}

/** Các mẩu thông tin cách nhau bằng dấu chấm giữa dòng. Dấu chấm ở đầu dòng tự ẩn khi chữ xuống hàng. */
export function MetaLine({ isSingleLine = false, children }: MetaLineProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-x-5 gap-y-1 overflow-x-clip text-[13px] leading-5 font-normal text-ink-3',
        isSingleLine && '@4xl/rows:flex-nowrap',
      )}
    >
      {Children.toArray(children).map((item, index) => (
        <span
          key={index}
          className={cn(
            "relative flex max-w-full min-w-0 items-center gap-1 before:absolute before:-left-3 before:content-['·']",
            isSingleLine && '@4xl/rows:not-has-[.truncate]:shrink-0',
          )}
        >
          {item}
        </span>
      ))}
    </div>
  )
}

/**
 * Bố cục chung của một dòng trong danh sách. `children` là phần cuối dòng, thường là nút mở chi tiết.
 * Phần tử cha phải có class @container/rows để dòng tự đổi bố cục theo bề rộng của khung.
 */
export function RowLayout({ icon, tone, isLive, title, meta, side, children }: RowContent & { children?: ReactNode }) {
  return (
    <div className="flex items-start gap-3 px-4 py-4 @4xl/rows:min-h-20 @4xl/rows:items-center @4xl/rows:gap-5 @4xl/rows:px-5 @4xl/rows:py-3">
      <ToneIcon icon={icon} tone={tone} isLive={isLive} />
      <div className="min-w-0 flex-1 @4xl/rows:flex @4xl/rows:items-center">
        <div className="min-w-0 @4xl/rows:flex-2">
          <div className="text-[15px] leading-[22px] font-semibold text-ink">{title}</div>
          <div className="mt-0.5">{meta}</div>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2 tabular-nums @4xl/rows:contents">{side}</div>
      </div>
      {children}
    </div>
  )
}
