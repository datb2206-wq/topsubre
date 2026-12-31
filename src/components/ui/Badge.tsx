import type { ReactNode } from 'react'
import type { StatusLabel, Tone } from '@/config/labels'
import { cn } from '@/lib/cn'

const tones: Record<Tone, string> = {
  primary: 'bg-primary/10 text-primary-ink',
  success: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  warning: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
  danger: 'bg-red-500/10 text-red-700 dark:text-red-300',
  info: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
  neutral: 'bg-ink-3/12 text-ink-3',
}

interface BadgeProps {
  tone?: Tone
  /** Chấm tròn phía trước, dùng cho trạng thái. */
  hasDot?: boolean
  className?: string
  children: ReactNode
}

export function Badge({ tone = 'primary', hasDot = false, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs leading-none font-semibold whitespace-nowrap',
        tones[tone],
        className,
      )}
    >
      {hasDot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}

export function StatusBadge({ status }: { status: StatusLabel }) {
  return (
    <Badge tone={status.tone} hasDot>
      {status.label}
    </Badge>
  )
}
