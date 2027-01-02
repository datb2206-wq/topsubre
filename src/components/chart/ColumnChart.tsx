import { type KeyboardEvent, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { formatCompact } from '@/lib/format'
import { axisTicks } from './axis'

export interface ChartColumn {
  key: string
  /** Chữ dưới trục, ví dụ 31/12. */
  label: string
  /** Tên đầy đủ trong ô chú thích. */
  title: string
  value: number
  /** Con số chính trong ô chú thích. */
  valueText: string
  /** Dòng phụ trong ô chú thích. */
  note?: string
}

interface ColumnChartProps {
  label: string
  columns: ChartColumn[]
  /** Màu cột. */
  columnClassName: string
}

/** Nhiều nhất chừng này chữ dưới trục, để không chồng lên nhau. */
const MAX_LABELS = 7

/** Biểu đồ cột một loại số liệu. Rê chuột, chạm, hoặc dùng phím mũi tên để xem số của từng cột. */
export function ColumnChart({ label, columns, columnClassName }: ColumnChartProps) {
  const groupRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const last = columns.length - 1
  const ticks = axisTicks(Math.max(...columns.map((column) => column.value), 0))
  const top = ticks.at(-1) || 1
  const labelStep = Math.ceil(columns.length / MAX_LABELS)
  const center = (index: number) => ((index + 0.5) / columns.length) * 100
  const active = activeIndex === null ? undefined : columns[activeIndex]

  function handleKeyDown(event: KeyboardEvent) {
    const from = activeIndex ?? last
    const targets: Record<string, number> = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: last }
    const target = targets[event.key]
    if (target === undefined) return
    event.preventDefault()
    groupRef.current?.querySelectorAll('button')[Math.min(Math.max(target, 0), last)]?.focus()
  }

  return (
    <div className="@container/chart">
      <div className="flex h-52">
        <div aria-hidden className="relative w-13 shrink-0 text-xs font-normal text-ink-3 tabular-nums">
          {ticks.map((tick) => (
            <span key={tick} className="absolute right-2.5 translate-y-1/2 whitespace-nowrap" style={{ bottom: `${(tick / top) * 100}%` }}>
              {formatCompact(tick)}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          {ticks.map((tick) => (
            <span
              key={tick}
              aria-hidden
              className={cn('absolute inset-x-0 border-b', tick === 0 ? 'border-ink-3/40' : 'border-line')}
              style={{ bottom: `${(tick / top) * 100}%` }}
            />
          ))}
          {/* Chỉ một cột nhận phím Tab, sang cột khác bằng phím mũi tên. */}
          <div
            ref={groupRef}
            role="group"
            aria-label={label}
            onPointerLeave={() => setActiveIndex(null)}
            className="absolute inset-0 flex"
          >
            {columns.map((column, index) => (
              <button
                key={column.key}
                type="button"
                tabIndex={index === (activeIndex ?? last) ? 0 : -1}
                aria-label={[column.title, column.valueText, column.note].filter(Boolean).join(', ')}
                onPointerEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                onBlur={() => setActiveIndex(null)}
                onKeyDown={handleKeyDown}
                className={cn('flex h-full min-w-0 flex-1 items-end justify-center -outline-offset-2', index === activeIndex && 'bg-primary/8')}
              >
                <span
                  className={cn('w-[calc(100%-2px)] max-w-6 rounded-t transition-opacity', columnClassName, active && index !== activeIndex && 'opacity-45')}
                  style={{ height: `${(column.value / top) * 100}%` }}
                />
              </button>
            ))}
          </div>
          {active && activeIndex !== null && (
            <div
              aria-hidden
              // Nằm cạnh cột đang xem, về phía còn nhiều chỗ hơn.
              className="pointer-events-none absolute top-0 z-1 w-max max-w-1/2 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-normal text-ink-3 shadow-lg"
              style={
                center(activeIndex) < 50
                  ? { left: `calc(${center(activeIndex)}% + 14px)` }
                  : { right: `calc(${100 - center(activeIndex)}% + 14px)` }
              }
            >
              {active.title}
              <b className="my-0.5 block text-sm font-bold text-ink">{active.valueText}</b>
              {active.note}
            </div>
          )}
        </div>
      </div>
      <div aria-hidden className="relative mt-2 ml-13 h-4 text-xs font-normal text-ink-3 tabular-nums">
        {columns.map((column, index) => {
          const position = (last - index) / labelStep
          if (!Number.isInteger(position)) return null
          // Cột cuối hẹp hơn chữ thì chữ dựa vào mép phải, không thò ra ngoài.
          const isAtEdge = index === last && columns.length > MAX_LABELS
          return (
            <span
              key={column.key}
              className={cn('absolute', isAtEdge ? 'right-0' : '-translate-x-1/2', position % 2 === 1 && '@max-md/chart:hidden')}
              style={isAtEdge ? undefined : { left: `${center(index)}%` }}
            >
              {column.label}
            </span>
          )
        })}
      </div>
    </div>
  )
}
