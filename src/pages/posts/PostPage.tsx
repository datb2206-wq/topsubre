import { CalendarBlankIcon } from '@phosphor-icons/react'
import { Link, useParams } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { ContentSections } from '@/components/shared/ContentSections'
import { PostCover } from '@/components/shared/PostCover'
import { plainCardClass } from '@/components/ui/card-styles'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/States'
import { paths } from '@/config/paths'
import { usePost, usePosts } from '@/hooks/use-content'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/format'
import { ApiError } from '@/lib/http'
import { NotFoundPage } from '../NotFoundPage'

const MAX_OTHER_POSTS = 5

function OtherPosts({ currentSlug }: { currentSlug: string }) {
  const { data: posts = [] } = usePosts()
  const others = posts.filter((post) => post.slug !== currentSlug).slice(0, MAX_OTHER_POSTS)
  if (others.length === 0) return null
  return (
    <aside className={cn(plainCardClass, 'p-5')}>
      <h2 className="text-base font-bold text-ink">Bài viết khác</h2>
      <ul className="mt-4 space-y-4">
        {others.map((post) => (
          <li key={post.id}>
            <Link to={paths.post(post.slug)} className="group flex items-center gap-3.5">
              <PostCover imageUrl={post.imageUrl} className="max-w-28 shrink-0 rounded-lg" />
              <span className="min-w-0">
                <span className="line-clamp-2 text-sm leading-snug font-semibold text-ink transition-colors group-hover:text-primary-ink">
                  {post.title}
                </span>
                <time dateTime={post.createdAt} className="mt-1 block text-[13px] font-normal text-ink-3">
                  {formatDate(post.createdAt)}
                </time>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  )
}

export function PostPage() {
  const { slug = '' } = useParams()
  const { data: post, error, refetch } = usePost(slug)

  if (error instanceof ApiError && error.status === 404) return <NotFoundPage />
  if (error) return <ErrorState onRetry={() => void refetch()} />
  if (!post) return <PageLoader />

  return (
    <>
      <PageHeader title={post.title} parents={[{ label: 'Blog & kiến thức', to: paths.posts }]} current="Chi tiết" />
      <div className="mx-auto grid grid-cols-1 max-w-[1240px] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <article className={cn(plainCardClass, 'overflow-hidden')}>
          <PostCover imageUrl={post.imageUrl} className="sm:aspect-21/9" />
          <div className="p-5 sm:p-7">
            <time dateTime={post.createdAt} className="flex items-center gap-1.5 text-[13px] font-normal text-ink-3">
              <CalendarBlankIcon size={15} aria-hidden />
              {formatDate(post.createdAt)}
            </time>
            <p className="mt-3 mb-6 text-lg leading-relaxed text-ink">{post.excerpt}</p>
            <ContentSections sections={post.sections} headingClassName="text-lg" />
          </div>
        </article>
        <OtherPosts currentSlug={post.slug} />
      </div>
    </>
  )
}
