import { getPlatformStyle } from '@/config/platforms'

export function PlatformIcon({ slug, size }: { slug: string; size: number }) {
  const { icon: LogoIcon, background } = getPlatformStyle(slug)
  return (
    <span
      aria-hidden
      className="inline-grid shrink-0 place-items-center text-white dark:ring-1 dark:ring-white/15"
      style={{ width: size, height: size, borderRadius: size * 0.28, background }}
    >
      <LogoIcon size={size * 0.68} weight="fill" />
    </span>
  )
}
