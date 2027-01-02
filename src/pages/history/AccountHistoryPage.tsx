import { Link } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { FilterBar, FilterSearch, PeriodFilter, RefreshButton, SortFilter } from '@/components/list/FilterBar'
import { RecordList } from '@/components/list/RecordList'
import { transactionColumns, transactionRow } from '@/components/payment/transaction-row'
import { TransactionDetail } from '@/components/payment/TransactionDetail'
import { buttonClass } from '@/components/ui/button-styles'
import { paths } from '@/config/paths'
import { useListParams } from '@/hooks/use-list-params'
import { useTransactions } from '@/hooks/use-payments'
import type { Transaction } from '@/types'

const PAGE_SIZES = [10, 20, 50, 100]
const columns = transactionColumns<Transaction>()

/** Nút mở hóa đơn hay đơn hàng của giao dịch. Cộng trừ tiền bằng tay thì không có gì để mở. */
function SourceLink({ item }: { item: Transaction }) {
  if (item.type === 'adjust') return null
  const isDeposit = item.type === 'deposit'
  return (
    <Link
      to={isDeposit ? paths.invoice(item.refCode) : `${paths.orderHistory}?ma=${item.refCode}`}
      className={buttonClass({ variant: 'outline', size: 'sm' })}
    >
      {isDeposit ? 'Xem hóa đơn' : 'Xem đơn hàng'}
    </Link>
  )
}

export function AccountHistoryPage() {
  const list = useListParams(PAGE_SIZES)
  const query = useTransactions(list.query)
  return (
    <>
      <PageHeader title="Lịch sử tài khoản" />
      <div className="space-y-6">
        <FilterBar actions={<RefreshButton query={query} />}>
          <PeriodFilter list={list} />
          <SortFilter list={list} />
          <FilterSearch list={list} filter="ma" label="Tìm kiếm" placeholder="Mã giao dịch" />
        </FilterBar>
        <RecordList
          list={list}
          query={query}
          unit="giao dịch"
          emptyTitle="Chưa có giao dịch nào"
          search={{ filter: 'tim', placeholder: 'Tìm mã giao dịch, nội dung...' }}
          renderRow={(item) => transactionRow(item)}
          renderDetail={(item) => <TransactionDetail item={item} actions={<SourceLink item={item} />} />}
          getLabel={(item) => `giao dịch ${item.refCode}`}
          columns={columns}
        />
      </div>
    </>
  )
}
