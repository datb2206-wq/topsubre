import { CheckCircleIcon } from '@phosphor-icons/react'
import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'

const colors = ['bg-amber-400', 'bg-primary', 'bg-emerald-400', 'bg-pink-400', 'bg-sky-400']
const PIECES = 20

/** Các mảnh bay ra đều quanh vòng, mảnh xa mảnh gần xen kẽ. Vòng bẹt để không chạm tiêu đề hộp thoại phía trên. */
const pieces = Array.from({ length: PIECES }, (_, index) => {
  const angle = (index / PIECES) * 2 * Math.PI
  const distance = index % 2 === 0 ? 1 : 0.65
  return {
    x: `${Math.round(Math.cos(angle) * 130 * distance)}px`,
    y: `${Math.round(Math.sin(angle) * 56 * distance)}px`,
    className: cn(colors[index % colors.length], index % 3 === 0 ? 'size-2 rounded-full' : 'h-1.5 w-2.5 rounded-[2px]'),
  }
})

/** Dấu tích báo thành công. `isCelebrating` thì nảy lên và tung hoa giấy một lần. */
export function SuccessMark({ isCelebrating = true }: { isCelebrating?: boolean }) {
  return (
    <span aria-hidden className="relative grid size-16 place-items-center">
      {isCelebrating &&
        pieces.map(({ x, y, className }, index) => (
          <span
            key={index}
            className={cn('absolute animate-burst opacity-0', className)}
            style={{ '--x': x, '--y': y } as CSSProperties}
          />
        ))}
      <span
        className={cn(
          'relative grid size-16 place-items-center rounded-full bg-emerald-500/13 text-emerald-600 dark:text-emerald-400',
          isCelebrating && 'animate-pop',
        )}
      >
        <CheckCircleIcon size={34} weight="duotone" />
      </span>
    </span>
  )
}
