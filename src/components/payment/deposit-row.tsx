/** Cách hiện một hóa đơn nạp tiền, dùng chung cho trang của khách và khu quản trị. */
import type { ReactNode } from 'react'
import { MetaLine, type RowContent } from '@/components/list/RowLayout'
import { StatusBadge } from '@/components/ui/Badge'
import { depositStatusLabels } from '@/config/labels'
import { formatMoney, formatTime } from '@/lib/format'
import type { Deposit } from '@/types'

interface DepositRowExtras {
  /** Ô mã hóa đơn, trang của khách thì bấm vào được. */
  code: ReactNode
  /** Người nạp. */
  owner?: ReactNode
}

export function depositRow(deposit: Deposit, { code, owner }: DepositRowExtras): RowContent {
  const status = depositStatusLabels[deposit.status]
  return {
    icon: status.icon,
    tone: status.tone,
    isLive: status.isLive,
    title: deposit.method.name,
    meta: (
      <MetaLine>
        {code}
        {owner}
        <time dateTime={deposit.createdAt}>{formatTime(deposit.createdAt)}</time>
      </MetaLine>
    ),
    side: (
      <>
        <span className="text-[15px] font-bold whitespace-nowrap text-ink">{formatMoney(deposit.amount)}</span>
        <span className="@max-4xl/rows:ml-auto @4xl/rows:flex @4xl/rows:w-[170px] @4xl/rows:justify-end">
          <StatusBadge status={status} />
        </span>
      </>
    ),
  }
}
