import { CheckCircleIcon, ProhibitIcon } from '@phosphor-icons/react'
import { ConfirmModal } from '@/components/form/ConfirmModal'
import { NumberField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { CodeBadge } from '@/components/list/CodeBadge'
import { ExcelButton, FilterBar, FilterSearch, FilterSelect, PeriodFilter, RefreshButton, SortFilter } from '@/components/list/FilterBar'
import { RecordList } from '@/components/list/RecordList'
import { depositRow } from '@/components/payment/deposit-row'
import { depositSheet } from '@/components/payment/deposit-sheet'
import { DepositDetail } from '@/components/payment/DepositDetail'
import { UserLink } from '@/components/shared/UserLink'
import { Button } from '@/components/ui/Button'
import { CopyButton } from '@/components/ui/CopyButton'
import { depositStatusOptions, pickKey } from '@/config/filters'
import { depositStatusLabels } from '@/config/labels'
import { useAdminList, usePaymentConfig } from '@/hooks/use-admin'
import { useAdminForm } from '@/hooks/use-admin-form'
import { type DialogProps, useDialog } from '@/hooks/use-dialog'
import { useExcelExport } from '@/hooks/use-excel-export'
import { useListParams } from '@/hooks/use-list-params'
import { fetchAll } from '@/lib/fetch-all'
import { formatMoney } from '@/lib/format'
import type { SheetColumn } from '@/lib/xlsx'
import { adminService } from '@/services/admin'
import type { AdminDeposit, AdminDepositQuery, ApproveDepositInput } from '@/types'

const PAGE_SIZES = [20, 50, 100]

const sheet: SheetColumn<AdminDeposit>[] = [{ header: 'Khách', width: 18, value: (deposit) => deposit.username }, ...depositSheet]

interface DepositModalProps extends DialogProps {
  deposit: AdminDeposit
}

function ApproveModal({ deposit, ...dialog }: DepositModalProps) {
  const form = useAdminForm<ApproveDepositInput>({
    initial: { amount: deposit.amount },
    validate: ({ amount }) => ({ amount: amount > 0 ? null : 'Vui lòng nhập số tiền thực nhận' }),
    send: (values) => adminService.approveDeposit(deposit.id, values),
    message: `Đã cộng tiền hóa đơn ${deposit.code}`,
    onSaved: dialog.onClose,
  })
  return (
    <FormModal {...dialog} title={`Duyệt hóa đơn ${deposit.code}`} icon={CheckCircleIcon} submitLabel="Cộng tiền" form={form}>
      <p className="leading-relaxed">
        Chỉ duyệt khi đã thấy tiền vào tài khoản. Khách <b className="font-semibold text-ink">{deposit.username}</b> được cộng tiền ngay.
      </p>
      <NumberField label="Số tiền thực nhận" unit="VNĐ" hint="Khuyến mãi được tính theo số tiền này." {...form.field('amount')} />
    </FormModal>
  )
}

function CancelModal({ deposit, ...dialog }: DepositModalProps) {
  return (
    <ConfirmModal
      {...dialog}
      title={`Hủy hóa đơn ${deposit.code}`}
      confirmLabel="Hủy hóa đơn"
      message={`Đã hủy hóa đơn ${deposit.code}`}
      send={() => adminService.cancelDeposit(deposit.id)}
    >
      <p>
        Hóa đơn {formatMoney(deposit.amount)} của <b className="font-semibold text-ink">{deposit.username}</b> chuyển sang hết hạn. Nếu khách lỡ
        chuyển tiền rồi thì vẫn duyệt lại được.
      </p>
    </ConfirmModal>
  )
}

function DepositActions({ deposit }: { deposit: AdminDeposit }) {
  const [openApprove, approveDialog] = useDialog((_: void, props) => <ApproveModal deposit={deposit} {...props} />)
  const [openCancel, cancelDialog] = useDialog((_: void, props) => <CancelModal deposit={deposit} {...props} />)
  if (deposit.status === 'success') return null
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => openApprove()}>
        <CheckCircleIcon size={16} aria-hidden />
        Duyệt, cộng tiền
      </Button>
      {deposit.status === 'pending' && (
        <Button variant="danger" size="sm" onClick={() => openCancel()}>
          <ProhibitIcon size={16} aria-hidden />
          Hủy hóa đơn
        </Button>
      )}
      {approveDialog}
      {cancelDialog}
    </>
  )
}

/** Hóa đơn nạp tiền của mọi khách. Truyền `userId` để chỉ xem của một người. */
export function DepositList({ userId }: { userId?: number }) {
  const list = useListParams(PAGE_SIZES)
  const { data: config } = usePaymentConfig()
  const excel = useExcelExport({ fileName: 'tien-nap-toan-web', sheetName: 'Tiền nạp', columns: sheet })
  const depositQuery: AdminDepositQuery = {
    ...list.query,
    status: pickKey(depositStatusLabels, list.get('trang-thai')),
    methodId: Number(list.get('cach-nap')) || undefined,
    username: list.get('khach').trim() || undefined,
    userId,
  }
  const query = useAdminList('deposits', adminService.deposits, depositQuery)
  const isAllUsers = userId === undefined
  return (
    <div className="space-y-5">
      <FilterBar
        actions={
          <>
            <RefreshButton query={query} />
            <ExcelButton
              isLoading={excel.isPending}
              disabled={!query.data?.total}
              onClick={() => excel.mutate(() => fetchAll(adminService.deposits, depositQuery))}
            />
          </>
        }
      >
        <PeriodFilter list={list} />
        <FilterSelect list={list} filter="trang-thai" label="Trạng thái" options={depositStatusOptions} />
        <FilterSelect
          list={list}
          filter="cach-nap"
          label="Cách nạp"
          options={(config?.methods ?? []).map(({ id, name }) => ({ value: String(id), label: name }))}
        />
        {isAllUsers && <FilterSearch list={list} filter="khach" label="Khách" placeholder="Tên tài khoản" />}
        <SortFilter list={list} />
      </FilterBar>
      <RecordList
        list={list}
        query={query}
        unit="hóa đơn"
        emptyTitle="Chưa có hóa đơn nào"
        search={{ filter: 'tim', placeholder: 'Tìm mã hóa đơn, tên khách...' }}
        renderRow={(deposit) =>
          depositRow(deposit, {
            code: (
              <CodeBadge>
                {deposit.code}
                <CopyButton look="inline" value={deposit.code} label="mã hóa đơn" />
              </CodeBadge>
            ),
            owner: isAllUsers && <UserLink id={deposit.userId} username={deposit.username} />,
          })
        }
        renderDetail={(deposit) => (
          <DepositDetail
            deposit={deposit}
            extraItems={[{ label: 'Khách', value: <UserLink id={deposit.userId} username={deposit.username} /> }]}
            actions={<DepositActions deposit={deposit} />}
          />
        )}
        getLabel={(deposit) => `hóa đơn ${deposit.code}`}
      />
    </div>
  )
}
