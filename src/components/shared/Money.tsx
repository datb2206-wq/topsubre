import { useCurrency } from '@/hooks/use-currency'
import { formatMoney, formatSignedMoney, formatUnitPrice } from '@/lib/format'

/**
 * Số tiền theo loại tiền khách đang chọn trên thanh đầu trang.
 * Riêng trang nạp tiền gọi thẳng formatMoney, vì chuyển khoản luôn bằng VNĐ.
 */
export function Money({ value, isSigned = false }: { value: number; isSigned?: boolean }) {
  const { currency, usdRate } = useCurrency()
  return isSigned ? formatSignedMoney(value, currency, usdRate) : formatMoney(value, currency, usdRate)
}

export function UnitPrice({ rate, isPerMinute = false }: { rate: number; isPerMinute?: boolean }) {
  const { currency, usdRate } = useCurrency()
  return formatUnitPrice(rate, isPerMinute, currency, usdRate)
}
