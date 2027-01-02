import { LockKeyIcon, LockKeyOpenIcon, PlusMinusIcon } from '@phosphor-icons/react'
import { ConfirmModal } from '@/components/form/ConfirmModal'
import { NumberField, SelectField, TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { Button } from '@/components/ui/Button'
import { useAdminForm } from '@/hooks/use-admin-form'
import { useAuth } from '@/hooks/use-auth'
import { type DialogProps, useDialog } from '@/hooks/use-dialog'
import { validateRequired } from '@/lib/admin-rules'
import { formatMoney } from '@/lib/format'
import { adminService } from '@/services/admin'
import type { AdjustBalanceInput, AdminUser, LockUserInput } from '@/types'
import { lockHours } from './lock-hours'

interface UserModalProps extends DialogProps {
  user: AdminUser
}

const kindOptions: Array<{ value: AdjustBalanceInput['kind']; label: string }> = [
  { value: 'deposit', label: 'Cộng tiền, tính vào tổng nạp' },
  { value: 'refund', label: 'Cộng tiền, không tính vào tổng nạp' },
  { value: 'withdraw', label: 'Trừ tiền' },
]

function BalanceModal({ user, ...dialog }: UserModalProps) {
  const form = useAdminForm<AdjustBalanceInput>({
    initial: { kind: 'deposit', amount: 0, reason: '' },
    validate: ({ kind, amount, reason }) => ({
      amount:
        amount <= 0 ? 'Vui lòng nhập số tiền' : kind === 'withdraw' && amount > user.balance ? `Số dư chỉ còn ${formatMoney(user.balance)}` : null,
      reason: validateRequired(reason, 'lý do'),
    }),
    send: (values) => adminService.adjustBalance(user.id, values),
    message: `Đã cập nhật số dư của ${user.username}`,
    onSaved: dialog.onClose,
  })
  const { kind, amount } = form.values
  const after = user.balance + (kind === 'withdraw' ? -amount : amount)
  return (
    <FormModal {...dialog} title={`Cộng, trừ tiền của ${user.username}`} icon={PlusMinusIcon} submitLabel={kind === 'withdraw' ? 'Trừ tiền' : 'Cộng tiền'} form={form}>
      <SelectField label="Việc cần làm" options={kindOptions} {...form.field('kind')} />
      <NumberField
        label="Số tiền"
        unit="VNĐ"
        hint={`Số dư từ ${formatMoney(user.balance)} thành ${formatMoney(Math.max(after, 0))}`}
        {...form.field('amount')}
      />
      <TextField label="Lý do" hint="Khách thấy dòng này trong lịch sử tài khoản." maxLength={200} {...form.field('reason')} />
    </FormModal>
  )
}

function LockModal({ user, ...dialog }: UserModalProps) {
  const form = useAdminForm<LockUserInput>({
    initial: { hours: null, reason: '' },
    validate: ({ reason }) => ({ reason: validateRequired(reason, 'lý do') }),
    send: (values) => adminService.lockUser(user.id, values),
    message: `Đã khóa ${user.username}`,
    onSaved: dialog.onClose,
  })
  return (
    <FormModal {...dialog} title={`Khóa tài khoản ${user.username}`} icon={LockKeyIcon} submitLabel="Khóa" form={form}>
      <p className="leading-relaxed">Khách bị đăng xuất ngay và không đăng nhập hay đặt đơn qua API được nữa. Số dư và đơn đang chạy giữ nguyên.</p>
      <SelectField label="Khóa trong" options={lockHours} {...form.field('hours')} />
      <TextField label="Lý do" hint="Khách thấy lý do này khi đăng nhập." maxLength={200} {...form.field('reason')} />
    </FormModal>
  )
}

function UnlockModal({ user, ...dialog }: UserModalProps) {
  return (
    <ConfirmModal
      {...dialog}
      title={`Mở khóa ${user.username}`}
      icon={LockKeyOpenIcon}
      confirmLabel="Mở khóa"
      message={`Đã mở khóa ${user.username}`}
      send={() => adminService.unlockUser(user.id)}
    >
      <p>Khách đăng nhập và đặt đơn lại được ngay.</p>
      {user.lock && <p className="text-ink-3">Lý do đã khóa: {user.lock.reason}</p>}
    </ConfirmModal>
  )
}

/** Các nút thao tác nhanh với một thành viên. */
export function UserActions({ user }: { user: AdminUser }) {
  const { user: me } = useAuth()
  const [openBalance, balanceDialog] = useDialog((_: void, props) => <BalanceModal user={user} {...props} />)
  const [openLock, lockDialog] = useDialog((_: void, props) => <LockModal user={user} {...props} />)
  const [openUnlock, unlockDialog] = useDialog((_: void, props) => <UnlockModal user={user} {...props} />)
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => openBalance()}>
        <PlusMinusIcon size={16} aria-hidden />
        Cộng, trừ tiền
      </Button>
      {user.status === 'locked' ? (
        <Button variant="outline" size="sm" onClick={() => openUnlock()}>
          <LockKeyOpenIcon size={16} aria-hidden />
          Mở khóa
        </Button>
      ) : (
        // Không cho tự khóa chính mình, vì khóa xong là không vào lại được để mở.
        user.id !== me?.id && (
          <Button variant="danger" size="sm" onClick={() => openLock()}>
            <LockKeyIcon size={16} aria-hidden />
            Khóa
          </Button>
        )
      )}
      {balanceDialog}
      {lockDialog}
      {unlockDialog}
    </>
  )
}
