import { cn } from '@/lib/cn'

interface AvatarProps {
  username: string
  size?: number
  fontSize?: number
  /** Màu nền, màu chữ và độ bo góc. */
  className?: string
}

/** Ảnh đại diện bằng hai chữ cái đầu của tên tài khoản. */
export function Avatar({
  username,
  size = 40,
  fontSize = size * 0.4,
  className = 'rounded-full bg-[#14b8a6] text-white',
}: AvatarProps) {
  return (
    <span
      aria-hidden
      className={cn('grid shrink-0 place-items-center font-bold', className)}
      style={{ width: size, height: size, fontSize }}
    >
      {username.slice(0, 2).toUpperCase()}
    </span>
  )
}
