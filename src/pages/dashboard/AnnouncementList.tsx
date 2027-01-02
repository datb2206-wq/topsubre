import { BellRingingIcon, SealCheckIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { RichText } from '@/components/shared/RichText'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { SkeletonRows } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { useAnnouncements } from '@/hooks/use-content'
import { cn } from '@/lib/cn'
import { formatDateTime } from '@/lib/format'
import type { Announcement } from '@/types'

/** Dài hơn mức này thì thu gọn còn hai dòng và có nút Xem thêm. */
const COLLAPSE_LENGTH = 120

function AnnouncementItem({ announcement: { title, content, author, createdAt } }: { announcement: Announcement }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const isLong = content.length > COLLAPSE_LENGTH
  return (
    <li className="flex gap-3 rounded-xl p-3 transition-colors hover:bg-primary/5">
      <img src="/favicon.svg" alt="" className="size-10 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-sm font-semibold text-ink">{author}</span>
          <SealCheckIcon size={15} weight="fill" aria-hidden className="text-teal-500" />
          <time dateTime={createdAt} className="rounded-full bg-ink-3/10 px-2 py-0.5 text-xs text-ink-3">
            {formatDateTime(createdAt)}
          </time>
        </div>
        <p className="text-[13px] font-semibold text-ink-2">{title}</p>
        <p className={cn('mt-0.5 text-xs leading-relaxed text-ink-2', isLong && !isExpanded ? 'line-clamp-2' : 'whitespace-pre-line')}>
          <RichText text={content} />
        </p>
        {isLong && (
          <button
            type="button"
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded(!isExpanded)}
            className="mt-1 cursor-pointer text-[11px] font-semibold text-ink-3 underline underline-offset-2 hover:text-primary-ink"
          >
            {isExpanded ? 'Thu gọn' : 'Xem thêm'}
          </button>
        )}
      </div>
    </li>
  )
}

export function AnnouncementList() {
  const { data, isError, refetch } = useAnnouncements()
  return (
    <Card
      title="Thông báo mới"
      icon={BellRingingIcon}
      iconClassName="origin-top animate-wiggle"
      extra={data && <Badge>{data.length} tin</Badge>}
      bodyClassName="p-3"
    >
      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : !data ? (
        <SkeletonRows rows={2} className="h-24" />
      ) : data.length === 0 ? (
        <EmptyState title="Chưa có thông báo" />
      ) : (
        <ul className="max-h-68 space-y-1 overflow-y-auto">
          {data.map((announcement) => (
            <AnnouncementItem key={announcement.id} announcement={announcement} />
          ))}
        </ul>
      )}
    </Card>
  )
}
