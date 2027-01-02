import { PencilSimpleIcon } from '@phosphor-icons/react'
import { NumberField, SelectField, TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { orderStatusLabels } from '@/config/labels'
import { useAdminForm } from '@/hooks/use-admin-form'
import type { DialogProps } from '@/hooks/use-dialog'
import { formatNumber } from '@/lib/format'
import { adminService } from '@/services/admin'
import type { AdminOrder, OrderStatus, UpdateOrderInput } from '@/types'

const statusOptions = (Object.keys(orderStatusLabels) as OrderStatus[]).map((value) => ({ value, label: orderStatusLabels[value].label }))

/** Sửa tiến độ và trạng thái của một đơn. Việc này không đụng tới tiền, hoàn tiền là nút riêng. */
export function EditOrderModal({ order, ...dialog }: DialogProps & { order: AdminOrder }) {
  const form = useAdminForm<UpdateOrderInput>({
    initial: {
      status: order.status,
      startCount: order.startCount,
      delivered: order.delivered,
      errorMessage: order.errorMessage ?? '',
    },
    validate: ({ status, delivered }) => ({
      delivered:
        delivered > order.quantity
          ? `Đơn này chỉ đặt ${formatNumber(order.quantity)}`
          : status === 'completed' && delivered < order.quantity
            ? 'Đơn hoàn thành phải chạy đủ số lượng'
            : null,
    }),
    send: (values) => adminService.updateOrder(order.id, values),
    message: `Đã sửa đơn #${order.id}`,
    onSaved: dialog.onClose,
  })
  const { status } = form.values
  return (
    <FormModal {...dialog} title={`Sửa đơn #${order.id}`} icon={PencilSimpleIcon} form={form}>
      <SelectField
        label="Trạng thái"
        {...form.field('status')}
        options={statusOptions}
        // Chuyển sang hoàn thành thì điền luôn đủ số lượng.
        onChange={(next) => form.change({ status: next, ...(next === 'completed' && { delivered: order.quantity }) })}
      />
      <div className="grid grid-cols-2 gap-4">
        <NumberField label="Số ban đầu" {...form.field('startCount')} />
        <NumberField label="Đã chạy" hint={`Khách đặt ${formatNumber(order.quantity)}`} {...form.field('delivered')} />
      </div>
      {(status === 'error' || status === 'cancelled') && (
        <TextField label="Lý do" hint="Khách thấy dòng này khi mở chi tiết đơn." maxLength={200} {...form.field('errorMessage')} />
      )}
    </FormModal>
  )
}
