import { FileTextIcon } from '@phosphor-icons/react'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { CardPageHeader } from '@/components/layout/CardPageHeader'
import { ContentSections } from '@/components/shared/ContentSections'
import { RichText } from '@/components/shared/RichText'
import { paddedCardClass } from '@/components/ui/card-styles'
import { SkeletonRows } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/ui/States'
import { useTerms } from '@/hooks/use-content'
import { cn } from '@/lib/cn'

const TITLE = 'Điều khoản sử dụng'

export function TermsPage() {
  const { data: terms, isError, refetch } = useTerms()
  return (
    <div className="mx-auto max-w-[856px]">
      <Breadcrumb current={TITLE} className="mb-[17px] text-ink-3" currentClassName="text-ink" />
      <article className={cn(paddedCardClass, 'sm:pb-10')}>
        <CardPageHeader title={TITLE} description="Vui lòng đọc kỹ trước khi sử dụng dịch vụ." icon={FileTextIcon} />
        <hr className="mt-5 mb-[21px] border-line" />
        {isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : terms ? (
          <>
            <ContentSections sections={terms.sections} headingClassName="text-[22px] leading-7 uppercase max-sm:text-lg" />
            {terms.note && (
              <section className="mt-7 leading-7">
                <h2 className="text-[17px] font-bold text-ink">Ghi chú quan trọng</h2>
                <p className="mt-2 text-base leading-7 font-normal max-sm:text-[15px]">
                  <RichText text={terms.note} />
                </p>
              </section>
            )}
          </>
        ) : (
          <SkeletonRows rows={4} className="h-28" />
        )}
      </article>
    </div>
  )
}
