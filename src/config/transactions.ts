import { ArrowUUpLeftIcon, type Icon, ShoppingCartSimpleIcon, WalletIcon } from '@phosphor-icons/react'
import type { TransactionType } from '@/types'

/** Icon và nhãn cho từng loại biến động số dư. */
export const transactionTypes: Record<TransactionType, { label: string; icon: Icon; className: string }> = {
  deposit: { label: 'Nạp tiền', icon: WalletIcon, className: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300' },
  order: { label: 'Đặt đơn', icon: ShoppingCartSimpleIcon, className: 'bg-primary/12 text-primary-ink' },
  refund: { label: 'Hoàn tiền', icon: ArrowUUpLeftIcon, className: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
}

export function amountClass(amount: number): string {
  return amount > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-ink'
}
