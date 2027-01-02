import { CheckCircleIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import type { DepositInfo, DepositMethod } from '@/types'
import { CreateInvoiceModal } from './CreateInvoiceModal'

/** Các cách nạp tiền, mỗi cách một thẻ. */
export function DepositMethods({ methods, promotions }: Pick<DepositInfo, 'methods' | 'promotions'>) {
  // Giữ cách vừa chọn khi đóng, để hộp thoại không bị trống trong lúc mờ dần.
  const [selected, setSelected] = useState<DepositMethod | null>(null)
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <ul className="flex flex-wrap justify-center gap-6">
        {methods.map((method) => (
          <li key={method.id} className="group max-w-[410px] flex-[1_1_260px]">
            <div className="flex h-full lift flex-col rounded-xl border border-primary/25 bg-surface group-hover:shadow-[var(--card-shadow-hover)]">
              <h2 className="flex min-h-[77px] items-center border-b border-line/70 px-6 text-lg font-semibold text-primary-ink">{method.name}</h2>
              <div className="flex flex-1 flex-col justify-between gap-7 px-6 pt-7 pb-6">
                <ul className="space-y-[11px]">
                  {method.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2.5 text-base leading-6 text-ink">
                      <CheckCircleIcon size={18} aria-hidden className="shrink-0 text-primary-ink" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(method)
                    setIsOpen(true)
                  }}
                  className="h-[42px] cursor-pointer rounded-md border border-line bg-surface text-base font-semibold text-primary-ink transition-colors hover:border-strong hover:bg-strong hover:text-white"
                >
                  Tạo hóa đơn
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {selected && (
        // Chọn cách nạp khác thì dựng lại form, để không giữ số tiền và lỗi của lần trước.
        <CreateInvoiceModal key={selected.id} method={selected} promotions={promotions} isOpen={isOpen} onClose={() => setIsOpen(false)} />
      )}
    </>
  )
}
