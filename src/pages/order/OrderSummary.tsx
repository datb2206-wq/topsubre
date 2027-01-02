import { Money, UnitPrice } from '@/components/shared/Money'
import { formatNumber } from '@/lib/format'

interface OrderSummaryProps {
  quantity: number
  rate: number
  minutes: number | null
  total: number
}

export function OrderSummary({ quantity, rate, minutes, total }: OrderSummaryProps) {
  const rows = [
    { label: minutes === null ? 'Số lượng' : 'Số mắt', value: formatNumber(quantity) },
    { label: 'Đơn giá', value: <UnitPrice rate={rate} isPerMinute={minutes !== null} /> },
    ...(minutes === null ? [] : [{ label: 'Thời gian', value: `${minutes} phút` }]),
  ]
  return (
    <section aria-label="Tổng kết đơn hàng" className="rounded-md border border-primary/25 bg-primary/10 p-4 text-sm">
      <h3 className="mb-3 text-center font-semibold text-primary-ink">Tổng kết đơn hàng</h3>
      <dl className="space-y-2">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4">
            <dt className="text-ink-2">{row.label}</dt>
            <dd className="font-semibold text-ink">{row.value}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 border-t border-primary/25 pt-2.5">
          <dt className="font-semibold text-ink">Tổng thanh toán</dt>
          <dd aria-live="polite" className="text-lg font-bold text-primary-ink">
            {/* Dựng lại khi tổng tiền đổi, để con số nảy nhẹ cho khách để ý. */}
            <span key={total} className="inline-block origin-right animate-bump">
              <Money value={total} />
            </span>
          </dd>
        </div>
      </dl>
    </section>
  )
}
