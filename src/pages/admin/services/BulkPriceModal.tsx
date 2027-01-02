import { PercentIcon } from '@phosphor-icons/react'
import { NumberField, SelectField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { useAdminForm } from '@/hooks/use-admin-form'
import type { DialogProps } from '@/hooks/use-dialog'
import { formatMoney, formatNumber } from '@/lib/format'
import { adjustedRate } from '@/lib/pricing'
import { adminService } from '@/services/admin'
import type { AdminCatalog, BulkPriceInput } from '@/types'
import { groupServers, isInScope, parseScope, scopeOptions } from './service-scope'

type Action = 'raise' | 'lower' | 'margin'

const actionOptions: Array<{ value: Action; label: string }> = [
  { value: 'raise', label: 'Tăng giá bán' },
  { value: 'lower', label: 'Giảm giá bán' },
  { value: 'margin', label: 'Đặt giá bán bằng giá vốn cộng lãi' },
]

interface FormValues {
  scope: string
  action: Action
  percent: number
}

const toInput = ({ scope, action, percent }: FormValues): BulkPriceInput => ({
  ...parseScope(scope),
  mode: action === 'margin' ? 'margin' : 'percent',
  value: action === 'lower' ? -percent : percent,
})

/** Những server sẽ đổi giá. Tính theo giá vốn thì bỏ qua server chưa nhập giá vốn. */
function serversToChange(catalog: AdminCatalog, { scope, action }: FormValues) {
  const inScope = groupServers(catalog)
    .filter((group) => isInScope(scope, group))
    .flatMap((group) => group.servers)
  const affected = action === 'margin' ? inScope.filter((server) => server.cost > 0) : inScope
  return { affected, skippedCount: inScope.length - affected.length }
}

const MAX_PERCENT: Record<Action, number> = { raise: 1000, lower: 90, margin: 1000 }
const PREVIEW_ROWS = 4

/** Chỉnh giá nhiều server cùng lúc, có bảng xem trước giá cũ và giá mới. */
export function BulkPriceModal({ catalog, scope, ...dialog }: DialogProps & { catalog: AdminCatalog; scope: string }) {
  const form = useAdminForm<FormValues>({
    initial: { scope, action: 'raise', percent: 10 },
    validate: (values) => {
      const { action, percent } = values
      return {
        scope: serversToChange(catalog, values).affected.length === 0 ? 'Không có server nào đổi giá được' : null,
        percent: percent <= 0 ? 'Vui lòng nhập phần trăm' : percent > MAX_PERCENT[action] ? `Nhiều nhất ${formatNumber(MAX_PERCENT[action])}%` : null,
      }
    },
    send: (values) => adminService.changePrices(toInput(values)),
    message: 'Đã chỉnh giá',
    onSaved: dialog.onClose,
  })
  const input = toInput(form.values)
  const { affected, skippedCount } = serversToChange(catalog, form.values)

  return (
    <FormModal
      {...dialog}
      title="Chỉnh giá hàng loạt"
      icon={PercentIcon}
      submitLabel={`Đổi giá ${formatNumber(affected.length)} server`}
      form={form}
    >
      <SelectField label="Áp dụng cho" options={[{ value: '', label: 'Mọi server' }, ...scopeOptions(catalog)]} {...form.field('scope')} />
      <SelectField label="Cách chỉnh" options={actionOptions} {...form.field('action')} />
      <NumberField label={form.values.action === 'margin' ? 'Lãi' : 'Phần trăm'} unit="%" {...form.field('percent')} />
      {skippedCount > 0 && (
        <p className="rounded-lg bg-amber-500/12 px-4 py-3 leading-relaxed text-amber-800 dark:text-amber-300">
          {formatNumber(skippedCount)} server chưa nhập giá vốn nên giữ nguyên giá.
        </p>
      )}
      {affected.length > 0 && (
        <div>
          <p className="mb-2 font-semibold text-ink">Xem trước, giá cho 1.000</p>
          <ul className="divide-y divide-line rounded-lg border border-line px-4">
            {affected.slice(0, PREVIEW_ROWS).map((server) => (
              <li key={server.id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2.5">
                <span className="min-w-0 truncate">{server.name}</span>
                <span className="text-ink-3 tabular-nums">
                  {formatMoney(server.rate)} <span aria-label="thành">→</span>{' '}
                  <b className="font-semibold text-ink">{formatMoney(adjustedRate(server, input))}</b>
                </span>
              </li>
            ))}
            {affected.length > PREVIEW_ROWS && (
              <li className="py-2.5 text-ink-3">và {formatNumber(affected.length - PREVIEW_ROWS)} server nữa</li>
            )}
          </ul>
        </div>
      )}
      <p className="leading-relaxed text-ink-3">Đơn đã đặt giữ nguyên giá cũ. Đổi giá xong không hoàn tác được, chỉ chỉnh lại bằng tay.</p>
    </FormModal>
  )
}
