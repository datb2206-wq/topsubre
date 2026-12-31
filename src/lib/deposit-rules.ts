import { formatMoney } from './format.ts'

/** Trả về thông báo lỗi, hoặc null nếu hợp lệ. Backend cần kiểm tra lại. */
export function validateDepositAmount(amount: number, { minAmount, maxAmount }: { minAmount: number; maxAmount: number }): string | null {
  if (!Number.isInteger(amount) || amount <= 0) return 'Vui lòng nhập số tiền'
  if (amount < minAmount) return `Tối thiểu ${formatMoney(minAmount)}`
  if (amount > maxAmount) return `Tối đa ${formatMoney(maxAmount)}`
  return null
}
