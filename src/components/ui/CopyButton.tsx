import { CheckIcon, CopyIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { copyText } from '@/lib/clipboard'
import { cn } from '@/lib/cn'
import { toast } from '@/lib/toast'

interface CopyButtonProps {
  value: string
  /** Tên của giá trị được sao chép, ví dụ "số tài khoản". */
  label: string
  /** Hiện chữ "Sao chép" bên cạnh icon. */
  hasText?: boolean
  className?: string
}

export function CopyButton({ value, label, hasText = false, className }: CopyButtonProps) {
  const [isCopied, setIsCopied] = useState(false)
  const StateIcon = isCopied ? CheckIcon : CopyIcon

  async function handleCopy() {
    if (await copyText(value)) {
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 1500)
      toast.success(`Đã sao chép ${label}`)
    } else {
      toast.error('Trình duyệt chặn sao chép, vui lòng chọn và sao chép thủ công')
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Sao chép ${label}`}
      className={cn(
        'inline-flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-primary/10 px-2 text-[13px] font-semibold text-primary-ink transition-colors hover:bg-primary hover:text-white',
        className,
      )}
    >
      <StateIcon size={16} weight="bold" aria-hidden />
      {hasText && (isCopied ? 'Đã chép' : 'Sao chép')}
    </button>
  )
}
