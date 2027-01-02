import { ArrowCircleDownIcon, ArrowCircleUpIcon, type Icon, WalletIcon } from '@phosphor-icons/react'
import { type CSSProperties, useEffect } from 'react'
import { Link } from 'react-router'
import { Money } from '@/components/shared/Money'
import { Skeleton } from '@/components/ui/Skeleton'
import { paths } from '@/config/paths'
import { useDashboard } from '@/hooks/use-content'
import { useCountUp } from '@/hooks/use-count-up'
import { useCurrency } from '@/hooks/use-currency'
import { cn } from '@/lib/cn'

interface StatCard {
  key: 'balance' | 'totalDeposit' | 'totalSpent'
  label: string
  icon: Icon
  to: string
  iconClassName: string
  unitClassName: string
}

const cards: StatCard[] = [
  {
    key: 'balance',
    label: 'Số dư hiện tại',
    icon: WalletIcon,
    to: paths.deposit,
    iconClassName: 'from-[#4ade80] to-[#16a34a] shadow-green-500/30',
    unitClassName: 'text-primary-ink',
  },
  {
    key: 'totalDeposit',
    label: 'Tổng đã nạp',
    icon: ArrowCircleUpIcon,
    to: `${paths.deposit}#lich-su`,
    iconClassName: 'from-[#60a5fa] to-[#2563eb] shadow-blue-500/30',
    unitClassName: 'text-blue-600 dark:text-blue-300',
  },
  {
    key: 'totalSpent',
    label: 'Đã sử dụng',
    icon: ArrowCircleDownIcon,
    to: paths.accountHistory,
    iconClassName: 'from-[#fb923c] to-[#ea580c] shadow-orange-500/30',
    unitClassName: 'text-orange-600 dark:text-orange-300',
  },
]

let hasCounted = false

/** Mới mở web thì số chạy từ 0 lên. Sau đó chỉ chạy khi số thay đổi, để quay lại trang chủ không phải chờ. */
function StatValue({ value }: { value: number }) {
  const shown = useCountUp(value, hasCounted ? value : 0)
  useEffect(() => {
    hasCounted = true
  }, [])
  return <Money value={shown} />
}

export function StatCards() {
  const { data, isError } = useDashboard()
  const { currency } = useCurrency()
  return (
    // Cỡ chữ và icon theo bề rộng thật của khung, vì sidebar chiếm bớt chỗ trên màn hình vừa.
    <section aria-label="Số liệu tài khoản" className="@container">
      <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-3 @2xl:gap-5">
        {cards.map(({ key, label, icon: CardIcon, to, iconClassName, unitClassName }, index) => (
          <div key={key} className="group">
            <Link
              to={to}
              className="relative flex h-full lift items-center justify-between gap-3 overflow-hidden rounded-[20px] border border-[var(--card-line)] bg-linear-135 from-surface to-slate-100 p-5 shadow-[0_10px_40px_rgb(0_0_0/0.04)] group-hover:shadow-[0_20px_50px_rgb(34_197_94/0.15)] dark:to-surface-2"
            >
              <span
                aria-hidden
                className="absolute top-0 right-0 size-[100px] rounded-bl-full bg-linear-135 from-green-500/12 to-transparent to-60%"
              />
              <span className="min-w-0">
                <span className="mb-2 block text-sm text-ink-3">{label}</span>
                {data ? (
                  <span className="block text-2xl font-bold tracking-tight text-ink @2xl:text-[clamp(18px,2.2cqi,24px)] @2xl:leading-8">
                    <StatValue value={data[key]} />
                  </span>
                ) : isError ? (
                  <span className="block text-2xl leading-8 font-bold text-ink-3">--</span>
                ) : (
                  <Skeleton className="my-1 h-6 w-28" />
                )}
                <span className={cn('mt-1 flex items-center gap-1 text-xs', unitClassName)}>
                  <CardIcon size={13} weight="bold" aria-hidden />
                  {currency === 'USD' ? 'USD' : 'VNĐ'}
                </span>
              </span>
              <span
                style={{ '--shine-delay': `${1 + index * 0.25}s` } as CSSProperties}
                className={cn(
                  'relative grid size-[60px] shrink-0 shine place-items-center overflow-hidden rounded-2xl bg-linear-135 text-white shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-[10deg] @2xl:@max-4xl:size-11',
                  iconClassName,
                )}
              >
                <CardIcon size={28} weight="duotone" aria-hidden />
              </span>
            </Link>
          </div>
        ))}
      </div>
    </section>
  )
}
