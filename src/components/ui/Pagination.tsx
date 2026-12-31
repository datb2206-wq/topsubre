import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { type SubmitEvent, useState } from 'react'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import type { Paginated } from '@/types'

/** Nhiều hơn mức này thì có thêm ô nhập số trang. */
const JUMP_THRESHOLD = 3

/** Trang đầu, trang cuối và các trang quanh trang hiện tại; null là dấu ba chấm. */
function visiblePages(current: number, last: number): Array<number | null> {
  // Ít trang thì hiện hết, khỏi phải dùng dấu ba chấm.
  const isShort = last <= 5
  const pages = Array.from({ length: last }, (_, index) => index + 1).filter(
    (page) => isShort || page === 1 || page === last || Math.abs(page - current) <= 1,
  )
  return pages.flatMap((page, index) => {
    const previous = pages[index - 1]
    return previous !== undefined && page - previous > 1 ? [null, page] : [page]
  })
}

const itemClass =
  'grid h-[34px] min-w-[34px] cursor-pointer place-items-center rounded-lg px-1.5 text-sm font-semibold tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-35'

function PageJump({ lastPage, onChange }: { lastPage: number; onChange: (page: number) => void }) {
  const [text, setText] = useState('')

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (text === '') return
    onChange(Math.min(Math.max(Number(text), 1), lastPage))
    setText('')
  }

  return (
    <form onSubmit={handleSubmit} className="ml-1.5 flex items-center gap-1 border-l border-line pl-2 @max-2xl/pages:hidden">
      <input
        inputMode="numeric"
        value={text}
        onChange={(event) => setText(event.target.value.replace(/\D/g, '').slice(0, 5))}
        placeholder="Trang"
        aria-label="Đi tới trang số"
        className="h-8 w-[63px] rounded-md border border-line bg-surface px-2 text-center text-[13px] text-ink placeholder:text-ink-3/85 focus:border-primary focus:outline-none"
      />
      <button type="submit" className={cn(itemClass, 'text-ink-3 hover:bg-primary/10 hover:text-primary-ink')}>
        Đi
      </button>
    </form>
  )
}

interface PaginationProps {
  data: Pick<Paginated<unknown>, 'page' | 'pageSize' | 'total'>
  /** Tên của thứ đang đếm, ví dụ "đơn hàng". */
  unit: string
  onChange: (page: number) => void
}

export function Pagination({ data: { page, pageSize, total }, unit, onChange }: PaginationProps) {
  const lastPage = Math.max(1, Math.ceil(total / pageSize))
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  const amountClass = 'font-semibold text-ink'
  return (
    <div className="@container/pages">
      <div className="flex flex-wrap items-center justify-between gap-3 @max-lg/pages:justify-center">
        <p className="text-sm text-ink-3 tabular-nums">
          Hiển thị{' '}
          <b className={amountClass}>
            {formatNumber(from)} - {formatNumber(to)}
          </b>{' '}
          trong tổng số <b className={amountClass}>{formatNumber(total)}</b> {unit}
        </p>
        {lastPage > 1 && (
          <nav aria-label="Phân trang" className="flex h-11 items-center gap-0.5 rounded-xl border border-line bg-surface px-1.5">
            <button
              type="button"
              aria-label="Trang trước"
              disabled={page <= 1}
              onClick={() => onChange(page - 1)}
              className={cn(itemClass, 'text-ink-2 enabled:hover:bg-primary/10')}
            >
              <CaretLeftIcon size={14} weight="bold" aria-hidden />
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
                  className={cn(itemClass, item === page ? 'bg-strong text-white' : 'text-ink-3 hover:bg-primary/10 hover:text-primary-ink')}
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
              <CaretRightIcon size={14} weight="bold" aria-hidden />
            </button>
            {lastPage > JUMP_THRESHOLD && <PageJump lastPage={lastPage} onChange={onChange} />}
          </nav>
        )}
      </div>
    </div>
  )
}
