import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react'
import { type ComponentProps, useState } from 'react'
import { AUTHENTICATOR_CODE_LENGTH } from '@/lib/account-rules'
import { cn } from '@/lib/cn'

const controlClass =
  'w-full min-w-0 border border-line bg-surface text-[15px] text-ink transition placeholder:font-normal placeholder:text-ink-3/85 focus:border-primary focus:ring-3 focus:ring-primary/15 focus:outline-none aria-invalid:border-red-500 aria-invalid:focus:ring-red-500/15'

const sizes = {
  md: 'h-[46px] rounded-md px-4 font-medium',
  /** Cho bộ lọc và thanh công cụ của danh sách. */
  sm: 'h-[42px] rounded-lg px-3',
}

interface ControlSize {
  controlSize?: keyof typeof sizes
}

export function Input({ className, controlSize = 'md', ...props }: ComponentProps<'input'> & ControlSize) {
  return <input className={cn(controlClass, sizes[controlSize], className)} {...props} />
}

/** Ô chỉ để xem và sao chép, ví dụ API key. */
export function ReadOnlyInput({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      readOnly
      spellCheck={false}
      className={cn(
        'h-[46px] w-full min-w-0 rounded-md border border-line bg-fill px-4 font-mono text-sm text-ink transition',
        'placeholder:font-sans placeholder:text-ink-3 focus:border-primary focus:ring-3 focus:ring-primary/15 focus:outline-none',
        className,
      )}
      {...props}
    />
  )
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea className={cn(controlClass, 'block min-h-24 resize-y rounded-md px-4 py-3 font-medium', className)} {...props} />
}

export function Select({ className, controlSize = 'md', ...props }: ComponentProps<'select'> & ControlSize) {
  return <select className={cn(controlClass, sizes[controlSize], 'select-caret cursor-pointer', className)} {...props} />
}

interface CodeInputProps extends Omit<ComponentProps<'input'>, 'type' | 'onChange' | 'className'> {
  onCodeChange: (code: string) => void
}

/** Ô nhập mã của ứng dụng xác thực, chỉ nhận số. */
export function CodeInput({ onCodeChange, ...props }: CodeInputProps) {
  return (
    <Input
      inputMode="numeric"
      autoComplete="one-time-code"
      placeholder="123456"
      onChange={(event) => onCodeChange(event.target.value.replace(/\D/g, '').slice(0, AUTHENTICATOR_CODE_LENGTH))}
      className="tracking-[0.3em] tabular-nums"
      {...props}
    />
  )
}

interface PasswordInputProps extends Omit<ComponentProps<'input'>, 'type' | 'className'> {
  /** Nút hiện mật khẩu nằm trong ô nhập, thay vì là một ô riêng bên cạnh. */
  isInset?: boolean
}

export function PasswordInput({ isInset = false, ...props }: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false)
  const ToggleIcon = isVisible ? EyeSlashIcon : EyeIcon
  return (
    <div className="relative flex">
      <Input type={isVisible ? 'text' : 'password'} className={isInset ? 'pr-12' : 'rounded-r-none focus:z-10'} {...props} />
      <button
        type="button"
        onClick={() => setIsVisible(!isVisible)}
        aria-label={isVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        className={cn(
          'grid shrink-0 cursor-pointer place-items-center text-ink-3 transition-colors hover:text-primary-ink',
          isInset ? 'absolute inset-y-0 right-0 w-12 rounded-md' : '-ml-px w-[54px] rounded-r-md border border-line',
        )}
      >
        <ToggleIcon size={18} aria-hidden />
      </button>
    </div>
  )
}
