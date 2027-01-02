import type { BulkPriceInput } from '../types/admin.ts'

export interface PriceInput {
  /** VNĐ cho 1.000 đơn vị. */
  rate: number
  quantity: number
  /** Chỉ dùng cho mắt livestream. */
  minutes?: number | null
}

/** Tổng tiền VNĐ, làm tròn lên. Backend phải tính lại theo đúng công thức này. */
export function calcOrderTotal({ rate, quantity, minutes }: PriceInput): number {
  return Math.ceil((rate * quantity * (minutes ?? 1)) / 1000)
}

/** Giá sau khi trừ chiết khấu riêng của tài khoản. Luôn là số nguyên để nhân không bị lẻ. */
export function discountedRate(rate: number, discountPercent: number): number {
  return Math.round((rate * (100 - discountPercent)) / 100)
}

/** Lãi tính theo phần trăm giá vốn, số âm là đang lỗ. Chưa nhập giá vốn thì là null. */
export function marginPercent({ rate, cost }: { rate: number; cost: number }): number | null {
  return cost > 0 ? Math.round(((rate - cost) / cost) * 100) : null
}

/**
 * Giá bán mới khi chỉnh giá hàng loạt. Không bao giờ về 0, vì giá 0 là cho không.
 * Tính theo giá vốn mà server chưa nhập giá vốn thì giữ giá cũ.
 */
export function adjustedRate({ rate, cost }: { rate: number; cost: number }, { mode, value }: Pick<BulkPriceInput, 'mode' | 'value'>): number {
  if (mode === 'margin' && cost <= 0) return rate
  const base = mode === 'margin' ? cost : rate
  return Math.max(1, Math.round((base * (100 + value)) / 100))
}
