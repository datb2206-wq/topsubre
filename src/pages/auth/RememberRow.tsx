import { Link } from 'react-router'
import { paths } from '@/config/paths'

interface RememberRowProps {
  isChecked: boolean
  onChange: (isChecked: boolean) => void
}

export function RememberRow({ isChecked, onChange }: RememberRowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <label className="flex cursor-pointer items-center gap-2 text-base text-ink">
        <input
          type="checkbox"
          checked={isChecked}
          onChange={(event) => onChange(event.target.checked)}
          className="size-4 cursor-pointer accent-primary"
        />
        Giữ đăng nhập
      </label>
      <Link
        to={paths.forgotPassword}
        className="border-b border-dashed border-ink-3/50 text-[13px] text-ink transition-colors hover:text-primary-ink"
      >
        Quên mật khẩu?
      </Link>
    </div>
  )
}
