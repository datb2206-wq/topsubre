import { Link, useParams, useSearchParams } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/States'
import { paths } from '@/config/paths'
import { useAuth } from '@/hooks/use-auth'
import { useCategoryDetail } from '@/hooks/use-catalog'
import { cn } from '@/lib/cn'
import { ApiError } from '@/lib/http'
import { GuestCard } from '@/components/shared/GuestCard'
import { NotFoundPage } from '../NotFoundPage'
import { OrderHistory } from '../history/OrderHistory'
import { CreateOrder } from './CreateOrder'

const tabClass = (isActive: boolean) =>
  cn(
    'grid h-[42px] place-items-center rounded-md border border-primary text-[15px] font-semibold transition-colors',
    isActive ? 'bg-primary text-white' : 'bg-surface text-ink hover:bg-primary/10',
  )

export function OrderPage() {
  const { platform: platformSlug = '', category: categorySlug = '' } = useParams()
  const [params] = useSearchParams()
  const { user, isPending } = useAuth()
  const { data, error, refetch } = useCategoryDetail(platformSlug, categorySlug)
  const isHistory = params.get('tab') === 'lich-su'

  if (error instanceof ApiError && error.status === 404) return <NotFoundPage />
  if (error) return <ErrorState onRetry={() => void refetch()} />
  if (!data || isPending) return <PageLoader />

  const { platform, category } = data
  return (
    <>
      <PageHeader
        title={`${platform.name} - ${category.name}`}
        parents={[{ label: platform.name, to: `${paths.services}?nen-tang=${platform.slug}` }]}
        current={category.name}
      />
      <div className="border-t border-dashed border-line pt-4 sm:p-5 sm:pb-0">
        <nav aria-label="Chế độ xem" className="mb-4 grid grid-cols-2 gap-2">
          <Link to={{ search: '' }} aria-current={isHistory ? undefined : 'page'} className={tabClass(!isHistory)}>
            Tạo đơn
          </Link>
          <Link to={{ search: '?tab=lich-su' }} aria-current={isHistory ? 'page' : undefined} className={tabClass(isHistory)}>
            Lịch sử
          </Link>
        </nav>
        {!isHistory ? (
          // Đổi danh mục thì dựng lại form, để không giữ link và server của danh mục cũ.
          <CreateOrder key={category.id} detail={data} />
        ) : user ? (
          <section className="rounded-xl border border-primary/25 bg-surface p-4 sm:p-6">
            <OrderHistory categoryId={category.id} />
          </section>
        ) : (
          <GuestCard />
        )}
      </div>
    </>
  )
}
