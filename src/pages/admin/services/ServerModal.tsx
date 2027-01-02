import { PackageIcon } from '@phosphor-icons/react'
import { NumberField, SelectField, SwitchField, TextareaField, TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { Button } from '@/components/ui/Button'
import { serverStatusLabels } from '@/config/labels'
import { useSuppliers } from '@/hooks/use-admin'
import { useAdminForm } from '@/hooks/use-admin-form'
import type { DialogProps } from '@/hooks/use-dialog'
import { validateServer } from '@/lib/admin-rules'
import { cn } from '@/lib/cn'
import { formatUnitPrice } from '@/lib/format'
import { adjustedRate, marginPercent } from '@/lib/pricing'
import { adminService } from '@/services/admin'
import type { AdminCatalog, AdminServer, ServerInput, ServerStatus } from '@/types'
import { emptyServer, suggestCode, toServerInput } from './server-input'

/** Giá trị trong form. Nhãn gõ chung một ô, cách nhau bằng dấu phẩy. */
interface FormValues extends Omit<ServerInput, 'tags'> {
  tags: string
}

const splitTags = (text: string) => text.split(',').map((tag) => tag.trim()).filter(Boolean)
const toInput = ({ tags, ...values }: FormValues): ServerInput => ({ ...values, name: values.name.trim(), tags: splitTags(tags) })

const statusOptions = (Object.keys(serverStatusLabels) as ServerStatus[]).map((value) => ({ value, label: serverStatusLabels[value].label }))

interface ServerModalProps extends DialogProps {
  catalog: AdminCatalog
  /** Server đang sửa, không có là thêm mới. */
  server?: AdminServer
  /** Các ô điền sẵn khi thêm mới. */
  preset?: Partial<ServerInput>
}

/** Form thêm hoặc sửa một server. */
export function ServerModal({ catalog, server, preset, ...dialog }: ServerModalProps) {
  const { data: suppliers = [] } = useSuppliers()
  const { platforms, categories, servers } = catalog
  const categoryOf = (id: number) => categories.find((category) => category.id === id)
  const { tags, ...initial } = server ? toServerInput(server) : { ...emptyServer, ...preset }
  const form = useAdminForm<FormValues>({
    initial: { ...initial, tags: tags.join(', '), code: initial.code || suggestCode(servers, categoryOf(initial.categoryId)) },
    validate: (values) => validateServer(toInput(values)),
    send: (values) => adminService.saveServer(server?.id ?? null, toInput(values)),
    message: server ? 'Đã lưu server' : 'Đã thêm server',
    onSaved: dialog.onClose,
  })
  const { categoryId, code, rate, cost, supplierId } = form.values
  const isPerMinute = categoryOf(categoryId)?.formType === 'livestream'
  const unit = isPerMinute ? 'cho 1.000 mỗi phút' : 'cho 1.000'
  const margin = marginPercent({ rate, cost })
  const supplier = suppliers.find((item) => item.id === supplierId)
  const suggestedRate = supplier && cost > 0 ? adjustedRate({ rate, cost }, { mode: 'margin', value: supplier.markupPercent }) : 0

  return (
    <FormModal
      {...dialog}
      size="lg"
      title={server ? `Sửa server ${server.id}` : 'Thêm server'}
      icon={PackageIcon}
      submitLabel={server ? 'Lưu' : 'Thêm server'}
      form={form}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          label="Danh mục"
          placeholder="Chọn danh mục"
          options={platforms.flatMap((platform) =>
            categories
              .filter((category) => category.platformId === platform.id)
              .map((category) => ({ value: category.id, label: `${platform.name} - ${category.name}` })),
          )}
          {...form.field('categoryId')}
          onChange={(next) => {
            // Chưa tự gõ mã riêng thì đổi danh mục là đổi luôn mã gợi ý.
            const isSuggested = code === '' || code === suggestCode(servers, categoryOf(categoryId))
            form.change({ categoryId: next, ...(!server && isSuggested && { code: suggestCode(servers, categoryOf(next)) }) })
          }}
        />
        <TextField label="Mã ngắn" hint="Dùng khi đặt đơn qua API, mỗi server một mã." maxLength={30} spellCheck={false} {...form.field('code')} />
      </div>
      <TextField label="Tên server" placeholder="Ví dụ: Like Việt, lên nhanh" maxLength={120} {...form.field('name')} />
      <div className={cn('grid grid-cols-1 gap-4', supplierId !== null && 'sm:grid-cols-2')}>
        <SelectField
          label="Nguồn chạy đơn"
          options={[{ value: null, label: 'Xử lý bằng tay' }, ...suppliers.map(({ id, name }) => ({ value: id, label: name }))]}
          {...form.field('supplierId')}
        />
        {supplierId !== null && <TextField label="Mã dịch vụ bên nguồn" spellCheck={false} {...form.field('supplierServiceId')} />}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <NumberField label={`Giá vốn ${unit}`} unit="VNĐ" {...form.field('cost')} />
        <div>
          <NumberField
            label={`Giá bán ${unit}`}
            unit="VNĐ"
            hint={
              rate > 0 &&
              `Khách trả ${formatUnitPrice(rate, isPerMinute)}${margin === null ? '' : margin < 0 ? `, đang lỗ ${-margin}%` : `, lãi ${margin}% giá vốn`}`
            }
            {...form.field('rate')}
          />
          {supplier && suggestedRate > 0 && suggestedRate !== rate && (
            <Button variant="soft" size="sm" className="mt-2" onClick={() => form.change({ rate: suggestedRate })}>
              Tính theo lãi {supplier.markupPercent}% của nguồn
            </Button>
          )}
        </div>
        <NumberField label="Đặt ít nhất" {...form.field('min')} />
        <NumberField label="Đặt nhiều nhất" {...form.field('max')} />
        <TextField label="Tốc độ" placeholder="Ví dụ: 5.000 / ngày" maxLength={60} {...form.field('speed')} />
        <NumberField label="Bảo hành" unit="ngày" placeholder="Không bảo hành" {...form.field('warrantyDays')} />
        <SelectField
          label="Trạng thái"
          options={statusOptions}
          hint="Bảo trì hay tắt thì khách vẫn thấy nhưng không đặt được."
          {...form.field('status')}
        />
        <TextField label="Nhãn nổi bật" placeholder="Ví dụ: Hot, Độc quyền" hint="Cách nhau bằng dấu phẩy." maxLength={60} {...form.field('tags')} />
      </div>
      <TextareaField
        label="Mô tả"
        placeholder="Mỗi ý một dòng, khách thấy khi chọn server này."
        rows={3}
        maxLength={1000}
        {...form.field('description')}
      />
      <SwitchField label="Hoàn tiền phần chưa chạy" hint="Áp dụng khi đơn bị hủy hoặc lỗi." {...form.field('isRefundable')} />
    </FormModal>
  )
}
