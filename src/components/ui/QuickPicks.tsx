import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'

interface QuickPicksProps {
  label: string
  values: number[]
  /** Con số đang nhập, trùng với nút nào thì nút đó sáng. */
  current: number
  onPick: (value: number) => void
  className: string
}

/** Hàng nút chọn nhanh một con số, đứng dưới ô nhập. */
export function QuickPicks({ label, values, current, onPick, className }: QuickPicksProps) {
  if (values.length === 0) return null
  return (
    <div role="group" aria-label={label} className={cn('grid gap-2', className)}>
      {values.map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={current === value}
          onClick={() => onPick(value)}
          className={cn(
            'h-10 cursor-pointer rounded-lg border text-[13px] font-semibold tabular-nums transition active:scale-95',
            current === value
              ? 'border-strong bg-strong text-white'
              : 'border-line bg-surface text-ink-2 hover:border-primary hover:text-primary-ink',
          )}
        >
          {formatNumber(value)}
        </button>
      ))}
    </div>
  )
}
