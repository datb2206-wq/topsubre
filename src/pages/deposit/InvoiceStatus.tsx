import { HourglassMediumIcon, TimerIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { Link } from 'react-router'
import { SuccessMark } from '@/components/shared/SuccessMark'
import { buttonClass } from '@/components/ui/button-styles'
import { paths } from '@/config/paths'
import { site } from '@/config/site'
import { useAuth } from '@/hooks/use-auth'
import { useCountdown } from '@/hooks/use-countdown'
import { cn } from '@/lib/cn'
import { formatMoney } from '@/lib/format'
import { IS_MOCK } from '@/lib/http'
import type { DepositInvoice } from '@/types'

interface StatusPanelProps {
  /** Biểu tượng 64px phía trên tiêu đề. */
  mark: ReactNode
  title: string
  children: ReactNode
}

const markClass = 'grid size-16 place-items-center rounded-full'

function StatusPanel({ mark, title, children }: StatusPanelProps) {
  return (
    <div className="flex flex-col items-center text-center">
      {mark}
      <h2 className="mt-4 text-lg font-bold text-ink">{title}</h2>
      <div className="mt-2 w-full space-y-4 text-sm leading-relaxed font-normal text-ink-3">{children}</div>
    </div>
  )
}

function Countdown({ until }: { until: string }) {
  const seconds = useCountdown(until)
  const time = [Math.floor(seconds / 60), seconds % 60].map((part) => String(part).padStart(2, '0')).join(':')
  return (
    <p className="rounded-xl bg-ink-3/8 px-4 py-3">
      Hóa đơn hết hạn sau
      <span role="timer" aria-live="off" className="block text-2xl leading-9 font-bold text-ink tabular-nums">
        {time}
      </span>
    </p>
  )
}

const supportLink = (
  <a href={site.supportUrl} target="_blank" rel="noreferrer" className="font-semibold text-primary-ink underline underline-offset-2">
    nhắn hỗ trợ
  </a>
)

/** Tình trạng hóa đơn: đang chờ tiền, đã cộng tiền hoặc hết hạn. */
export function InvoiceStatus({ invoice }: { invoice: DepositInvoice }) {
  const { user } = useAuth()
  // Mở lại hóa đơn cũ thì không tung hoa giấy, chỉ tung khi tiền vào ngay lúc khách đang chờ.
  const [wasPending] = useState(invoice.status === 'pending')

  if (invoice.status === 'success') {
    return (
      <StatusPanel mark={<SuccessMark isCelebrating={wasPending} />} title="Nạp tiền thành công">
        <p>
          Đã cộng{' '}
          <b className="font-bold text-emerald-700 dark:text-emerald-400">{formatMoney(invoice.amount + invoice.bonus)}</b> vào tài khoản
          {user && `, số dư hiện tại là ${formatMoney(user.balance)}`}.
        </p>
        <div className="flex flex-col gap-2.5">
          <Link to={paths.services} className={buttonClass({ variant: 'strong', block: true })}>
            Mua dịch vụ
          </Link>
          <Link to={paths.deposit} className={buttonClass({ variant: 'outline', block: true })}>
            Nạp thêm
          </Link>
        </div>
      </StatusPanel>
    )
  }

  if (invoice.status === 'expired') {
    return (
      <StatusPanel
        mark={
          <span aria-hidden className={cn(markClass, 'bg-ink-3/12 text-ink-3')}>
            <TimerIcon size={34} weight="duotone" />
          </span>
        }
        title="Hóa đơn đã hết hạn"
      >
        <p>Không chuyển tiền theo hóa đơn này nữa. Nếu bạn đã chuyển rồi, hãy {supportLink} kèm mã hóa đơn.</p>
        <Link to={paths.deposit} className={buttonClass({ variant: 'strong', block: true })}>
          Tạo hóa đơn mới
        </Link>
      </StatusPanel>
    )
  }

  return (
    <StatusPanel
      mark={
        <span aria-hidden className={cn(markClass, 'bg-amber-500/15 text-amber-600 dark:text-amber-400')}>
          <HourglassMediumIcon size={34} weight="duotone" className="animate-turn" />
        </span>
      }
      title="Đang chờ thanh toán"
    >
      <p>Tiền thường vào sau 1 đến 5 phút. Trang này tự cập nhật, bạn không cần tải lại.</p>
      <Countdown until={invoice.expiresAt} />
      {IS_MOCK && (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-amber-800 dark:text-amber-200">
          Bản dùng thử với tài khoản nhận tiền giả, đừng chuyển tiền thật. Hóa đơn mới tạo sẽ tự hoàn tất sau khoảng 15 giây.
        </p>
      )}
      <p>
        Đã chuyển mà chưa thấy tiền? Hãy {supportLink} kèm mã hóa đơn và ảnh biên lai.
      </p>
    </StatusPanel>
  )
}
