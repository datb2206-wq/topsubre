import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/States'
import { useDepositInfo } from '@/hooks/use-payments'
import { DepositHistory } from './DepositHistory'
import { DepositMethods } from './DepositMethods'
import { DepositNotes, DepositNoticePopup } from './DepositNotes'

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
      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : data ? (
        <>
          <div className="space-y-6 sm:space-y-10">
            <DepositNotes notes={data.notes} />
            <DepositMethods methods={data.methods} promotions={data.promotions} />
          </div>
          <DepositNoticePopup notes={data.notes} />
        </>
      ) : (
        <PageLoader />
      )}
      <div id="lich-su" className="mt-6 scroll-mt-20">
        <DepositHistory />
      </div>
    </>
  )
}
