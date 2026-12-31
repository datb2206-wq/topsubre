import { type Column, DataTable } from '@/components/shared/DataTable'
import { StatusBadge } from '@/components/ui/Badge'
import { depositStatusLabels } from '@/config/labels'
import { usePageParam } from '@/hooks/use-page-param'
import { useDeposits } from '@/hooks/use-payments'
import { formatDateTime, formatMoney } from '@/lib/format'
import type { Deposit } from '@/types'

const PAGE_SIZE = 8

const received = (deposit: Deposit) => (deposit.status === 'success' ? formatMoney(deposit.amount + deposit.bonus) : '--')

const columns: Column<Deposit>[] = [
  { header: 'Mã giao dịch', cell: (item) => <span className="font-semibold text-ink">{item.code}</span> },
  { header: 'Thời gian', cell: (item) => <span className="whitespace-nowrap">{formatDateTime(item.createdAt)}</span> },
  { header: 'Ngân hàng', cell: (item) => item.bankCode },
  { header: 'Số tiền', cell: (item) => <span className="whitespace-nowrap">{formatMoney(item.amount)}</span>, className: 'text-right' },
  { header: 'Khuyến mãi', cell: (item) => (item.bonus > 0 ? `+${formatMoney(item.bonus)}` : '--'), className: 'text-right whitespace-nowrap' },
  {
    header: 'Thực nhận',
    cell: (item) => <span className="font-semibold whitespace-nowrap text-ink">{received(item)}</span>,
    className: 'text-right',
  },
  { header: 'Trạng thái', cell: (item) => <StatusBadge status={depositStatusLabels[item.status]} /> },
]

export function DepositHistory() {
  const [page, setPage] = usePageParam()
  const query = useDeposits({ page, pageSize: PAGE_SIZE })
  return (
    <DataTable
      query={query}
      columns={columns}
      unit="giao dịch"
      emptyTitle="Chưa có giao dịch nạp tiền"
      onPageChange={setPage}
      renderCard={(item) => (
        <>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[15px] font-bold text-ink">{formatMoney(item.amount)}</p>
              {item.bonus > 0 && <p className="text-xs text-emerald-700 dark:text-emerald-400">Khuyến mãi +{formatMoney(item.bonus)}</p>}
            </div>
            <StatusBadge status={depositStatusLabels[item.status]} />
          </div>
          <p className="mt-2 text-xs text-ink-3">
            {item.code} · {item.bankCode} · {formatDateTime(item.createdAt)}
          </p>
        </>
      )}
    />
  )
}
