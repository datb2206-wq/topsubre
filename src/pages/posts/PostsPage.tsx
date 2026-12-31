import { ArrowRightIcon, ArticleIcon, CalendarBlankIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { paths } from '@/config/paths'
import { usePosts } from '@/hooks/use-content'
import { formatDate } from '@/lib/format'
import type { PostSummary } from '@/types'
import { PostCover } from './PostCover'

function PostCard({ post }: { post: PostSummary }) {
  return (
    <Link
      to={paths.post(post.slug)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--card-shadow)] transition duration-300 hover:-translate-y-1 hover:shadow-[var(--card-shadow-hover)]"
    >
      <div className="overflow-hidden">
        <PostCover imageUrl={post.imageUrl} className="transition-transform duration-500 group-hover:scale-[1.04]" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <time dateTime={post.createdAt} className="flex items-center gap-1.5 text-[13px] font-normal text-ink-3">
          <CalendarBlankIcon size={15} aria-hidden />
          {formatDate(post.createdAt)}
        </time>
        <h3 className="mt-2 text-lg leading-snug font-semibold text-ink transition-colors group-hover:text-primary-ink">{post.title}</h3>
        <p className="mt-2 mb-4 text-sm leading-relaxed font-normal text-ink-3">{post.excerpt}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-primary-ink">
          Đọc bài viết
          <ArrowRightIcon size={15} weight="bold" aria-hidden className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}

export function PostsPage() {
  const { data: posts, isError, refetch } = usePosts()

  function renderPosts() {
    if (isError) return <ErrorState onRetry={() => void refetch()} />
    if (posts?.length === 0) return <EmptyState title="Chưa có bài viết nào" />
    return (
      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {posts
          ? posts.map((post) => (
              <li key={post.id}>
                <PostCard post={post} />
              </li>
            ))
          : Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="aspect-4/3 rounded-2xl" />)}
      </ul>
    )
  }

  return (
    <>
      <PageHeader title="Blog & kiến thức" />
      <section className="mb-6 rounded-[14px] border border-primary/25 px-4 pt-[30px] pb-[34px] text-center">
        <h2 className="flex items-center justify-center gap-1.5 text-[26px] leading-tight font-bold text-ink sm:text-4xl sm:leading-[46px]">
          <ArticleIcon aria-hidden className="size-[1em] shrink-0 text-primary" />
          Blog & kiến thức
        </h2>
        <p className="mx-auto mt-2.5 max-w-[640px] text-base font-normal text-ink-2 sm:text-lg sm:leading-7">
          Mẹo tăng tương tác, cách đặt đơn đúng và những thay đổi mới nhất trên các mạng xã hội
        </p>
      </section>
      {renderPosts()}
    </>
  )
}
