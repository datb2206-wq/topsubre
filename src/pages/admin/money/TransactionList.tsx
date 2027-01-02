import { Link } from 'react-router'
import { ExcelButton, FilterBar, FilterSearch, FilterSelect, PeriodFilter, RefreshButton, SortFilter } from '@/components/list/FilterBar'
import { RecordList } from '@/components/list/RecordList'
import { transactionColumns, transactionRow } from '@/components/payment/transaction-row'
import { TransactionDetail } from '@/components/payment/TransactionDetail'
import { UserLink } from '@/components/shared/UserLink'
import { buttonClass } from '@/components/ui/button-styles'
import { pickKey, toOptions } from '@/config/filters'
import { adminPaths } from '@/config/paths'
import { transactionTypes } from '@/config/transactions'
import { useAdminList } from '@/hooks/use-admin'
import { useExcelExport } from '@/hooks/use-excel-export'
import { useListParams } from '@/hooks/use-list-params'
import { fetchAll } from '@/lib/fetch-all'
import type { SheetColumn } from '@/lib/xlsx'
import { adminService } from '@/services/admin'
import type { AdminTransaction, AdminTransactionQuery } from '@/types'

const PAGE_SIZES = [20, 50, 100]

const sheet: SheetColumn<AdminTransaction>[] = [
  { header: 'Khách', width: 18, value: (item) => item.username },
  { header: 'Mã giao dịch', width: 15, value: (item) => item.refCode },
  { header: 'Loại', width: 14, value: (item) => transactionTypes[item.type].label },
  { header: 'Nội dung', width: 60, value: (item) => item.description },
  { header: 'Số tiền (VNĐ)', width: 16, value: (item) => item.amount },
  { header: 'Số dư sau (VNĐ)', width: 17, value: (item) => item.balanceAfter },
  { header: 'Thời gian', width: 17, value: (item) => new Date(item.createdAt) },
]

const renderOwner = (item: AdminTransaction) => <UserLink id={item.userId} username={item.username} />

/** Nút mở hóa đơn hay đơn hàng của giao dịch. Cộng trừ tiền bằng tay thì không có gì để mở. */
function SourceLink({ item }: { item: AdminTransaction }) {
  if (item.type === 'adjust') return null
  const isDeposit = item.type === 'deposit'
  return (
    <Link
      to={`${isDeposit ? adminPaths.deposits : adminPaths.orders}?tim=${item.refCode}`}
      className={buttonClass({ variant: 'outline', size: 'sm' })}
    >
      {isDeposit ? 'Xem hóa đơn' : 'Xem đơn hàng'}
    </Link>
  )
}

/** Biến động số dư của mọi khách. Truyền `userId` để chỉ xem của một người. */
export function TransactionList({ userId }: { userId?: number }) {
  const list = useListParams(PAGE_SIZES)
  const excel = useExcelExport({ fileName: 'bien-dong-so-du', sheetName: 'Biến động số dư', columns: sheet })
  const transactionQuery: AdminTransactionQuery = {
    ...list.query,
    type: pickKey(transactionTypes, list.get('loai')),
    username: list.get('khach').trim() || undefined,
    userId,
  }
  const query = useAdminList('transactions', adminService.transactions, transactionQuery)
  const ownerOf = userId === undefined ? renderOwner : undefined
  return (
    <div className="space-y-5">
      <FilterBar
        actions={
          <>
            <RefreshButton query={query} />
            <ExcelButton
              isLoading={excel.isPending}
              disabled={!query.data?.total}
              onClick={() => excel.mutate(() => fetchAll(adminService.transactions, transactionQuery))}
            />
          </>
        }
      >
        <PeriodFilter list={list} />
        <FilterSelect list={list} filter="loai" label="Loại" options={toOptions(transactionTypes)} />
        {ownerOf && <FilterSearch list={list} filter="khach" label="Khách" placeholder="Tên tài khoản" />}
        <SortFilter list={list} />
      </FilterBar>
      <RecordList
        list={list}
        query={query}
        unit="giao dịch"
        emptyTitle="Chưa có giao dịch nào"
        search={{ filter: 'tim', placeholder: 'Tìm mã, nội dung, tên khách...' }}
        renderRow={(item) => transactionRow(item, ownerOf)}
        renderDetail={(item) => (
          <TransactionDetail item={item} extraItems={[{ label: 'Khách', value: renderOwner(item) }]} actions={<SourceLink item={item} />} />
        )}
        getLabel={(item) => `giao dịch ${item.refCode}`}
        columns={transactionColumns(ownerOf)}
      />
    </div>
  )
}
