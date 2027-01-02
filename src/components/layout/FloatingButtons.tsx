import { CaretUpIcon, MoonIcon, SunIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { useTheme } from '@/hooks/use-theme'
import { cn } from '@/lib/cn'
import { isMotionOn } from '@/lib/motion'

/** Cuộn quá mức này thì hiện nút lên đầu trang. */
const SCROLL_THRESHOLD = 100

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: isMotionOn() ? 'smooth' : 'auto' })
}

/** Cụm nút nổi ở góc dưới bên phải: lên đầu trang và đổi giao diện sáng tối. */
export function FloatingButtons({ className }: { className?: string }) {
  const { isDark, toggleTheme } = useTheme()
  const [isScrolled, setIsScrolled] = useState(false)
  const ThemeIcon = isDark ? MoonIcon : SunIcon

  useEffect(() => {
    const update = () => setIsScrolled(window.scrollY > SCROLL_THRESHOLD)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <div className={cn('fixed right-5 bottom-5 z-30 flex flex-col items-center rounded-full bg-primary/25', className)}>
      <button
        type="button"
        aria-label="Lên đầu trang"
        inert={!isScrolled}
        onClick={scrollToTop}
        className={cn(
          'grid w-10 cursor-pointer place-items-center rounded-t-full text-primary-ink transition-all duration-300',
          isScrolled ? 'h-8 opacity-100' : 'h-0 opacity-0',
        )}
      >
        <CaretUpIcon size={18} aria-hidden />
      </button>
      <button
        type="button"
        onClick={(event) => toggleTheme(event.currentTarget)}
        aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
        className="grid size-10 cursor-pointer place-items-center rounded-full bg-primary text-white transition-colors hover:bg-primary-hover"
      >
        <ThemeIcon key={String(isDark)} size={17} weight="bold" aria-hidden className="animate-pop" />
      </button>
    </div>
  )
}
