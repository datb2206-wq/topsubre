import { ArrowUUpLeftIcon } from '@phosphor-icons/react'
import { NumberField, SelectField, TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { Button } from '@/components/ui/Button'
import { orderStatusLabels } from '@/config/labels'
import { useAdminForm } from '@/hooks/use-admin-form'
import type { DialogProps } from '@/hooks/use-dialog'
import { validateRequired } from '@/lib/admin-rules'
import { formatMoney, formatNumber } from '@/lib/format'
import { calcOrderTotal } from '@/lib/pricing'
import { adminService } from '@/services/admin'
import type { AdminOrder, RefundOrderInput } from '@/types'

const statusOptions = (['cancelled', 'error', 'completed', 'running'] as const).map((value) => ({ value, label: orderStatusLabels[value].label }))

/** Hoàn tiền vào số dư của khách. Gợi ý sẵn đúng phần chưa chạy. */
export function RefundModal({ order, ...dialog }: DialogProps & { order: AdminOrder }) {
  const left = order.total - order.refunded
  const delivered = calcOrderTotal({ rate: order.rate, quantity: order.delivered, minutes: order.minutes })
  const undelivered = Math.max(0, Math.min(left, order.total - delivered - order.refunded))
  const form = useAdminForm<RefundOrderInput>({
    initial: { amount: undelivered || left, status: order.status === 'running' ? 'cancelled' : order.status, reason: '' },
    validate: ({ amount, reason }) => ({
      amount: amount <= 0 ? 'Vui lòng nhập số tiền hoàn' : amount > left ? `Chỉ còn hoàn được tối đa ${formatMoney(left)}` : null,
      reason: validateRequired(reason, 'lý do'),
    }),
    send: (values) => adminService.refundOrder(order.id, values),
    message: `Đã hoàn tiền đơn #${order.id}`,
    onSaved: dialog.onClose,
  })
  const picks = [
    { label: 'Phần chưa chạy', amount: undelivered },
    { label: 'Toàn bộ', amount: left },
  ].filter((pick) => pick.amount > 0)

  return (
    <FormModal {...dialog} title={`Hoàn tiền đơn #${order.id}`} icon={ArrowUUpLeftIcon} submitLabel="Hoàn tiền" form={form}>
      <p className="leading-relaxed">
        Khách <b className="font-semibold text-ink">{order.username}</b> đã trả {formatMoney(order.total)}
        {order.refunded > 0 && `, đã được hoàn ${formatMoney(order.refunded)}`}. Đơn chạy được {formatNumber(order.delivered)}/
        {formatNumber(order.quantity)}.
      </p>
      <div>
        <NumberField label="Số tiền hoàn" unit="VNĐ" {...form.field('amount')} />
        <div role="group" aria-label="Chọn nhanh số tiền" className="mt-2 flex flex-wrap gap-2">
          {picks.map((pick) => (
            <Button key={pick.label} variant="soft" size="sm" onClick={() => form.change({ amount: pick.amount })}>
              {pick.label}: {formatMoney(pick.amount)}
            </Button>
          ))}
        </div>
      </div>
      <SelectField label="Trạng thái sau khi hoàn" options={statusOptions} {...form.field('status')} />
      <TextField label="Lý do" hint="Khách thấy dòng này trong lịch sử tài khoản." maxLength={200} {...form.field('reason')} />
    </FormModal>
  )
}
