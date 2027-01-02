import type { DepositPromotion } from '../types/payment.ts'
import { formatMoney } from './format.ts'

/** Trả về thông báo lỗi, hoặc null nếu hợp lệ. Backend cần kiểm tra lại. */
export function validateDepositAmount(amount: number, { minAmount, maxAmount }: { minAmount: number; maxAmount: number }): string | null {
  if (!Number.isInteger(amount) || amount <= 0) return 'Vui lòng nhập số tiền'
  if (amount < minAmount) return `Tối thiểu ${formatMoney(minAmount)}`
  if (amount > maxAmount) return `Tối đa ${formatMoney(maxAmount)}`
  return null
}

/** Tiền tặng thêm khi nạp: lấy mốc cao nhất mà số tiền đạt được, làm tròn xuống. */
export function calcDepositBonus(amount: number, promotions: DepositPromotion[]): number {
  const reached = promotions.filter((promotion) => amount >= promotion.minAmount)
  const best = reached.toSorted((a, b) => b.minAmount - a.minAmount)[0]
  return best ? Math.floor((amount * best.percent) / 100) : 0
}
