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
  /** Chỉ còn icon nhỏ, dùng khi đứng ngay cạnh mã. */
  isInline?: boolean
  className?: string
}

export function CopyButton({ value, label, hasText = false, isInline = false, className }: CopyButtonProps) {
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
        'inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 text-[13px] font-semibold transition-colors',
        // Lề âm để vùng bấm rộng hơn icon mà không đẩy chữ bên cạnh ra xa.
        isInline ? '-m-1.5 p-1.5 text-ink-3 hover:text-primary-ink' : 'h-8 min-w-8 rounded-lg bg-primary/10 px-2 text-primary-ink hover:bg-primary hover:text-white',
        className,
      )}
    >
      <StateIcon size={isInline ? 13 : 16} weight={isInline ? 'regular' : 'bold'} aria-hidden />
      {hasText && (isCopied ? 'Đã chép' : 'Sao chép')}
    </button>
  )
}
