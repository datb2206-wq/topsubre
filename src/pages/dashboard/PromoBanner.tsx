import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Sparkles, type Star } from '@/components/shared/Sparkles'
import { Skeleton } from '@/components/ui/Skeleton'
import { useBanners } from '@/hooks/use-content'
import { useMotion } from '@/hooks/use-motion'
import { cn } from '@/lib/cn'

const ROTATE_MS = 5000
const frameClass = 'aspect-[800/300] rounded-xl md:aspect-[1200/160]'

/** Nằm sát mép trên và hai bên, chỗ ít khi có chữ. */
const stars: Star[] = [
  { x: 3, y: 24, size: 28, className: 'text-white' },
  { x: 20, y: 16, size: 24 },
  { x: 72, y: 17, size: 32, className: 'text-white' },
  { x: 97, y: 22, size: 28 },
]

/** Khung banner quảng cáo. Có nhiều banner thì tự chuyển, rê chuột hoặc chọn vào thì dừng. */
export function PromoBanner() {
  const { data: banners, isPending } = useBanners()
  const { isMotionOn } = useMotion()
  const [index, setIndex] = useState(0)
  const frameRef = useRef<HTMLElement>(null)
  const count = banners?.length ?? 0

  useEffect(() => {
    if (count < 2 || !isMotionOn) return
    const timer = setInterval(() => {
      if (!frameRef.current?.matches(':hover, :focus-within')) setIndex((index + 1) % count)
    }, ROTATE_MS)
    return () => clearInterval(timer)
  }, [count, index, isMotionOn])

  if (isPending) return <Skeleton className={frameClass} />
  if (!banners || count === 0) return null

  return (
    <section
      ref={frameRef}
      aria-label="Quảng cáo"
      className={cn('relative overflow-hidden shadow-[var(--card-shadow)]', frameClass)}
    >
      <div className="absolute inset-0 isolate">
        {banners.map((banner, position) => (
          <Link
            key={banner.id}
            to={banner.linkUrl}
            target={/^https?:/.test(banner.linkUrl) ? '_blank' : undefined}
            inert={position !== index}
            // Banner mới hiện dần đè lên banner cũ, banner cũ chỉ ẩn khi đã bị che hết.
            className={cn(
              'absolute inset-0 transition-opacity',
              position === index ? 'z-1 duration-700' : 'opacity-0 delay-700 duration-0',
            )}
          >
            <picture>
              <source media="(max-width: 767px)" srcSet={banner.mobileImageUrl} />
              <img src={banner.imageUrl} alt={banner.title} className="size-full object-cover" />
            </picture>
          </Link>
        ))}
      </div>
      {/* Đổi banner thì dựng lại, để vệt sáng luôn lướt qua ngay sau khi banner mới hiện ra. */}
      <span key={index} aria-hidden className="pointer-events-none absolute inset-0 shine [--shine-delay:0.5s] [--shine-width:7%]" />
      <Sparkles stars={stars} />
      {count > 1 && (
        <div className="absolute inset-x-0 bottom-0 flex justify-center">
          {banners.map((banner, position) => (
            <button
              key={banner.id}
              type="button"
              aria-label={`Banner ${position + 1}`}
              aria-current={position === index}
              onClick={() => setIndex(position)}
              className="flex size-6 cursor-pointer items-end justify-center pb-1.5"
            >
              <span className={cn('h-1.5 rounded-full bg-white transition-all', position === index ? 'w-4' : 'w-1.5 opacity-55')} />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
