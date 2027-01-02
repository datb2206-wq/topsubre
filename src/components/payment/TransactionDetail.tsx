import type { ReactNode } from 'react'
import { DetailGrid, type DetailGridItem } from '@/components/list/DetailGrid'
import { Money } from '@/components/shared/Money'
import { RichText } from '@/components/shared/RichText'
import { transactionTypes } from '@/config/transactions'
import { formatDateTime } from '@/lib/format'
import type { Transaction } from '@/types'

interface TransactionDetailProps {
  item: Transaction
  /** Các mục đứng đầu, chỉ có trong khu quản trị. */
  extraItems?: DetailGridItem[]
  /** Link tới đơn hàng hay hóa đơn liên quan. */
  actions: ReactNode
}

/** Phần mở ra khi bấm vào một giao dịch. */
export function TransactionDetail({ item, extraItems = [], actions }: TransactionDetailProps) {
  return (
    <>
      <DetailGrid
        items={[
          ...extraItems,
          { label: 'Loại giao dịch', value: transactionTypes[item.type].label },
          { label: 'Số dư trước', value: <Money value={item.balanceAfter - item.amount} /> },
          { label: 'Số dư sau', value: <Money value={item.balanceAfter} /> },
          { label: 'Thời gian', value: formatDateTime(item.createdAt) },
          { label: 'Nội dung', isWide: true, value: <RichText text={item.description} /> },
        ]}
      />
      <div className="mt-4 flex flex-wrap gap-2.5 empty:hidden">{actions}</div>
    </>
  )
}
