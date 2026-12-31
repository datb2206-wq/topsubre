import { FileTextIcon } from '@phosphor-icons/react'
import { PageHeader } from '@/components/layout/PageHeader'
import { ContentSections } from '@/components/shared/ContentSections'
import { Card } from '@/components/ui/Card'
import { SkeletonRows } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/ui/States'
import { site } from '@/config/site'
import { useTerms } from '@/hooks/use-content'

export function TermsPage() {
  const { data: terms, isError, refetch } = useTerms()
  return (
    <>
      <PageHeader title="Điều khoản sử dụng" />
      <Card title={`Quy định khi sử dụng ${site.name}`} icon={FileTextIcon} bodyClassName="p-5 sm:p-6">
        {isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : terms ? (
          <ContentSections sections={terms} />
        ) : (
          <SkeletonRows rows={4} className="h-20" />
        )}
      </Card>
    </>
  )
}
