import { ClockCounterClockwiseIcon, WarningIcon } from '@phosphor-icons/react'
import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card } from '@/components/ui/Card'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/States'
import { useDepositInfo } from '@/hooks/use-payments'
import { IS_MOCK } from '@/lib/http'
import { BankTransfer } from './BankTransfer'
import { DepositHistory } from './DepositHistory'

export function DepositPage() {
  const { data, isError, refetch } = useDepositInfo()
  const { hash } = useLocation()
  const isReady = data !== undefined

  // Trang chủ có link tới #lich-su. Phần phía trên tải xong thì vị trí cuộn mới đúng.
  useEffect(() => {
    if (isReady && hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [isReady, hash])

  return (
    <>
      <PageHeader title="Nạp tiền" />
      <div className="space-y-5">
        {IS_MOCK && (
          <p className="flex items-center gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
            <WarningIcon size={20} weight="fill" aria-hidden className="shrink-0" />
            Bản dùng thử với số tài khoản giả. Không chuyển tiền thật.
          </p>
        )}
        {isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : data ? (
          <BankTransfer info={data} />
        ) : (
          <PageLoader />
        )}
        <Card id="lich-su" title="Lịch sử nạp tiền" icon={ClockCounterClockwiseIcon} bodyClassName="p-4 sm:p-5">
          <DepositHistory />
        </Card>
      </div>
    </>
  )
}
