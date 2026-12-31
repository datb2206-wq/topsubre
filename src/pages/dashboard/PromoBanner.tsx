import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Skeleton } from '@/components/ui/Skeleton'
import { useBanners } from '@/hooks/use-content'
import { cn } from '@/lib/cn'

const ROTATE_MS = 5000
const frameClass = 'aspect-[800/300] rounded-xl md:aspect-[1200/160]'

/** Khung banner quảng cáo. Có nhiều banner thì tự chuyển, rê chuột hoặc chọn vào thì dừng. */
export function PromoBanner() {
  const { data: banners, isPending } = useBanners()
  const [index, setIndex] = useState(0)
  const frameRef = useRef<HTMLElement>(null)
  const count = banners?.length ?? 0

  useEffect(() => {
    if (count < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => {
      if (!frameRef.current?.matches(':hover, :focus-within')) setIndex((index + 1) % count)
    }, ROTATE_MS)
    return () => clearInterval(timer)
  }, [count, index])

  if (isPending) return <Skeleton className={frameClass} />
  if (!banners || count === 0) return null

  return (
    <section
      ref={frameRef}
      aria-label="Quảng cáo"
      className={cn('relative overflow-hidden shadow-[var(--card-shadow)]', frameClass)}
    >
      {banners.map((banner, position) => (
        <Link
          key={banner.id}
          to={banner.linkUrl}
          target={/^https?:/.test(banner.linkUrl) ? '_blank' : undefined}
          inert={position !== index}
          className={cn('absolute inset-0 transition-opacity duration-700', position !== index && 'opacity-0')}
        >
          <picture>
            <source media="(max-width: 767px)" srcSet={banner.mobileImageUrl} />
            <img src={banner.imageUrl} alt={banner.title} className="size-full object-cover" />
          </picture>
        </Link>
      ))}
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
