import type { ReactNode } from 'react'
import { DetailGrid, type DetailGridItem } from '@/components/list/DetailGrid'
import { formatDateTime, formatMoney } from '@/lib/format'
import type { Deposit } from '@/types'
import { receivedAmount } from './deposit-sheet'

interface DepositDetailProps {
  deposit: Deposit
  /** Các mục đứng đầu, chỉ có trong khu quản trị. */
  extraItems?: DetailGridItem[]
  /** Các nút phía dưới. */
  actions: ReactNode
}

/** Phần mở ra khi bấm vào một hóa đơn. */
export function DepositDetail({ deposit, extraItems = [], actions }: DepositDetailProps) {
  return (
    <>
      <DetailGrid
        items={[
          ...extraItems,
          { label: 'Số tiền', value: formatMoney(deposit.amount) },
          { label: 'Khuyến mãi', value: deposit.bonus > 0 ? `+${formatMoney(deposit.bonus)}` : 'Không có' },
          { label: 'Thực nhận', value: deposit.status === 'success' ? formatMoney(receivedAmount(deposit)) : 'Chưa cộng tiền' },
          { label: 'Tạo lúc', value: formatDateTime(deposit.createdAt) },
          deposit.paidAt !== null && { label: 'Thanh toán lúc', value: formatDateTime(deposit.paidAt) },
          deposit.status === 'pending' && { label: 'Hết hạn lúc', value: formatDateTime(deposit.expiresAt) },
        ]}
      />
      <div className="mt-4 flex flex-wrap gap-2.5 empty:hidden">{actions}</div>
    </>
  )
}
