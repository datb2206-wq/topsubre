import { NewspaperIcon } from '@phosphor-icons/react'
import { useParams } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { ContentSections } from '@/components/shared/ContentSections'
import { Card } from '@/components/ui/Card'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/States'
import { paths } from '@/config/paths'
import { usePost } from '@/hooks/use-content'
import { formatDate } from '@/lib/format'
import { ApiError } from '@/lib/http'
import { NotFoundPage } from '../NotFoundPage'

export function PostPage() {
  const { slug = '' } = useParams()
  const { data: post, error, refetch } = usePost(slug)

  if (error instanceof ApiError && error.status === 404) return <NotFoundPage />
  if (error) return <ErrorState onRetry={() => void refetch()} />
  if (!post) return <PageLoader />

  return (
    <>
      <PageHeader title={post.title} parents={[{ label: 'Bài viết', to: paths.posts }]} current="Chi tiết" />
      <Card
        title={`Đăng ngày ${formatDate(post.createdAt)}`}
        icon={NewspaperIcon}
        bodyClassName="p-5 sm:p-6"
      >
        <p className="mb-6 max-w-[860px] text-base leading-relaxed text-ink">{post.excerpt}</p>
        <ContentSections sections={post.sections} />
      </Card>
    </>
  )
}
