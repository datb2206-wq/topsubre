import { formatDateTime } from '@/lib/format'
import type { UserLock } from '@/types'

/** Lý do và thời hạn khóa của một tài khoản. */
export function LockNotice({ lock: { reason, until } }: { lock: UserLock }) {
  return (
    <p className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
      Đang khóa: {reason}. {until ? `Tự mở lúc ${formatDateTime(until)}.` : 'Khóa tới khi mở bằng tay.'}
    </p>
  )
}
