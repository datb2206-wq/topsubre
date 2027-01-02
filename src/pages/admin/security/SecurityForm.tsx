import { NumberField } from '@/components/form/fields'
import { Button } from '@/components/ui/Button'
import { useAdminForm } from '@/hooks/use-admin-form'
import { validateSecurity } from '@/lib/admin-rules'
import { adminService } from '@/services/admin'
import type { SecuritySettings } from '@/types'

/** Các giới hạn khi đăng nhập và đăng ký. */
export function SecurityForm({ settings }: { settings: SecuritySettings }) {
  const form = useAdminForm<SecuritySettings>({
    initial: settings,
    validate: validateSecurity,
    send: adminService.updateSecurity,
    message: 'Đã lưu cài đặt bảo mật',
  })
  return (
    <form onSubmit={form.handleSubmit} noValidate className="space-y-4 text-sm">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <NumberField label="Nhập sai mật khẩu tối đa" unit="lần" hint="Sai liên tiếp đủ số này thì chặn địa chỉ IP đó." {...form.field('maxLoginAttempts')} />
        <NumberField label="Chặn trong" unit="phút" {...form.field('blockMinutes')} />
        <NumberField
          label="Số tài khoản mỗi địa chỉ IP"
          placeholder="Không giới hạn"
          hint="Chống tạo tài khoản hàng loạt. Để trống là không giới hạn."
          {...form.field('maxAccountsPerIp')}
        />
        <NumberField label="Giữ đăng nhập" unit="ngày" hint="Quá số ngày này thì phải đăng nhập lại." {...form.field('sessionDays')} />
      </div>
      <Button type="submit" variant="strong" size="form" isLoading={form.isPending}>
        Lưu cài đặt
      </Button>
    </form>
  )
}
