import { HandCoinsIcon, ProhibitIcon } from '@phosphor-icons/react'
import { ConfirmModal } from '@/components/form/ConfirmModal'
import { TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { CodeBadge } from '@/components/list/CodeBadge'
import { DetailGrid } from '@/components/list/DetailGrid'
import { FilterBar, FilterSelect, PeriodFilter, RefreshButton, SortFilter } from '@/components/list/FilterBar'
import { RecordList } from '@/components/list/RecordList'
import { MetaLine, type RowContent } from '@/components/list/RowLayout'
import { StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { CopyButton } from '@/components/ui/CopyButton'
import { transferStatusLabels } from '@/config/admin'
import { pickKey, toOptions } from '@/config/filters'
import { useAdminList } from '@/hooks/use-admin'
import { useAdminForm } from '@/hooks/use-admin-form'
import { type DialogProps, useDialog } from '@/hooks/use-dialog'
import { useListParams } from '@/hooks/use-list-params'
import { validateRequired } from '@/lib/admin-rules'
import { formatDateTime, formatMoney, formatTime } from '@/lib/format'
import { adminService } from '@/services/admin'
import type { AssignTransferInput, BankTransfer, TransferQuery } from '@/types'

const PAGE_SIZES = [20, 50, 100]

interface TransferModalProps extends DialogProps {
  transfer: BankTransfer
}

function AssignModal({ transfer, ...dialog }: TransferModalProps) {
  const form = useAdminForm<AssignTransferInput>({
    initial: { target: '' },
    validate: ({ target }) => ({ target: validateRequired(target, 'mã hóa đơn hoặc tên tài khoản') }),
    send: (values) => adminService.assignTransfer(transfer.id, values),
    message: `Đã cộng ${formatMoney(transfer.amount)} cho khách`,
    onSaved: dialog.onClose,
  })
  return (
    <FormModal {...dialog} title="Cộng tiền cho khách" icon={HandCoinsIcon} submitLabel="Cộng tiền" form={form}>
      <p className="leading-relaxed">
        Ngân hàng báo nhận <b className="font-semibold text-ink">{formatMoney(transfer.amount)}</b>, nội dung chuyển khoản:
      </p>
      <p className="rounded-lg bg-fill px-4 py-3 font-semibold break-words text-ink">{transfer.content}</p>
      <TextField
        label="Mã hóa đơn hoặc tên tài khoản"
        placeholder="Ví dụ NAPAB12CD"
        hint="Nhập tên tài khoản thì web tự lập hóa đơn mới cho khách."
        spellCheck={false}
        {...form.field('target')}
      />
    </FormModal>
  )
}

function IgnoreModal({ transfer, ...dialog }: TransferModalProps) {
  return (
    <ConfirmModal
      {...dialog}
      title="Bỏ qua khoản tiền này"
      confirmLabel="Bỏ qua"
      message="Đã bỏ qua khoản tiền"
      send={() => adminService.ignoreTransfer(transfer.id)}
    >
      <p>
        Dùng khi {formatMoney(transfer.amount)} này không phải tiền khách nạp, ví dụ bạn tự chuyển cho mình. Khoản tiền không còn nằm trong mục cần
        xử lý, nhưng sau này vẫn cộng cho khách được.
      </p>
    </ConfirmModal>
  )
}

function TransferDetail({ transfer }: { transfer: BankTransfer }) {
  const [openAssign, assignDialog] = useDialog((_: void, props) => <AssignModal transfer={transfer} {...props} />)
  const [openIgnore, ignoreDialog] = useDialog((_: void, props) => <IgnoreModal transfer={transfer} {...props} />)
  return (
    <>
      <DetailGrid
        items={[
          { label: 'Số tiền', value: formatMoney(transfer.amount) },
          { label: 'Vào tài khoản', value: transfer.methodName },
          { label: 'Mã giao dịch', value: transfer.reference },
          { label: 'Thời gian', value: formatDateTime(transfer.createdAt) },
          transfer.deposit !== null && { label: 'Đã cộng cho', value: `${transfer.deposit.username}, hóa đơn ${transfer.deposit.code}` },
          { label: 'Nội dung chuyển khoản', isWide: true, value: transfer.content },
        ]}
      />
      {transfer.status !== 'matched' && (
        <div className="mt-4 flex flex-wrap gap-2.5">
          <Button variant="outline" size="sm" onClick={() => openAssign()}>
            <HandCoinsIcon size={16} aria-hidden />
            Cộng cho khách
          </Button>
          {transfer.status === 'unmatched' && (
            <Button variant="outline" size="sm" onClick={() => openIgnore()}>
              <ProhibitIcon size={16} aria-hidden />
              Bỏ qua
            </Button>
          )}
        </div>
      )}
      {assignDialog}
      {ignoreDialog}
    </>
  )
}

function transferRow(transfer: BankTransfer): RowContent {
  const status = transferStatusLabels[transfer.status]
  return {
    icon: status.icon,
    tone: status.tone,
    title: <span className="line-clamp-2 break-words @4xl/rows:line-clamp-1 @4xl/rows:break-all">{transfer.content}</span>,
    meta: (
      <MetaLine>
        <CodeBadge>
          {transfer.reference}
          <CopyButton look="inline" value={transfer.reference} label="mã giao dịch" />
        </CodeBadge>
        {transfer.methodName}
        {transfer.deposit && `${transfer.deposit.username}, ${transfer.deposit.code}`}
        <time dateTime={transfer.createdAt}>{formatTime(transfer.createdAt)}</time>
      </MetaLine>
    ),
    side: (
      <>
        <span className="text-[15px] font-bold whitespace-nowrap text-emerald-700 @4xl/rows:ml-6 dark:text-emerald-400">
          +{formatMoney(transfer.amount)}
        </span>
        <span className="@max-4xl/rows:ml-auto @4xl/rows:flex @4xl/rows:w-[170px] @4xl/rows:justify-end">
          <StatusBadge status={status} />
        </span>
      </>
    ),
  }
}

/** Mọi khoản tiền vào tài khoản ngân hàng, gồm cả khoản web chưa biết của khách nào. */
export function TransferList() {
  const list = useListParams(PAGE_SIZES)
  const transferQuery: TransferQuery = { ...list.query, status: pickKey(transferStatusLabels, list.get('trang-thai')) }
  const query = useAdminList('transfers', adminService.transfers, transferQuery)
  return (
    <div className="space-y-5">
      <FilterBar actions={<RefreshButton query={query} />}>
        <PeriodFilter list={list} />
        <FilterSelect list={list} filter="trang-thai" label="Trạng thái" options={toOptions(transferStatusLabels)} />
        <SortFilter list={list} />
      </FilterBar>
      <RecordList
        list={list}
        query={query}
        unit="khoản tiền"
        emptyTitle="Chưa có khoản tiền nào vào"
        search={{ filter: 'tim', placeholder: 'Tìm nội dung, mã giao dịch...' }}
        renderRow={transferRow}
        renderDetail={(transfer) => <TransferDetail transfer={transfer} />}
        getLabel={(transfer) => `giao dịch ${transfer.reference}`}
      />
    </div>
  )
}
