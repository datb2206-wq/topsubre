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
