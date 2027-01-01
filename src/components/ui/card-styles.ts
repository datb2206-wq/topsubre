import { cn } from '@/lib/cn'

/** Thẻ trắng có viền, dùng ở trang tài khoản, bài viết, điều khoản và API. */
export const plainCardClass = 'rounded-2xl border border-line bg-surface shadow-[var(--card-shadow)] [--line:var(--line-neutral)]'

export const paddedCardClass = cn(plainCardClass, 'p-4 sm:p-6')
