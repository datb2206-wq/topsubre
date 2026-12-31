import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import type { Paginated } from '@/types'

/** Trang đầu, trang cuối và các trang quanh trang hiện tại; null là dấu ba chấm. */
function visiblePages(current: number, last: number): Array<number | null> {
  const pages = [...new Set([1, current - 1, current, current + 1, last])].filter((page) => page >= 1 && page <= last)
  return pages.flatMap((page, index) => {
    const previous = pages[index - 1]
    return previous !== undefined && page - previous > 1 ? [null, page] : [page]
  })
}

const itemClass =
  'grid h-9 min-w-9 cursor-pointer place-items-center rounded-lg px-2 text-[13px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40'

interface PaginationProps {
  data: Pick<Paginated<unknown>, 'page' | 'pageSize' | 'total'>
  /** Tên của thứ đang đếm, ví dụ "đơn". */
  unit: string
  onChange: (page: number) => void
}

export function Pagination({ data: { page, pageSize, total }, unit, onChange }: PaginationProps) {
  const lastPage = Math.max(1, Math.ceil(total / pageSize))
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-[13px] text-ink-3">
        {formatNumber(from)} - {formatNumber(to)} trong {formatNumber(total)} {unit}
      </p>
      {lastPage > 1 && (
        <nav aria-label="Phân trang" className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Trang trước"
            disabled={page <= 1}
            onClick={() => onChange(page - 1)}
            className={cn(itemClass, 'text-ink-2 enabled:hover:bg-primary/10')}
          >
            <CaretLeftIcon size={15} weight="bold" aria-hidden />
          </button>
          {visiblePages(page, lastPage).map((item, index) =>
            item === null ? (
              <span key={`gap-${index}`} aria-hidden className="px-1 text-ink-3">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                aria-label={`Trang ${item}`}
                aria-current={item === page ? 'page' : undefined}
                onClick={() => onChange(item)}
                className={cn(itemClass, item === page ? 'bg-primary text-white' : 'text-ink-2 hover:bg-primary/10')}
              >
                {item}
              </button>
            ),
          )}
          <button
            type="button"
            aria-label="Trang sau"
            disabled={page >= lastPage}
            onClick={() => onChange(page + 1)}
            className={cn(itemClass, 'text-ink-2 enabled:hover:bg-primary/10')}
          >
            <CaretRightIcon size={15} weight="bold" aria-hidden />
          </button>
        </nav>
      )}
    </div>
  )
}
