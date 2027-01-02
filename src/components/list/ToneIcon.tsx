import type { Icon } from '@phosphor-icons/react'
import type { Tone } from '@/config/labels'
import { cn } from '@/lib/cn'

const tones: Record<Tone, string> = {
  primary: 'bg-primary/13 text-primary',
  success: 'bg-emerald-500/13 text-emerald-500',
  warning: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  danger: 'bg-red-500/14 text-red-500',
  info: 'bg-blue-500/13 text-blue-500',
  neutral: 'bg-ink-3/14 text-ink-3',
}

interface ToneIconProps {
  icon: Icon
  tone: Tone
  /** Icon tự xoay, dành cho việc đang diễn ra. */
  isLive?: boolean
}

/** Icon trong vòng tròn màu ở đầu mỗi dòng. */
export function ToneIcon({ icon: RowIcon, tone, isLive = false }: ToneIconProps) {
  return (
    <span aria-hidden className={cn('grid size-[42px] shrink-0 place-items-center rounded-full', tones[tone])}>
      <RowIcon size={18} className={cn(isLive && 'animate-turn')} />
    </span>
  )
}
