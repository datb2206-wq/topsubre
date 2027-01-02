import { CheckIcon, type Icon, XIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import type { StatusLabel, Tone } from '@/config/labels'
import { cn } from '@/lib/cn'

const tones: Record<Tone, string> = {
  primary: 'bg-primary/10 text-primary-ink',
  success: 'bg-emerald-500/13 text-emerald-700 dark:text-emerald-300',
  warning: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
  danger: 'bg-red-500/12 text-red-700 dark:text-red-300',
  info: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
  neutral: 'bg-ink-3/10 text-ink-3',
}

/** Chấm sáng màu hơn chữ, vì chữ nhỏ cần đậm hơn mới đọc rõ. */
const dots: Record<Tone, string> = {
  primary: 'bg-primary',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
  info: 'bg-blue-500',
  neutral: 'bg-ink-3',
}

/** Vòng sáng lan ra từ chấm tròn. */
export const pingClass =
  'relative before:absolute before:inset-0 before:animate-ping before:rounded-full before:bg-inherit before:opacity-0'

const sizes = {
  sm: 'h-[23px] px-2.5 text-xs',
  md: 'h-7 px-2.5 text-[13px]',
}

interface BadgeProps {
  tone?: Tone
  size?: keyof typeof sizes
  /** Chấm tròn phía trước, dùng cho trạng thái. */
  hasDot?: boolean
  /** Chấm tròn nhấp nháy. */
  isLive?: boolean
  icon?: Icon
  className?: string
  children: ReactNode
}

export function Badge({ tone = 'primary', size = 'sm', hasDot = false, isLive = false, icon: BadgeIcon, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full leading-none font-semibold whitespace-nowrap',
        sizes[size],
        tones[tone],
        className,
      )}
    >
      {hasDot && <span aria-hidden className={cn('size-1.5 rounded-full', dots[tone], isLive && pingClass)} />}
      {BadgeIcon && <BadgeIcon size={14} weight="bold" aria-hidden />}
      {children}
    </span>
  )
}

/** Nhãn của một mục bật hay tắt được. */
export function OnOffBadge({ isOn, children }: { isOn: boolean; children: ReactNode }) {
  return (
    <Badge tone={isOn ? 'success' : 'danger'} size="md" icon={isOn ? CheckIcon : XIcon}>
      {children}
    </Badge>
  )
}

export function StatusBadge({ status }: { status: StatusLabel }) {
  return (
    <Badge tone={status.tone} hasDot isLive={status.isLive}>
      {status.label}
    </Badge>
  )
}
