import { ArrowSquareOutIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { CodeBadge } from '@/components/list/CodeBadge'
import { ExcelButton, FilterBar, FilterSearch, FilterSelect, PeriodFilter, RefreshButton, SortFilter } from '@/components/list/FilterBar'
import { RecordList } from '@/components/list/RecordList'
import { depositRow } from '@/components/payment/deposit-row'
import { depositSheet } from '@/components/payment/deposit-sheet'
import { DepositDetail } from '@/components/payment/DepositDetail'
import { buttonClass } from '@/components/ui/button-styles'
import { depositStatusOptions, pickKey } from '@/config/filters'
import { depositStatusLabels } from '@/config/labels'
import { paths } from '@/config/paths'
import { useExcelExport } from '@/hooks/use-excel-export'
import { useListParams } from '@/hooks/use-list-params'
import { useDeposits } from '@/hooks/use-payments'
import { fetchAll } from '@/lib/fetch-all'
import { paymentService } from '@/services/payments'
import type { DepositQuery } from '@/types'

const PAGE_SIZES = [10, 20, 50, 100]

function InvoiceCode({ code }: { code: string }) {
  return (
    <Link to={paths.invoice(code)} aria-label={`Mở hóa đơn ${code}`} className="transition-colors hover:text-primary-ink">
      <CodeBadge>
        {code}
        <ArrowSquareOutIcon size={13} aria-hidden className="text-ink-3" />
      </CodeBadge>
    </Link>
  )
}

export function DepositHistory() {
  const list = useListParams(PAGE_SIZES)
  const depositQuery: DepositQuery = { ...list.query, status: pickKey(depositStatusLabels, list.get('trang-thai')) }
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
        renderRow={(deposit) => depositRow(deposit, { code: <InvoiceCode code={deposit.code} /> })}
        renderDetail={(deposit) => (
          <DepositDetail
            deposit={deposit}
            actions={
              <Link to={paths.invoice(deposit.code)} className={buttonClass({ variant: 'outline', size: 'sm' })}>
                {deposit.status === 'pending' ? 'Thanh toán tiếp' : 'Xem hóa đơn'}
              </Link>
            }
          />
        )}
        getLabel={(deposit) => `hóa đơn ${deposit.code}`}
      />
    </div>
  )
}
