import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react'
import { type ComponentProps, useState } from 'react'
import { cn } from '@/lib/cn'

const controlClass =
  'w-full rounded-md border border-line bg-surface px-4 text-[15px] font-medium text-ink transition placeholder:font-normal placeholder:text-ink-3/80 focus:border-primary focus:ring-3 focus:ring-primary/15 focus:outline-none aria-invalid:border-red-500 aria-invalid:focus:ring-red-500/15'

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input className={cn(controlClass, 'h-[46px]', className)} {...props} />
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea className={cn(controlClass, 'block min-h-24 resize-y py-3', className)} {...props} />
}

export function Select({ className, ...props }: ComponentProps<'select'>) {
  return <select className={cn(controlClass, 'h-[46px] cursor-pointer', className)} {...props} />
}

export function PasswordInput(props: Omit<ComponentProps<'input'>, 'type'>) {
  const [isVisible, setIsVisible] = useState(false)
  const ToggleIcon = isVisible ? EyeSlashIcon : EyeIcon
  return (
    <div className="flex">
      <Input type={isVisible ? 'text' : 'password'} className="rounded-r-none focus:z-10" {...props} />
      <button
        type="button"
        onClick={() => setIsVisible(!isVisible)}
        aria-label={isVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        className="-ml-px grid w-[54px] shrink-0 cursor-pointer place-items-center rounded-r-md border border-line text-ink-3 transition-colors hover:text-primary-ink"
      >
        <ToggleIcon size={18} aria-hidden />
      </button>
    </div>
  )
}
