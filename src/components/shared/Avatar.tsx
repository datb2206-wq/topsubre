import { cn } from '@/lib/cn'

interface AvatarProps {
  username: string
  size?: number
  /** Màu nền và độ bo góc. */
  className?: string
}

/** Ảnh đại diện bằng hai chữ cái đầu của tên tài khoản. */
export function Avatar({ username, size = 40, className = 'rounded-full bg-[#14b8a6]' }: AvatarProps) {
  return (
    <span
      aria-hidden
      className={cn('grid shrink-0 place-items-center font-bold text-white', className)}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {username.slice(0, 2).toUpperCase()}
    </span>
  )
}
