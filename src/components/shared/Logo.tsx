import { Link } from 'react-router'
import { paths } from '@/config/paths'
import { useSite } from '@/hooks/use-site'
import { cn } from '@/lib/cn'

interface LogoProps {
  size?: number
  /** Ẩn chữ trên màn hình hẹp, chỉ giữ biểu tượng. */
  isCompact?: boolean
  onClick?: () => void
}

export function Logo({ size = 36, isCompact = false, onClick }: LogoProps) {
  const site = useSite()
  return (
    <Link to={paths.home} onClick={onClick} aria-label={site.name} className="flex w-fit items-center gap-2.5 rounded-lg">
      <span className="relative">
        <img src="/favicon.svg" alt="" width={size} height={size} className="block" />
        <span aria-hidden className="absolute inset-0 shine overflow-hidden rounded-[28%]" />
      </span>
      <span
        className={cn('leading-none font-extrabold tracking-tight text-ink', isCompact && 'max-sm:hidden')}
        style={{ fontSize: size * 0.6 }}
      >
        {site.name}
      </span>
    </Link>
  )
}
