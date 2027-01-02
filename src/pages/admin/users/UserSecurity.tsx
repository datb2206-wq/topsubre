import { ArrowsClockwiseIcon, DeviceMobileIcon, DiceFiveIcon, KeyIcon, LockKeyIcon } from '@phosphor-icons/react'
import { ConfirmModal } from '@/components/form/ConfirmModal'
import { TextField } from '@/components/form/fields'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { CopyButton } from '@/components/ui/CopyButton'
import { useAdminForm } from '@/hooks/use-admin-form'
import { type DialogProps, useDialog } from '@/hooks/use-dialog'
import { PASSWORD_MIN_LENGTH, validateNewPassword } from '@/lib/account-rules'
import { adminService } from '@/services/admin'
import type { AdminUser } from '@/types'
import { randomPassword } from './random-password'

interface UserProps {
  user: AdminUser
}

function PasswordForm({ user }: UserProps) {
  const form = useAdminForm({
    initial: { password: '' },
    validate: ({ password }) => ({ password: validateNewPassword(password) }),
    send: ({ password }) => adminService.resetPassword(user.id, password),
    message: `Đã đặt lại mật khẩu cho ${user.username}`,
  })
  return (
    <form onSubmit={form.handleSubmit} noValidate className="space-y-4 text-sm">
      <p className="leading-relaxed">
        Dùng khi khách quên mật khẩu và không nhận được email. Nhớ sao chép mật khẩu mới gửi cho khách, sau khi rời trang sẽ không xem lại được.
      </p>
      <TextField
        label="Mật khẩu mới"
        hint={`Ít nhất ${PASSWORD_MIN_LENGTH} ký tự. API key của khách cũng đổi theo.`}
        spellCheck={false}
        {...form.field('password')}
      />
      <div className="flex flex-wrap gap-2.5">
        <Button type="submit" variant="strong" isLoading={form.isPending}>
          Đặt lại mật khẩu
        </Button>
        <Button variant="outline" onClick={() => form.change({ password: randomPassword() })}>
          <DiceFiveIcon size={17} aria-hidden />
          Tạo ngẫu nhiên
        </Button>
        {form.values.password && <CopyButton value={form.values.password} label="mật khẩu" hasText className="h-10 px-4 text-sm" />}
      </div>
    </form>
  )
}

function RenewKeyModal({ user, ...dialog }: DialogProps & UserProps) {
  return (
    <ConfirmModal
      {...dialog}
      title={`Đổi API key của ${user.username}`}
      icon={KeyIcon}
      confirmLabel="Đổi key"
      message={`Đã đổi API key của ${user.username}`}
      send={() => adminService.renewApiKey(user.id)}
    >
      <p>Key cũ ngừng hoạt động ngay. Khách tự xem key mới trong trang tài khoản, web không hiện key của khách ở đây.</p>
    </ConfirmModal>
  )
}

function DisableTwoFactorModal({ user, ...dialog }: DialogProps & UserProps) {
  return (
    <ConfirmModal
      {...dialog}
      title={`Tắt bảo mật 2 lớp của ${user.username}`}
      icon={DeviceMobileIcon}
      confirmLabel="Tắt bảo mật 2 lớp"
      message={`Đã tắt bảo mật 2 lớp của ${user.username}`}
      send={() => adminService.disableTwoFactor(user.id)}
    >
      <p>Chỉ làm khi chắc chắn người đang nhờ là chủ tài khoản. Tắt xong thì chỉ cần mật khẩu là đăng nhập được.</p>
    </ConfirmModal>
  )
}

/** Tab Bảo mật: những việc quản trị viên làm giúp khi khách không tự vào được tài khoản. */
export function UserSecurity({ user }: UserProps) {
  const [openRenew, renewDialog] = useDialog((_: void, props) => <RenewKeyModal user={user} {...props} />)
  const [openDisable, disableDialog] = useDialog((_: void, props) => <DisableTwoFactorModal user={user} {...props} />)
  return (
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
      <Card title="Đặt lại mật khẩu" icon={LockKeyIcon} bodyClassName="p-4 sm:p-6">
        <PasswordForm user={user} />
      </Card>
      <div className="space-y-5">
        <Card title="API key" icon={KeyIcon} bodyClassName="space-y-4 p-4 text-sm sm:p-6">
          <p className="leading-relaxed">Đổi key khi nghi key của khách bị lộ. Hệ thống đang dùng key cũ sẽ không đặt đơn được nữa.</p>
          <Button variant="outline" onClick={() => openRenew()}>
            <ArrowsClockwiseIcon size={17} aria-hidden />
            Đổi API key
          </Button>
        </Card>
        <Card title="Bảo mật 2 lớp" icon={DeviceMobileIcon} bodyClassName="space-y-4 p-4 text-sm sm:p-6">
          {user.hasTwoFactor ? (
            <>
              <p className="leading-relaxed">Khách đang bật. Chỉ tắt khi khách mất điện thoại và không lấy được mã.</p>
              <Button variant="danger" onClick={() => openDisable()}>
                Tắt bảo mật 2 lớp
              </Button>
            </>
          ) : (
            <p className="leading-relaxed">Khách chưa bật. Mục này chỉ khách tự bật được trong trang tài khoản.</p>
          )}
        </Card>
      </div>
      {renewDialog}
      {disableDialog}
    </div>
  )
}
