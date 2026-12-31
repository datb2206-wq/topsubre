import { cn } from '@/lib/cn'

const variants = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  strong: 'bg-strong text-white hover:bg-strong-hover',
  accent: 'bg-accent text-white hover:bg-accent-hover',
  outline: 'border border-line bg-surface text-ink-2 hover:border-primary hover:text-primary-ink',
  soft: 'bg-primary/10 text-primary-ink hover:bg-primary/20',
}

const sizes = {
  sm: 'h-9 px-3.5 text-[13px]',
  md: 'h-10 px-4 text-sm',
  /** Cao bằng các ô lọc đứng cạnh. */
  field: 'h-[42px] px-4 text-[15px]',
  /** Nút chính của form, đứng cạnh ô nhập cao 46px. */
  form: 'h-11 px-[18px] text-[15px]',
  /** Nút "Đã hiểu" của các popup thông báo. */
  popup: 'h-[42px] px-6 text-base tracking-wide',
  lg: 'h-12 px-6 text-base',
}

export interface ButtonStyleOptions {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  /** Chiếm hết chiều ngang. */
  block?: boolean
  /** Bo tròn hai đầu. */
  pill?: boolean
  className?: string
}

/** Dùng chung cho <Button> và các <Link> có hình dạng nút. */
export function buttonClass({
  variant = 'primary',
  size = 'md',
  block = false,
  pill = false,
  className,
}: ButtonStyleOptions = {}) {
  return cn(
    'inline-flex cursor-pointer items-center justify-center gap-2 font-semibold whitespace-nowrap transition duration-200 active:scale-[0.98]',
    'disabled:cursor-not-allowed disabled:opacity-55 disabled:active:scale-100',
    variants[variant],
    sizes[size],
    pill ? 'rounded-full' : size === 'lg' ? 'rounded-md' : 'rounded-lg',
    block && 'w-full',
    className,
  )
}
