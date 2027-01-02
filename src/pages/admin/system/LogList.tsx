import { DetailGrid } from '@/components/list/DetailGrid'
import { FilterBar, FilterSearch, FilterSelect, PeriodFilter, RefreshButton, SortFilter } from '@/components/list/FilterBar'
import { RecordList } from '@/components/list/RecordList'
import { type Column, fluidColumn } from '@/components/list/RecordTable'
import { MetaLine, type RowContent } from '@/components/list/RowLayout'
import { UserLink } from '@/components/shared/UserLink'
import { Badge } from '@/components/ui/Badge'
import { logKinds } from '@/config/admin'
import { pickKey, toOptions } from '@/config/filters'
import { useAdminList } from '@/hooks/use-admin'
import { useListParams } from '@/hooks/use-list-params'
import { formatDateTime, formatTime } from '@/lib/format'
import { adminService } from '@/services/admin'
import type { ActivityLog, ActivityLogQuery } from '@/types'

const PAGE_SIZES = [20, 50, 100]

function logRow(log: ActivityLog): RowContent {
  const { icon, tone, label } = logKinds[log.kind]
  return {
    icon,
    tone,
    title: <span className="break-words">{log.content}</span>,
    meta: (
      <MetaLine>
        <UserLink id={log.userId} username={log.username} />
        {log.ip}
        {log.device}
        <time dateTime={log.createdAt}>{formatTime(log.createdAt)}</time>
      </MetaLine>
    ),
    side: (
      <span className="@4xl/rows:ml-6">
        <Badge tone={tone}>{label}</Badge>
      </span>
    ),
  }
}

const columns: Column<ActivityLog>[] = [
  {
    header: 'Thời gian',
    cell: (log) => <span className="text-[13px] font-normal whitespace-nowrap">{formatDateTime(log.createdAt)}</span>,
  },
  { header: 'Tài khoản', cell: (log) => <UserLink id={log.userId} username={log.username} /> },
  {
    header: 'Nội dung',
    className: fluidColumn,
    cell: (log) => (
      <span className="block truncate" title={log.content}>
        {log.content}
      </span>
    ),
  },
  { header: 'Loại', cell: (log) => <Badge tone={logKinds[log.kind].tone}>{logKinds[log.kind].label}</Badge> },
  { header: 'IP', cell: (log) => <span className="whitespace-nowrap">{log.ip}</span> },
]

/** Nhật ký hoạt động của mọi tài khoản. Truyền `userId` để chỉ xem của một người. */
export function LogList({ userId }: { userId?: number }) {
  const list = useListParams(PAGE_SIZES)
  const logQuery: ActivityLogQuery = {
    ...list.query,
    kind: pickKey(logKinds, list.get('loai')),
    username: list.get('khach').trim() || undefined,
    userId,
  }
  const query = useAdminList('logs', adminService.logs, logQuery)
  return (
    <div className="space-y-5">
      <FilterBar actions={<RefreshButton query={query} />}>
        <PeriodFilter list={list} />
        <FilterSelect list={list} filter="loai" label="Loại" options={toOptions(logKinds)} />
        {userId === undefined && <FilterSearch list={list} filter="khach" label="Tài khoản" placeholder="Tên tài khoản" />}
        <SortFilter list={list} />
      </FilterBar>
      <RecordList
        list={list}
        query={query}
        unit="hoạt động"
        emptyTitle="Chưa có hoạt động nào"
        search={{ filter: 'tim', placeholder: 'Tìm nội dung, địa chỉ IP...' }}
        renderRow={logRow}
        renderDetail={(log) => (
          <DetailGrid
            items={[
              { label: 'Thời gian', value: formatDateTime(log.createdAt) },
              { label: 'Địa chỉ IP', value: log.ip },
              { label: 'Thiết bị', value: log.device },
              { label: 'Nội dung', isWide: true, value: log.content },
            ]}
          />
        )}
        getLabel={(log) => `hoạt động của ${log.username}`}
        columns={columns}
      />
    </div>
  )
}
