/** Cách hiện một dòng biến động số dư, dùng chung cho trang của khách và khu quản trị. */
import type { ReactNode } from 'react'
import { type Column, fluidColumn } from '@/components/list/RecordTable'
import { MetaLine, type RowContent } from '@/components/list/RowLayout'
import { Money } from '@/components/shared/Money'
import { Badge } from '@/components/ui/Badge'
import { transactionTypes } from '@/config/transactions'
import { formatDateTime, formatTime } from '@/lib/format'
import type { Transaction } from '@/types'
import { TransactionAmount, TransactionCode } from './TransactionLabels'

export function transactionRow<T extends Transaction>(item: T, renderOwner?: (item: T) => ReactNode): RowContent {
  const { icon, tone } = transactionTypes[item.type]
  return {
    icon,
    tone,
    title: <span className="line-clamp-3 break-words @4xl/rows:line-clamp-1 @4xl/rows:break-all">{item.description}</span>,
    meta: (
      <MetaLine>
        <TransactionCode code={item.refCode} />
        {renderOwner?.(item)}
        <time dateTime={item.createdAt}>{formatTime(item.createdAt)}</time>
      </MetaLine>
    ),
    side: (
      <>
        <TransactionAmount value={item.amount} className="text-[15px] @4xl/rows:ml-6 @4xl/rows:text-right" />
        <span className="text-[13px] font-normal whitespace-nowrap text-ink-3 @4xl/rows:min-w-[170px] @4xl/rows:pl-5 @4xl/rows:text-right">
          Số dư{' '}
          <b className="font-semibold text-ink">
            <Money value={item.balanceAfter} />
          </b>
        </span>
      </>
    ),
  }
}

export function transactionColumns<T extends Transaction>(renderOwner?: (item: T) => ReactNode): Column<T>[] {
  return [
    { header: 'Mã giao dịch', cell: (item) => <TransactionCode code={item.refCode} /> },
    ...(renderOwner ? [{ header: 'Khách', cell: renderOwner }] : []),
    {
      header: 'Nội dung',
      className: fluidColumn,
      cell: (item) => (
        <span className="block truncate" title={item.description}>
          {item.description}
        </span>
      ),
    },
    {
      header: 'Loại',
      cell: (item) => <Badge tone={transactionTypes[item.type].tone}>{transactionTypes[item.type].label}</Badge>,
    },
    { header: 'Số tiền', className: 'text-right', cell: (item) => <TransactionAmount value={item.amount} /> },
    {
      header: 'Số dư sau',
      className: 'text-right',
      cell: (item) => (
        <span className="font-semibold whitespace-nowrap text-ink">
          <Money value={item.balanceAfter} />
        </span>
      ),
    },
    { header: 'Thời gian', cell: (item) => <span className="text-[13px] font-normal whitespace-nowrap">{formatDateTime(item.createdAt)}</span> },
  ]
}
