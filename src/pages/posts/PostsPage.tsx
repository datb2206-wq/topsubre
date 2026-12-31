import { NewspaperIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { paths } from '@/config/paths'
import { usePosts } from '@/hooks/use-content'
import { formatDate } from '@/lib/format'

export function PostsPage() {
  const { data: posts, isError, refetch } = usePosts()
  return (
    <>
      <PageHeader title="Bài viết" />
      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : posts?.length === 0 ? (
        <EmptyState icon={NewspaperIcon} title="Chưa có bài viết" />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {posts
            ? posts.map((post) => (
                <li key={post.id}>
                  <Link
                    to={paths.post(post.slug)}
                    className="soft-card group flex h-full flex-col p-5 transition duration-300 hover:-translate-y-1 hover:shadow-[var(--card-shadow-hover)]"
                  >
                    <time dateTime={post.createdAt} className="text-xs text-ink-3">
                      {formatDate(post.createdAt)}
                    </time>
                    <h2 className="mt-2 text-base leading-snug font-semibold text-ink transition-colors group-hover:text-primary-ink">
                      {post.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-3">{post.excerpt}</p>
                  </Link>
                </li>
              ))
            : Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-40 rounded-2xl" />)}
        </ul>
      )}
    </>
  )
}
