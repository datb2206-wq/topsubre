import { cn } from '@/lib/cn'

export interface Star {
  /** Vị trí tâm sao, tính bằng phần trăm của khung. */
  x: number
  y: number
  /** Cạnh của sao, tính bằng px. */
  size: number
  /** Màu sao, mặc định là vàng. */
  className?: string
}

interface SparklesProps {
  stars: Star[]
  /** Chỉ lấp lánh khi rê chuột vào phần tử cha có class `group`. */
  isOnHover?: boolean
}

const twinkles = ['animate-twinkle-1', 'animate-twinkle-2', 'animate-twinkle-3']
const hoverTwinkles = ['group-hover:animate-twinkle-1', 'group-hover:animate-twinkle-2', 'group-hover:animate-twinkle-3']

/** Sao lấp lánh rải trên khung cha, lần lượt thay nhau sáng. Khung cha phải có class `relative`. */
export function Sparkles({ stars, isOnHover = false }: SparklesProps) {
  const motions = isOnHover ? hoverTwinkles : twinkles
  return (
    <span
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0',
        isOnHover && 'opacity-0 transition-opacity duration-300 group-hover:opacity-100',
      )}
    >
      {stars.map(({ x, y, size, className = 'text-amber-400' }, index) => (
        <svg
          key={index}
          viewBox="0 0 24 24"
          className={cn(
            // Nền tỏa nhẹ quanh sao cho có cảm giác phát sáng.
            'absolute -translate-1/2 bg-radial from-current/45 to-transparent to-60% opacity-0',
            motions[index % motions.length],
            className,
          )}
          style={{ left: `${x}%`, top: `${y}%`, width: size, height: size }}
        >
          <path d="M12 2C13 8.2 15.8 11 22 12 15.8 13 13 15.8 12 22 11 15.8 8.2 13 2 12 8.2 11 11 8.2 12 2Z" fill="currentColor" />
          <circle cx="12" cy="12" r="2.2" fill="#fff" />
        </svg>
      ))}
    </span>
  )
}
