import { ArrowSquareOutIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { CodeBadge } from '@/components/list/CodeBadge'
import { DetailGrid } from '@/components/list/DetailGrid'
import { ExcelButton, FilterBar, FilterSearch, FilterSelect, PeriodFilter, RefreshButton, SortFilter } from '@/components/list/FilterBar'
import { RecordList } from '@/components/list/RecordList'
import { MetaLine, type RowContent } from '@/components/list/RowLayout'
import { StatusBadge } from '@/components/ui/Badge'
import { buttonClass } from '@/components/ui/button-styles'
import { depositStatusOptions } from '@/config/filters'
import { depositStatusLabels } from '@/config/labels'
import { paths } from '@/config/paths'
import { useExcelExport } from '@/hooks/use-excel-export'
import { useListParams } from '@/hooks/use-list-params'
import { useDeposits } from '@/hooks/use-payments'
import { fetchAll } from '@/lib/fetch-all'
import { formatDateTime, formatMoney, formatTime } from '@/lib/format'
import { paymentService } from '@/services/payments'
import type { Deposit, DepositQuery, DepositStatus } from '@/types'
import { depositSheet, receivedAmount } from './deposit-sheet'

const PAGE_SIZES = [10, 20, 50, 100]

const isDepositStatus = (value: string): value is DepositStatus => Object.hasOwn(depositStatusLabels, value)

function renderRow(deposit: Deposit): RowContent {
  const status = depositStatusLabels[deposit.status]
  return {
    icon: status.icon,
    tone: status.tone,
    isLive: status.isLive,
    title: deposit.method.name,
    meta: (
      <MetaLine>
        <Link to={paths.invoice(deposit.code)} aria-label={`Mở hóa đơn ${deposit.code}`} className="transition-colors hover:text-primary-ink">
          <CodeBadge>
            {deposit.code}
            <ArrowSquareOutIcon size={13} aria-hidden className="text-ink-3" />
          </CodeBadge>
        </Link>
        <time dateTime={deposit.createdAt}>{formatTime(deposit.createdAt)}</time>
      </MetaLine>
    ),
    side: (
      <>
        <span className="text-[15px] font-bold whitespace-nowrap text-ink">{formatMoney(deposit.amount)}</span>
        <span className="@max-4xl/rows:ml-auto @4xl/rows:flex @4xl/rows:w-[170px] @4xl/rows:justify-end">
          <StatusBadge status={status} />
        </span>
      </>
    ),
  }
}

function DepositDetail({ deposit }: { deposit: Deposit }) {
  return (
    <>
      <DetailGrid
        items={[
          { label: 'Số tiền', value: formatMoney(deposit.amount) },
          { label: 'Khuyến mãi', value: deposit.bonus > 0 ? `+${formatMoney(deposit.bonus)}` : 'Không có' },
          { label: 'Thực nhận', value: deposit.status === 'success' ? formatMoney(receivedAmount(deposit)) : 'Chưa cộng tiền' },
          { label: 'Tạo lúc', value: formatDateTime(deposit.createdAt) },
          deposit.paidAt !== null && { label: 'Thanh toán lúc', value: formatDateTime(deposit.paidAt) },
          deposit.status === 'pending' && { label: 'Hết hạn lúc', value: formatDateTime(deposit.expiresAt) },
        ]}
      />
      <Link to={paths.invoice(deposit.code)} className={buttonClass({ variant: 'outline', size: 'sm', className: 'mt-4' })}>
        {deposit.status === 'pending' ? 'Thanh toán tiếp' : 'Xem hóa đơn'}
      </Link>
    </>
  )
}

export function DepositHistory() {
  const list = useListParams(PAGE_SIZES)
  const status = list.get('trang-thai')
  const depositQuery: DepositQuery = { ...list.query, status: isDepositStatus(status) ? status : undefined }
  const query = useDeposits(depositQuery)
  const excel = useExcelExport({ fileName: 'nap-tien', sheetName: 'Nạp tiền', columns: depositSheet })

  return (
    <div className="space-y-5">
      <FilterBar
        actions={
          <>
            <RefreshButton query={query} />
            <ExcelButton
              isLoading={excel.isPending}
              disabled={!query.data?.total}
              onClick={() => excel.mutate(() => fetchAll(paymentService.deposits, depositQuery))}
            />
          </>
        }
      >
        <PeriodFilter list={list} />
        <FilterSelect list={list} filter="trang-thai" label="Trạng thái" options={depositStatusOptions} />
        <SortFilter list={list} />
        <FilterSearch list={list} filter="tim" label="Tìm kiếm" placeholder="Tìm mã đơn, cách nạp..." />
      </FilterBar>
      <RecordList
        list={list}
        query={query}
        unit="giao dịch"
        emptyTitle="Chưa có giao dịch nạp tiền"
        search={{ filter: 'ma', placeholder: 'Tìm mã đơn...' }}
        renderRow={renderRow}
        renderDetail={(deposit) => <DepositDetail deposit={deposit} />}
        getLabel={(deposit) => `hóa đơn ${deposit.code}`}
      />
    </div>
  )
}
