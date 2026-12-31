import { MoonIcon, SunIcon } from '@phosphor-icons/react'
import { useTheme } from '@/hooks/use-theme'

/** Dòng cuối menu trên điện thoại, vì nút nổi sẽ che mất nội dung. */
export function ThemeMenuItem() {
  const { isDark, toggleTheme } = useTheme()
  const TargetIcon = isDark ? SunIcon : MoonIcon
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex shrink-0 cursor-pointer items-center gap-3.5 border-t border-line px-9 py-4 text-sm font-medium text-ink-2 transition-colors hover:text-primary-ink"
    >
      <TargetIcon size={20} aria-hidden />
      {isDark ? 'Giao diện sáng' : 'Giao diện tối'}
    </button>
  )
}
