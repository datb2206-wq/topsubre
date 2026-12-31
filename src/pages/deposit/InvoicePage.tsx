import { ReceiptIcon } from '@phosphor-icons/react'
import { useParams } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { DetailList } from '@/components/shared/DetailList'
import { StatusBadge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/States'
import { depositStatusLabels } from '@/config/labels'
import { paths } from '@/config/paths'
import { useInvoice } from '@/hooks/use-payments'
import { formatDateTime, formatMoney } from '@/lib/format'
import { ApiError } from '@/lib/http'
import { NotFoundPage } from '../NotFoundPage'
import { InvoiceStatus } from './InvoiceStatus'
import { PaymentGuide } from './PaymentGuide'

export function InvoicePage() {
  const { code = '' } = useParams()
  const { data: invoice, error, refetch } = useInvoice(code)

  if (error instanceof ApiError && error.status === 404) return <NotFoundPage />
  // Đang chờ tiền mà mất mạng một nhịp thì vẫn giữ hóa đơn trên màn hình.
  if (!invoice) return error ? <ErrorState onRetry={() => void refetch()} /> : <PageLoader />

  return (
    <>
      <PageHeader title={`Hóa đơn ${invoice.code}`} parents={[{ label: 'Nạp tiền', to: paths.deposit }]} current={invoice.code} />
      <div className="mx-auto grid grid-cols-1 max-w-[1100px] items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card
          title={invoice.method.name}
          icon={ReceiptIcon}
          extra={<StatusBadge status={depositStatusLabels[invoice.status]} />}
          bodyClassName="@container/guide p-4 sm:p-6"
        >
          {invoice.status === 'pending' ? (
            <PaymentGuide invoice={invoice} />
          ) : (
            <DetailList
              items={[
                { label: 'Mã hóa đơn', value: invoice.code },
                { label: 'Số tiền', value: formatMoney(invoice.amount) },
                invoice.bonus > 0 && { label: 'Khuyến mãi', value: `+${formatMoney(invoice.bonus)}` },
                { label: 'Tạo lúc', value: formatDateTime(invoice.createdAt) },
                invoice.paidAt !== null && { label: 'Thanh toán lúc', value: formatDateTime(invoice.paidAt) },
              ]}
            />
          )}
        </Card>
        <aside aria-live="polite" className="soft-card p-5 sm:p-6">
          <InvoiceStatus invoice={invoice} />
        </aside>
      </div>
    </>
  )
}
