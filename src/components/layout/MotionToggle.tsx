import { SparkleIcon } from '@phosphor-icons/react'
import { SwitchTrack } from '@/components/ui/SwitchTrack'
import { useMotion } from '@/hooks/use-motion'

/** Công tắc bật tắt hiệu ứng, cho khách dùng máy yếu hoặc không thích chuyển động. */
export function MotionToggle({ className }: { className?: string }) {
  const { isMotionOn, toggleMotion } = useMotion()
  return (
    <button type="button" role="switch" aria-checked={isMotionOn} onClick={toggleMotion} className={className}>
      <SparkleIcon size={18} weight={isMotionOn ? 'fill' : 'regular'} aria-hidden />
      <span className="flex-1 text-left">Hiệu ứng động</span>
      <SwitchTrack isOn={isMotionOn} />
    </button>
  )
}
