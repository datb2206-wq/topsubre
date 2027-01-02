import { GiftIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { NumberField } from '@/components/form/fields'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { IconButton } from '@/components/ui/IconButton'
import { useAdminForm } from '@/hooks/use-admin-form'
import { validatePromotions } from '@/lib/admin-rules'
import { adminService } from '@/services/admin'
import type { DepositPromotion } from '@/types'

/** Các mốc tặng thêm khi nạp tiền. */
export function PromotionsForm({ promotions }: { promotions: DepositPromotion[] }) {
  const form = useAdminForm<{ promotions: DepositPromotion[] }>({
    initial: { promotions },
    validate: (values) => ({ promotions: validatePromotions(values.promotions) }),
    send: (values) => adminService.updatePromotions(values.promotions),
    message: 'Đã lưu khuyến mãi',
  })
  const { value, onChange, error } = form.field('promotions')
  const change = (index: number, next: Partial<DepositPromotion>) => onChange(value.map((item, at) => (at === index ? { ...item, ...next } : item)))
  return (
    <Card title="Khuyến mãi nạp tiền" icon={GiftIcon} bodyClassName="p-4 sm:p-6">
      <form onSubmit={form.handleSubmit} noValidate className="space-y-4 text-sm">
        <p className="leading-relaxed">
          Nạp đạt mốc nào thì được tặng theo mốc đó, đạt nhiều mốc chỉ tính mốc cao nhất. Không có mốc nào là không khuyến mãi.
        </p>
        {value.map((item, index) => (
          <div key={index} className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto] items-end gap-2">
            <NumberField label="Nạp từ" unit="VNĐ" value={item.minAmount} onChange={(minAmount) => change(index, { minAmount })} />
            <NumberField label="Tặng" unit="%" value={item.percent} onChange={(percent) => change(index, { percent })} />
            <span className="grid h-[46px] place-items-center">
              <IconButton icon={TrashIcon} label={`Xóa mốc ${index + 1}`} isDanger onClick={() => onChange(value.filter((_, at) => at !== index))} />
            </span>
          </div>
        ))}
        {error && (
          <p role="alert" className="text-[13px] text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-2.5">
          <Button type="submit" variant="strong" isLoading={form.isPending}>
            Lưu khuyến mãi
          </Button>
          <Button variant="soft" onClick={() => onChange([...value, { minAmount: 0, percent: 0 }])}>
            <PlusIcon size={15} weight="bold" aria-hidden />
            Thêm mốc
          </Button>
        </div>
      </form>
    </Card>
  )
}
