import { PageHeader } from '@/components/layout/PageHeader'
import { type Column, DataTable } from '@/components/shared/DataTable'
import { Money } from '@/components/shared/Money'
import { amountClass, transactionTypes } from '@/config/transactions'
import { usePageParam } from '@/hooks/use-page-param'
import { useTransactions } from '@/hooks/use-payments'
import { cn } from '@/lib/cn'
import { formatDateTime } from '@/lib/format'
import type { Transaction } from '@/types'

function TransactionTypeLabel({ type }: { type: Transaction['type'] }) {
  const { label, icon: TypeIcon, className } = transactionTypes[type]
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap text-ink">
      <span className={cn('grid size-8 place-items-center rounded-lg', className)}>
        <TypeIcon size={17} weight="duotone" aria-hidden />
      </span>
      {label}
    </span>
  )
}

function Amount({ value }: { value: number }) {
  return (
    <span className={cn('font-semibold whitespace-nowrap', amountClass(value))}>
      <Money value={value} isSigned />
    </span>
  )
}

const columns: Column<Transaction>[] = [
  { header: 'Thời gian', cell: (item) => <span className="whitespace-nowrap">{formatDateTime(item.createdAt)}</span> },
  { header: 'Loại', cell: (item) => <TransactionTypeLabel type={item.type} /> },
  { header: 'Nội dung', cell: (item) => item.description },
  { header: 'Mã tham chiếu', cell: (item) => <span className="font-semibold text-ink">{item.refCode}</span> },
  { header: 'Số tiền', cell: (item) => <Amount value={item.amount} />, className: 'text-right' },
  {
    header: 'Số dư sau',
    cell: (item) => (
      <span className="whitespace-nowrap">
        <Money value={item.balanceAfter} />
      </span>
    ),
    className: 'text-right',
  },
]

export function AccountHistoryPage() {
  const [page, setPage] = usePageParam()
  const query = useTransactions({ page })
  return (
    <>
      <PageHeader title="Lịch sử tài khoản" />
      <section className="soft-card p-4 sm:p-5">
        <DataTable
          query={query}
          columns={columns}
          unit="giao dịch"
          emptyTitle="Chưa có biến động số dư"
          onPageChange={setPage}
          renderCard={(item) => (
            <>
              <div className="flex items-center justify-between gap-3 text-sm">
                <TransactionTypeLabel type={item.type} />
                <Amount value={item.amount} />
              </div>
              <p className="mt-3 text-sm">
                {item.description} ({item.refCode})
              </p>
              <p className="mt-1 flex justify-between gap-3 text-xs text-ink-3">
                <span>{formatDateTime(item.createdAt)}</span>
                <span>
                  Số dư sau: <Money value={item.balanceAfter} />
                </span>
              </p>
            </>
          )}
        />
      </section>
    </>
  )
}
