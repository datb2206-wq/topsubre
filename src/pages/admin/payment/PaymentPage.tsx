import { PlusIcon } from '@phosphor-icons/react'
import { AdminHeader } from '@/components/layout/AdminHeader'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { usePaymentConfig } from '@/hooks/use-admin'
import { useDialog } from '@/hooks/use-dialog'
import { DepositNotesForm } from './DepositNotesForm'
import { MethodCard } from './MethodCard'
import { MethodModal } from './MethodModal'
import { PromotionsForm } from './PromotionsForm'

const methodGrid = 'grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3'

export function PaymentPage() {
  const { data: config, isError, refetch } = usePaymentConfig()
  const [openCreate, createDialog] = useDialog((_: void, props) => <MethodModal {...props} />)
  return (
    <>
      <AdminHeader title="Cách nạp tiền">
        <Button variant="strong" onClick={() => openCreate()}>
          <PlusIcon size={17} weight="bold" aria-hidden />
          Thêm cách nạp
        </Button>
      </AdminHeader>
      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : config ? (
        <div className="space-y-5">
          {config.methods.length === 0 && <EmptyState title="Chưa có cách nạp nào, khách chưa nạp tiền được" />}
          <div className={methodGrid}>
            {config.methods.map((method) => (
              <MethodCard key={method.id} method={method} />
            ))}
          </div>
          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
            <PromotionsForm promotions={config.promotions} />
            <DepositNotesForm notes={config.notes} />
          </div>
        </div>
      ) : (
        <div className={methodGrid}>
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-[400px] rounded-2xl" />
          ))}
        </div>
      )}
      {createDialog}
    </>
  )
}
