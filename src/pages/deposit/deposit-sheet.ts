import { depositStatusLabels } from '@/config/labels'
import type { SheetColumn } from '@/lib/xlsx'
import type { Deposit } from '@/types'

/** Số tiền thật sự được cộng, chỉ có khi hóa đơn đã hoàn tất. */
export const receivedAmount = (deposit: Deposit) => (deposit.status === 'success' ? deposit.amount + deposit.bonus : 0)

/** Các cột trong file Excel lịch sử nạp. */
export const depositSheet: SheetColumn<Deposit>[] = [
  { header: 'Mã hóa đơn', width: 14, value: (deposit) => deposit.code },
  { header: 'Ngày tạo', width: 17, value: (deposit) => new Date(deposit.createdAt) },
  { header: 'Cách nạp', width: 14, value: (deposit) => deposit.method.name },
  { header: 'Số tiền (VNĐ)', width: 16, value: (deposit) => deposit.amount },
  { header: 'Khuyến mãi (VNĐ)', width: 18, value: (deposit) => deposit.bonus },
  { header: 'Thực nhận (VNĐ)', width: 18, value: receivedAmount },
  { header: 'Trạng thái', width: 16, value: (deposit) => depositStatusLabels[deposit.status].label },
  { header: 'Thanh toán lúc', width: 17, value: (deposit) => (deposit.paidAt ? new Date(deposit.paidAt) : null) },
]
