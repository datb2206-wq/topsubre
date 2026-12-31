import { Link } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { CodeBadge } from '@/components/list/CodeBadge'
import { DetailGrid } from '@/components/list/DetailGrid'
import { FilterBar, FilterSearch, PeriodFilter, RefreshButton, SortFilter } from '@/components/list/FilterBar'
import { RecordList } from '@/components/list/RecordList'
import { type Column, fluidColumn } from '@/components/list/RecordTable'
import { MetaLine, type RowContent } from '@/components/list/RowLayout'
import { LinkedText } from '@/components/shared/LinkedText'
import { Money } from '@/components/shared/Money'
import { Badge } from '@/components/ui/Badge'
import { buttonClass } from '@/components/ui/button-styles'
import { CopyButton } from '@/components/ui/CopyButton'
import { paths } from '@/config/paths'
import { amountClass, transactionTypes } from '@/config/transactions'
import { useListParams } from '@/hooks/use-list-params'
import { useTransactions } from '@/hooks/use-payments'
import { cn } from '@/lib/cn'
import { formatDateTime, formatTime } from '@/lib/format'
import type { Transaction } from '@/types'

const PAGE_SIZES = [10, 20, 50, 100]

function TransactionCode({ code }: { code: string }) {
  return (
    <CodeBadge>
      {code}
      <CopyButton isInline value={code} label="mã giao dịch" />
    </CodeBadge>
  )
}

function Amount({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn('font-bold whitespace-nowrap', amountClass(value), className)}>
      <Money value={value} isSigned />
    </span>
  )
}

function renderRow(item: Transaction): RowContent {
  const { icon, tone } = transactionTypes[item.type]
  return {
    icon,
    tone,
    title: <span className="line-clamp-3 break-words @4xl/rows:line-clamp-1 @4xl/rows:break-all">{item.description}</span>,
    meta: (
      <MetaLine>
        <TransactionCode code={item.refCode} />
        <time dateTime={item.createdAt}>{formatTime(item.createdAt)}</time>
      </MetaLine>
    ),
    side: (
      <>
        <Amount value={item.amount} className="text-[15px] @4xl/rows:ml-6 @4xl/rows:text-right" />
        <span className="text-[13px] font-normal whitespace-nowrap text-ink-3 @4xl/rows:min-w-[170px] @4xl/rows:pl-5 @4xl/rows:text-right">
          Số dư{' '}
          <b className="font-semibold text-ink">
            <Money value={item.balanceAfter} />
          </b>
        </span>
      </>
    ),
  }
}

function TransactionDetail({ item }: { item: Transaction }) {
  const isDeposit = item.type === 'deposit'
  return (
    <>
      <DetailGrid
        items={[
          { label: 'Loại giao dịch', value: transactionTypes[item.type].label },
          { label: 'Số dư trước', value: <Money value={item.balanceAfter - item.amount} /> },
          { label: 'Số dư sau', value: <Money value={item.balanceAfter} /> },
          { label: 'Thời gian', value: formatDateTime(item.createdAt) },
          { label: 'Nội dung', isWide: true, value: <LinkedText text={item.description} /> },
        ]}
      />
      <Link
        to={isDeposit ? paths.invoice(item.refCode) : `${paths.orderHistory}?ma=${item.refCode}`}
        className={buttonClass({ variant: 'outline', size: 'sm', className: 'mt-4' })}
      >
        {isDeposit ? 'Xem hóa đơn' : 'Xem đơn hàng'}
      </Link>
    </>
  )
}

const columns: Column<Transaction>[] = [
  { header: 'Mã giao dịch', cell: (item) => <TransactionCode code={item.refCode} /> },
  {
    header: 'Nội dung',
    className: fluidColumn,
    cell: (item) => (
      <span className="block truncate" title={item.description}>
        {item.description}
      </span>
    ),
  },
  {
    header: 'Loại',
    cell: (item) => <Badge tone={transactionTypes[item.type].tone}>{transactionTypes[item.type].label}</Badge>,
  },
  { header: 'Số tiền', className: 'text-right', cell: (item) => <Amount value={item.amount} /> },
  {
    header: 'Số dư sau',
    className: 'text-right',
    cell: (item) => (
      <span className="font-semibold whitespace-nowrap text-ink">
        <Money value={item.balanceAfter} />
      </span>
    ),
  },
  { header: 'Thời gian', cell: (item) => <span className="text-[13px] font-normal whitespace-nowrap">{formatDateTime(item.createdAt)}</span> },
]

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
          renderRow={renderRow}
          renderDetail={(item) => <TransactionDetail item={item} />}
          getLabel={(item) => `giao dịch ${item.refCode}`}
          columns={columns}
        />
      </div>
    </>
  )
}
