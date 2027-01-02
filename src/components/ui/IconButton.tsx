import type { Icon } from '@phosphor-icons/react'
import { cn } from '@/lib/cn'

interface IconButtonProps {
  icon: Icon
  /** Tên của việc sẽ làm, cũng hiện khi rê chuột, ví dụ "Chuyển Facebook lên trên". */
  label: string
  isDanger?: boolean
  disabled?: boolean
  onClick: () => void
}

/** Nút chỉ có icon, dùng cho hàng nút sửa, xóa, chuyển lên xuống. */
export function IconButton({ icon: ButtonIcon, label, isDanger = false, disabled, onClick }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-ink-3 transition-colors disabled:cursor-not-allowed disabled:opacity-35',
        isDanger ? 'enabled:hover:bg-red-500/10 enabled:hover:text-red-600 dark:enabled:hover:text-red-400' : 'enabled:hover:bg-primary/10 enabled:hover:text-primary-ink',
      )}
    >
      <ButtonIcon size={17} aria-hidden />
    </button>
  )
}
