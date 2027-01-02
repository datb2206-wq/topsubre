import { BankIcon, CurrencyBtcIcon, PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { QRCodeSVG } from 'qrcode.react'
import { ConfirmModal } from '@/components/form/ConfirmModal'
import { DetailList } from '@/components/shared/DetailList'
import { OnOffBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { IconButton } from '@/components/ui/IconButton'
import { useAdminMutation } from '@/hooks/use-admin'
import { useDialog } from '@/hooks/use-dialog'
import { formatMoney } from '@/lib/format'
import { buildVietQr } from '@/lib/vietqr'
import { adminService } from '@/services/admin'
import type { AdminDepositMethod } from '@/types'
import { MethodModal } from './MethodModal'

/** Một cách nạp tiền, kèm mã QR để quét thử xem có đúng tài khoản không. */
export function MethodCard({ method }: { method: AdminDepositMethod }) {
  const { id, account, isActive, name } = method
  const toggle = useAdminMutation(() => {
    const { id: _id, ...input } = method
    return adminService.saveDepositMethod(id, { ...input, isActive: !isActive })
  }, `${isActive ? 'Đã tắt' : 'Đã bật'} ${name}`)
  const [openEdit, editDialog] = useDialog((_: void, props) => <MethodModal method={method} {...props} />)
  const [openDelete, deleteDialog] = useDialog((_: void, props) => (
    <ConfirmModal {...props} title={`Xóa ${name}`} confirmLabel="Xóa" message={`Đã xóa ${name}`} send={() => adminService.deleteDepositMethod(id)}>
      <p>Chỉ xóa được khi chưa có hóa đơn nào dùng cách nạp này. Nếu đã có thì tắt đi là đủ.</p>
    </ConfirmModal>
  ))
  return (
    <Card
      title={name}
      icon={account.type === 'bank' ? BankIcon : CurrencyBtcIcon}
      extra={<OnOffBadge isOn={isActive}>{isActive ? 'Đang bật' : 'Đang tắt'}</OnOffBadge>}
      className="flex flex-col"
      bodyClassName="flex flex-1 flex-col gap-4 p-4"
    >
      {account.type === 'bank' && (
        <figure className="flex items-center gap-4">
          <span className="shrink-0 rounded-lg bg-white p-2">
            <QRCodeSVG value={buildVietQr(account)} size={96} title={`Mã QR của ${name}`} />
          </span>
          <figcaption className="text-[13px] leading-relaxed font-normal text-ink-3">Quét thử bằng app ngân hàng để chắc chắn đúng tên và số tài khoản.</figcaption>
        </figure>
      )}
      <DetailList
        items={[
          account.type === 'bank' && { label: 'Ngân hàng', value: account.bankName },
          account.type === 'bank'
            ? { label: 'Số tài khoản', value: <span className="break-all">{account.accountNumber}</span> }
            : { label: 'Binance ID', value: account.binanceId },
          { label: 'Chủ tài khoản', value: account.accountName },
          { label: 'Mỗi hóa đơn từ', value: formatMoney(method.minAmount) },
          { label: 'Tới', value: formatMoney(method.maxAmount) },
        ]}
      />
      <div className="mt-auto flex items-center gap-2">
        <Button variant="outline" size="sm" isLoading={toggle.isPending} onClick={() => toggle.mutate()}>
          {isActive ? 'Tắt' : 'Bật'}
        </Button>
        <span className="ml-auto flex">
          <IconButton icon={PencilSimpleIcon} label={`Sửa ${name}`} onClick={() => openEdit()} />
          <IconButton icon={TrashIcon} label={`Xóa ${name}`} isDanger onClick={() => openDelete()} />
        </span>
      </div>
      {editDialog}
      {deleteDialog}
    </Card>
  )
}
