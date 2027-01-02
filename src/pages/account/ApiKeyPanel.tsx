import { ArrowRightIcon, WarningIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { ApiKeyField } from '@/components/shared/ApiKeyField'
import { RenewApiKey } from '@/components/shared/RenewApiKey'
import { paths } from '@/config/paths'
import type { User } from '@/types'

export function ApiKeyPanel({ user }: { user: User }) {
  return (
    <div className="text-sm">
      <ApiKeyField isLabelHidden copyLook="tint" />
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <RenewApiKey user={user} size="form" />
        <Link to={paths.apiDocs} className="inline-flex items-center gap-1.5 font-semibold text-primary-ink hover:underline">
          Xem tài liệu API
          <ArrowRightIcon size={16} aria-hidden />
        </Link>
      </div>
      <p className="mt-4 flex items-start gap-2 text-[13px] leading-5 font-normal text-ink-3">
        <WarningIcon size={16} weight="duotone" aria-hidden className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
        Đổi key ngay nếu bạn nghi ngờ key đã bị lộ.
      </p>
    </div>
  )
}
