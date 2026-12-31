import { CurrencyCircleDollarIcon, CurrencyDollarIcon, type Icon } from '@phosphor-icons/react'
import { Dropdown } from '@/components/ui/Dropdown'
import { site } from '@/config/site'
import { useCurrency } from '@/hooks/use-currency'
import { cn } from '@/lib/cn'
import { type Currency, formatMoney } from '@/lib/format'
import { headerButtonClass } from './header-button'

const options: Array<{ currency: Currency; label: string; icon: Icon }> = [
  { currency: 'VND', label: 'VNĐ', icon: CurrencyCircleDollarIcon },
  { currency: 'USD', label: 'USD', icon: CurrencyDollarIcon },
]

/** Chọn loại tiền để xem giá. Hệ thống vẫn thu và trừ tiền bằng VNĐ. */
export function CurrencyMenu({ className }: { className?: string }) {
  const { currency, setCurrency } = useCurrency()
  return (
    <Dropdown
      label="Đổi loại tiền"
      trigger={<CurrencyCircleDollarIcon size={24} weight="duotone" aria-hidden />}
      triggerClassName={cn(headerButtonClass, className)}
      panelClassName="w-44 p-2"
    >
      {(close) => (
        <>
          {options.map(({ currency: value, label, icon: OptionIcon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === currency}
              onClick={() => {
                setCurrency(value)
                close()
              }}
              className={cn(
                'flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                value === currency ? 'bg-primary/10 text-primary-ink' : 'text-ink-2 hover:bg-primary/6',
              )}
            >
              <OptionIcon size={18} weight="duotone" aria-hidden />
              {label}
            </button>
          ))}
          <p className="mt-1.5 border-t border-line/70 px-3 pt-2 pb-1 text-xs whitespace-nowrap text-ink-3">
            1 USD = {formatMoney(site.usdRate)}
          </p>
        </>
      )}
    </Dropdown>
  )
}
