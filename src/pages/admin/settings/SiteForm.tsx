import { NumberField, SwitchField, TextareaField, TextField } from '@/components/form/fields'
import { Button } from '@/components/ui/Button'
import { useAdminForm } from '@/hooks/use-admin-form'
import { validateSite } from '@/lib/admin-rules'
import { adminService } from '@/services/admin'
import type { SiteSettings } from '@/types'

/** Tên web, kênh liên hệ, tỉ giá, đăng ký và bảo trì. */
export function SiteForm({ settings }: { settings: SiteSettings }) {
  const form = useAdminForm<SiteSettings>({
    initial: settings,
    validate: validateSite,
    send: adminService.updateSite,
    message: 'Đã lưu cài đặt chung',
  })
  return (
    <form onSubmit={form.handleSubmit} noValidate className="space-y-4 text-sm">
      <TextField label="Tên web" maxLength={40} {...form.field('name')} />
      <TextField label="Câu giới thiệu" hint="Hiện ở cuối mỗi trang." maxLength={100} {...form.field('tagline')} />
      <TextField label="Link nhóm thông báo" type="url" hint="Các nút vào nhóm trên trang chủ mở link này." spellCheck={false} {...form.field('groupUrl')} />
      <TextField label="Link hỗ trợ" type="url" hint="Zalo, Telegram hay trang liên hệ của bạn." spellCheck={false} {...form.field('supportUrl')} />
      <NumberField
        label="Giá 1 USD"
        unit="VNĐ"
        hint="Chỉ để đổi giá cho khách xem bằng USD. Đơn hàng luôn tính bằng VNĐ."
        {...form.field('usdRate')}
      />
      <SwitchField label="Cho đăng ký tài khoản mới" hint="Tắt thì chỉ khách cũ đăng nhập được." {...form.field('isRegistrationOpen')} />
      <SwitchField label="Bảo trì web" hint="Khách chỉ thấy lời nhắn bên dưới, quản trị viên vẫn vào được." {...form.field('isMaintenance')} />
      {form.values.isMaintenance && <TextareaField label="Lời nhắn khi bảo trì" rows={3} maxLength={500} {...form.field('maintenanceMessage')} />}
      <Button type="submit" variant="strong" size="form" isLoading={form.isPending}>
        Lưu cài đặt
      </Button>
    </form>
  )
}
