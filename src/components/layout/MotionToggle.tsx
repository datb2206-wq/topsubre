import { SparkleIcon } from '@phosphor-icons/react'
import { useMotion } from '@/hooks/use-motion'
import { cn } from '@/lib/cn'

/** Công tắc bật tắt hiệu ứng, cho khách dùng máy yếu hoặc không thích chuyển động. */
export function MotionToggle({ className }: { className?: string }) {
  const { isMotionOn, toggleMotion } = useMotion()
  return (
    <button type="button" role="switch" aria-checked={isMotionOn} onClick={toggleMotion} className={className}>
      <SparkleIcon size={18} weight={isMotionOn ? 'fill' : 'regular'} aria-hidden />
      <span className="flex-1 text-left">Hiệu ứng động</span>
      <span aria-hidden className={cn('h-5 w-9 rounded-full p-0.5 transition-colors', isMotionOn ? 'bg-strong' : 'bg-ink-3/35')}>
        <span className={cn('block size-4 rounded-full bg-white transition-transform', isMotionOn && 'translate-x-4')} />
      </span>
    </button>
  )
}
