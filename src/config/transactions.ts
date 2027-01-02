import { ArrowDownLeftIcon, ArrowUpRightIcon, ArrowUUpLeftIcon, type Icon, PlusMinusIcon } from '@phosphor-icons/react'
import type { TransactionType } from '@/types'
import type { Tone } from './labels'

/** Icon và nhãn cho từng loại biến động số dư. */
export const transactionTypes: Record<TransactionType, { label: string; icon: Icon; tone: Tone }> = {
  deposit: { label: 'Nạp tiền', icon: ArrowDownLeftIcon, tone: 'success' },
  order: { label: 'Mua dịch vụ', icon: ArrowUpRightIcon, tone: 'danger' },
  refund: { label: 'Hoàn tiền', icon: ArrowUUpLeftIcon, tone: 'warning' },
  adjust: { label: 'Điều chỉnh', icon: PlusMinusIcon, tone: 'info' },
}

export function amountClass(amount: number): string {
  return amount > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
}
