import { AdminHeader } from '@/components/layout/AdminHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/ui/States'
import { useAdminOverview } from '@/hooks/use-admin'
import { PeriodCards } from './PeriodCards'
import { ReportSection } from './ReportSection'
import { TodoList } from './TodoList'

export function OverviewPage() {
  const { data, isError, refetch } = useAdminOverview()
  return (
    <>
      <AdminHeader title="Tổng quan" />
      <div className="space-y-6">
        {isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : (
          <>
            <PeriodCards periods={data?.periods} />
            {data ? <TodoList todo={data.todo} /> : <Skeleton className="h-[98px] rounded-2xl" />}
          </>
        )}
        <ReportSection />
      </div>
    </>
  )
}
