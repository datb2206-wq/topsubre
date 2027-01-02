import { CheckIcon, CopyIcon, type IconWeight } from '@phosphor-icons/react'
import { useState } from 'react'
import { copyText } from '@/lib/clipboard'
import { cn } from '@/lib/cn'
import { toast } from '@/lib/toast'

interface Look {
  iconSize: number
  iconWeight: IconWeight
  className: string
}

const looks = {
  soft: {
    iconSize: 16,
    iconWeight: 'bold',
    className: 'h-8 min-w-8 gap-1.5 rounded-lg bg-primary/10 px-2 text-[13px] font-semibold text-primary-ink hover:bg-primary hover:text-white',
  },
  /** Chỉ còn icon nhỏ, dùng khi đứng ngay cạnh mã. Lề âm để vùng bấm rộng hơn icon mà không đẩy chữ bên cạnh ra xa. */
  inline: {
    iconSize: 13,
    iconWeight: 'regular',
    className: '-m-1.5 p-1.5 text-ink-3 hover:text-primary-ink',
  },
  /** Nút nhỏ có viền, đứng lẫn trong một dòng. */
  outline: {
    iconSize: 13,
    iconWeight: 'bold',
    className:
      'h-[26px] min-w-[26px] gap-1 rounded-lg border border-line px-[5px] text-xs font-normal text-ink-2 hover:border-primary hover:text-primary-ink sm:px-[7px]',
  },
  /** Ô vuông cao bằng ô nhập đứng cạnh. */
  square: {
    iconSize: 17,
    iconWeight: 'regular',
    className: 'size-[46px] rounded-md border border-line bg-surface text-ink-2 hover:border-primary hover:text-primary-ink',
  },
  /** Tím nhạt, cao bằng ô nhập đứng cạnh. */
  tint: {
    iconSize: 16,
    iconWeight: 'bold',
    className: 'h-[46px] gap-[7px] rounded-lg bg-primary/12 px-[19px] text-[15px] font-semibold text-primary-deep hover:bg-primary/20',
  },
  /** Nút chính, cao bằng ô nhập đứng cạnh. */
  strong: {
    iconSize: 17,
    iconWeight: 'bold',
    className: 'h-[46px] gap-1.5 rounded-md bg-strong px-5 text-[15px] font-semibold text-white hover:bg-strong-hover',
  },
} satisfies Record<string, Look>

export type CopyButtonLook = keyof typeof looks

interface CopyButtonProps {
  value: string
  /** Tên của giá trị được sao chép, ví dụ "số tài khoản". */
  label: string
  look?: CopyButtonLook
  /** Hiện chữ "Sao chép" bên cạnh icon. */
  hasText?: boolean
  className?: string
}

export function CopyButton({ value, label, look = 'soft', hasText = false, className }: CopyButtonProps) {
  const [isCopied, setIsCopied] = useState(false)
  const StateIcon = isCopied ? CheckIcon : CopyIcon
  const { iconSize, iconWeight, className: lookClassName } = looks[look]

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
      // Giá trị chưa tải xong thì chưa có gì để sao chép.
      disabled={value === ''}
      aria-label={`Sao chép ${label}`}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap transition-colors',
        'disabled:pointer-events-none disabled:opacity-55',
        lookClassName,
        className,
      )}
    >
      <StateIcon size={iconSize} weight={iconWeight} aria-hidden className={cn(isCopied && 'animate-pop')} />
      {hasText && <span>{isCopied ? 'Đã chép' : 'Sao chép'}</span>}
    </button>
  )
}
