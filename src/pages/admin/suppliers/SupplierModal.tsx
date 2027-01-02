import { PlugsConnectedIcon } from '@phosphor-icons/react'
import { NumberField, SelectField, SwitchField, TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { useAdminForm } from '@/hooks/use-admin-form'
import type { DialogProps } from '@/hooks/use-dialog'
import { validateRequired, validateUrl } from '@/lib/admin-rules'
import { adminService } from '@/services/admin'
import type { Supplier, SupplierInput } from '@/types'

const currencyOptions: Array<{ value: Supplier['currency']; label: string }> = [
  { value: 'VND', label: 'VNĐ' },
  { value: 'USD', label: 'USD, tự đổi ra VNĐ' },
]

/** Form thêm hoặc sửa một nguồn API. */
export function SupplierModal({ supplier, ...dialog }: DialogProps & { supplier?: Supplier }) {
  const form = useAdminForm<SupplierInput>({
    initial: {
      name: supplier?.name ?? '',
      apiUrl: supplier?.apiUrl ?? '',
      apiKey: '',
      currency: supplier?.currency ?? 'USD',
      lowBalance: supplier?.lowBalance ?? 500_000,
      markupPercent: supplier?.markupPercent ?? 30,
      isActive: supplier?.isActive ?? true,
    },
    validate: ({ name, apiUrl, apiKey }) => ({
      name: validateRequired(name, 'tên nguồn'),
      apiUrl: validateUrl(apiUrl),
      apiKey: supplier ? null : validateRequired(apiKey, 'API key'),
    }),
    send: (values) => adminService.saveSupplier(supplier?.id ?? null, values),
    message: supplier ? 'Đã lưu nguồn' : 'Đã thêm nguồn',
    onSaved: dialog.onClose,
  })
  return (
    <FormModal {...dialog} title={supplier ? `Sửa ${supplier.name}` : 'Thêm nguồn API'} icon={PlugsConnectedIcon} form={form}>
      {!supplier && (
        <p className="leading-relaxed text-ink-3">
          Dùng được với mọi panel theo chuẩn API v2 (services, add, status, balance). Địa chỉ và key nằm trong mục API của panel đó.
        </p>
      )}
      <TextField label="Tên nguồn" hint="Chỉ bạn thấy tên này." maxLength={60} {...form.field('name')} />
      <TextField label="Địa chỉ API" type="url" placeholder="https://.../api/v2" spellCheck={false} {...form.field('apiUrl')} />
      <TextField
        label="API key"
        type="password"
        autoComplete="new-password"
        placeholder={supplier && `Đang dùng key có đuôi ${supplier.apiKeyHint}`}
        hint={supplier && 'Để trống là giữ key cũ.'}
        {...form.field('apiKey')}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField label="Loại tiền của nguồn" options={currencyOptions} {...form.field('currency')} />
        <NumberField label="Lãi cộng thêm" unit="%" hint="Dùng để gợi ý giá bán." {...form.field('markupPercent')} />
      </div>
      <NumberField label="Cảnh báo khi số dư dưới" unit="VNĐ" {...form.field('lowBalance')} />
      <SwitchField label="Gửi đơn sang nguồn này" hint="Tắt thì đơn mới của các server dùng nguồn này sẽ chờ bạn xử lý bằng tay." {...form.field('isActive')} />
    </FormModal>
  )
}
