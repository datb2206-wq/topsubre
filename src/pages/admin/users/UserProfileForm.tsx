import { IdentificationCardIcon, InfoIcon } from '@phosphor-icons/react'
import { NumberField, SelectField, TextareaField, TextField } from '@/components/form/fields'
import { DetailList } from '@/components/shared/DetailList'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { roleLabels } from '@/config/labels'
import { useAdminForm } from '@/hooks/use-admin-form'
import { useAuth } from '@/hooks/use-auth'
import { validateEmail, validatePhone } from '@/lib/account-rules'
import { validateDiscount, validateRequired } from '@/lib/admin-rules'
import { formatDateTime } from '@/lib/format'
import { adminService } from '@/services/admin'
import type { AdminUser, UpdateUserInput, UserRole } from '@/types'

const roleOptions = (Object.keys(roleLabels) as UserRole[]).map((value) => ({ value, label: roleLabels[value] }))

/** Tab Hồ sơ: thông tin sửa được ở bên trái, thông tin chỉ xem ở bên phải. */
export function UserProfileForm({ user }: { user: AdminUser }) {
  const { user: me } = useAuth()
  const { fullName, email, phone, role, discountPercent, note } = user
  const form = useAdminForm<UpdateUserInput>({
    initial: { fullName, email, phone, role, discountPercent, note },
    validate: (values) => ({
      fullName: validateRequired(values.fullName, 'họ và tên'),
      email: validateEmail(values.email),
      phone: validatePhone(values.phone),
      discountPercent: validateDiscount(values.discountPercent),
    }),
    send: (values) => adminService.updateUser(user.id, values),
    message: `Đã lưu thông tin của ${user.username}`,
  })
  return (
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <Card title="Thông tin" icon={IdentificationCardIcon} bodyClassName="p-4 sm:p-6">
        <form onSubmit={form.handleSubmit} noValidate className="space-y-4 text-sm">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField label="Họ và tên" maxLength={60} {...form.field('fullName')} />
            <TextField label="Số điện thoại" type="tel" placeholder="Có thể bỏ trống" {...form.field('phone')} />
            <TextField label="Email" type="email" {...form.field('email')} />
            {user.id !== me?.id && (
              <SelectField
                label="Cấp bậc"
                options={roleOptions}
                hint={form.values.role === 'admin' ? 'Quản trị viên vào được mọi mục trong khu này.' : undefined}
                {...form.field('role')}
              />
            )}
            <NumberField
              label="Chiết khấu"
              unit="%"
              hint="Giảm giá mọi dịch vụ cho riêng khách này, áp dụng cho đơn đặt sau khi lưu."
              {...form.field('discountPercent')}
            />
          </div>
          <TextareaField
            label="Ghi chú nội bộ"
            placeholder="Ví dụ: khách quen, hay mua số lượng lớn"
            hint="Chỉ quản trị viên thấy."
            maxLength={500}
            {...form.field('note')}
          />
          <Button type="submit" variant="strong" size="form" isLoading={form.isPending}>
            Lưu thay đổi
          </Button>
        </form>
      </Card>
      <Card title="Hoạt động" icon={InfoIcon} bodyClassName="p-4 sm:p-6">
        <DetailList
          items={[
            { label: 'ID', value: user.id },
            { label: 'Tham gia', value: formatDateTime(user.createdAt) },
            { label: 'Đăng nhập gần nhất', value: formatDateTime(user.lastLoginAt) },
            { label: 'IP gần nhất', value: user.lastIp },
            { label: 'Bảo mật 2 lớp', value: user.hasTwoFactor ? 'Đã bật' : 'Chưa bật' },
            { label: 'Telegram', value: user.telegramUsername ? `@${user.telegramUsername}` : 'Chưa liên kết' },
          ]}
        />
      </Card>
    </div>
  )
}
