import { Link } from 'react-router'
import { paths } from '@/config/paths'
import { site } from '@/config/site'
import { cn } from '@/lib/cn'

interface LogoProps {
  size?: number
  /** Ẩn chữ trên màn hình hẹp, chỉ giữ biểu tượng. */
  isCompact?: boolean
  onClick?: () => void
}

export function Logo({ size = 36, isCompact = false, onClick }: LogoProps) {
  return (
    <Link to={paths.home} onClick={onClick} aria-label={site.name} className="flex w-fit items-center gap-2.5 rounded-lg">
      <img src="/favicon.svg" alt="" width={size} height={size} />
      <span
        className={cn('leading-none font-extrabold tracking-tight text-ink', isCompact && 'max-sm:hidden')}
        style={{ fontSize: size * 0.6 }}
      >
        {site.name}
      </span>
    </Link>
  )
}
