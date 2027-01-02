import { CodeBadge } from '@/components/list/CodeBadge'
import { Money } from '@/components/shared/Money'
import { CopyButton } from '@/components/ui/CopyButton'
import { amountClass } from '@/config/transactions'
import { cn } from '@/lib/cn'

export function TransactionCode({ code }: { code: string }) {
  return (
    <CodeBadge>
      {code}
      <CopyButton look="inline" value={code} label="mã giao dịch" />
    </CodeBadge>
  )
}

/** Số tiền có dấu, xanh là cộng, đỏ là trừ. */
export function TransactionAmount({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn('font-bold whitespace-nowrap', amountClass(value), className)}>
      <Money value={value} isSigned />
    </span>
  )
}
