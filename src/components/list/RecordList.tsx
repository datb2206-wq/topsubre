import { type Icon, RowsIcon, TableIcon } from '@phosphor-icons/react'
import type { UseQueryResult } from '@tanstack/react-query'
import { type ReactNode, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Input'
import { Pagination } from '@/components/ui/Pagination'
import { SearchInput } from '@/components/ui/SearchInput'
import { SkeletonRows } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/States'
import type { ListFilter, ListParams } from '@/hooks/use-list-params'
import { cn } from '@/lib/cn'
import { groupByDay } from '@/lib/dates'
import { formatDate, formatNumber, formatWeekday } from '@/lib/format'
import { storage } from '@/lib/storage'
import type { Paginated } from '@/types'
import { listPanelClass, rowsCardClass } from './list-styles'
import { RecordRow } from './RecordRow'
import { type Column, RecordTable } from './RecordTable'
import type { RowContent } from './RowLayout'

type View = 'rows' | 'table'

const VIEW_KEY = 'list-view'
const views: Array<{ value: View; label: string; icon: Icon }> = [
  { value: 'rows', label: 'Xem dạng dòng', icon: RowsIcon },
  { value: 'table', label: 'Xem dạng bảng', icon: TableIcon },
]

/** Cách xem khách chọn, nhớ cho lần mở sau và dùng chung cho mọi danh sách. */
function useView(): [View, (view: View) => void] {
  const [view, setView] = useState<View>(() => (storage.get(VIEW_KEY) === 'table' ? 'table' : 'rows'))
  return [
    view,
    (next) => {
      setView(next)
      storage.set(VIEW_KEY, next)
    },
  ]
}

function ViewToggle({ value, onChange }: { value: View; onChange: (view: View) => void }) {
  return (
    <div role="group" aria-label="Cách xem" className="flex h-[42px] items-center gap-1 rounded-xl border border-line bg-surface px-1 @max-4xl/rows:hidden">
      {views.map(({ value: view, label, icon: ViewIcon }) => (
        <button
          key={view}
          type="button"
          aria-label={label}
          aria-pressed={view === value}
          onClick={() => onChange(view)}
          className={cn(
            'grid size-[33px] cursor-pointer place-items-center rounded-lg transition-colors',
            view === value ? 'bg-strong/14 text-primary-ink' : 'text-ink-3 hover:text-primary-ink',
          )}
        >
          <ViewIcon size={17} aria-hidden />
        </button>
      ))}
    </div>
  )
}

export interface RecordListProps<T> {
  list: ListParams
  query: UseQueryResult<Paginated<T>>
  /** Tên của thứ đang đếm, ví dụ "giao dịch". */
  unit: string
  emptyTitle: string
  search: { filter: ListFilter; placeholder: string }
  renderRow: (item: T) => RowContent
  renderDetail: (item: T) => ReactNode
  /** Tên của một dòng cho trình đọc màn hình, ví dụ "đơn #100046". */
  getLabel: (item: T) => string
  /** Có cột thì có thêm cách xem dạng bảng. */
  columns?: Column<T>[]
  /** Thay cho dòng đếm ở góc trái, dùng khi đang chọn nhiều dòng. */
  summary?: ReactNode
  /** Gom theo ngày. Tắt khi danh sách không xếp theo thời gian. */
  isGrouped?: boolean
}

/** Danh sách có phân trang, gom theo ngày, bấm vào dòng để xem chi tiết. Tự lo các trạng thái đang tải, lỗi và trống. */
export function RecordList<T extends { id: number; createdAt: string }>({
  list,
  query: { data, isError, isPlaceholderData, refetch },
  unit,
  emptyTitle,
  search,
  renderRow,
  renderDetail,
  getLabel,
  columns,
  summary,
  isGrouped = true,
}: RecordListProps<T>) {
  const [view, setView] = useView()
  const panelRef = useRef<HTMLElement>(null)
  const isTable = view === 'table' && columns !== undefined

  function changePage(page: number) {
    list.setPage(page)
    // Nút chuyển trang nằm dưới cùng, nên đưa khách về đầu danh sách mới.
    if ((panelRef.current?.getBoundingClientRect().top ?? 0) < 0) panelRef.current?.scrollIntoView()
  }

  function renderContent() {
    if (isError) return <ErrorState onRetry={() => void refetch()} />
    if (!data) return <SkeletonRows rows={6} className="h-[72px] rounded-2xl" />
    if (data.total === 0) {
      return list.isFiltered ? (
        <EmptyState title="Không có kết quả khớp bộ lọc">
          <Button variant="outline" size="sm" onClick={list.clear}>
            Xóa bộ lọc
          </Button>
        </EmptyState>
      ) : (
        <EmptyState title={emptyTitle} />
      )
    }
    if (data.items.length === 0) {
      return (
        <EmptyState title="Trang này không có dữ liệu">
          <Button variant="outline" size="sm" onClick={() => changePage(1)}>
            Về trang đầu
          </Button>
        </EmptyState>
      )
    }
    const renderRows = (items: T[]) => (
      <ul className={rowsCardClass}>
        {items.map((item) => (
          <RecordRow key={item.id} content={renderRow(item)} label={getLabel(item)} renderDetail={() => renderDetail(item)} />
        ))}
      </ul>
    )
    return (
      <div className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}>
        {isTable && (
          <div className="@max-4xl/rows:hidden">
            <RecordTable items={data.items} columns={columns} getLabel={getLabel} renderDetail={renderDetail} />
          </div>
        )}
        {/* Khung hẹp không đủ chỗ cho bảng nên luôn xem dạng dòng. */}
        <div className={cn('space-y-3.5', isTable && '@4xl/rows:hidden')}>
          {isGrouped
            ? groupByDay(data.items).map((group) => (
                <section key={group.date}>
                  <h2 className="mb-2 flex items-baseline gap-2 px-1 text-[13px] leading-[18px] font-semibold text-ink">
                    {formatWeekday(group.date)}
                    <time dateTime={group.date} className="flex-1 font-normal text-ink-3">
                      {formatDate(group.date)}
                    </time>
                    <span className="font-normal text-ink-3">
                      {group.items.length} {unit}
                    </span>
                  </h2>
                  {renderRows(group.items)}
                </section>
              ))
            : renderRows(data.items)}
        </div>
        <div className="mt-3.5 border-t border-line pt-4">
          <Pagination data={data} unit={unit} onChange={changePage} />
        </div>
      </div>
    )
  }

  return (
    <section ref={panelRef} aria-label="Danh sách" className={cn(listPanelClass, 'scroll-mt-20')}>
      <div className="mb-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-3">
        <div className="mr-auto min-h-[42px] content-center text-sm font-semibold text-ink-3 tabular-nums">
          {summary || (data ? `${formatNumber(data.total)} ${unit}` : !isError && 'Đang tải')}
        </div>
        {columns && <ViewToggle value={view} onChange={setView} />}
        <SearchInput
          value={list.get(search.filter)}
          onSearch={(value) => list.set(search.filter, value)}
          placeholder={search.placeholder}
          className="@max-2xl/rows:order-last @max-2xl/rows:w-full @2xl/rows:w-[300px]"
        />
        <label className="grid grid-cols-[auto_74px] items-center gap-2 text-sm text-ink-3">
          Hiển thị
          <Select
            controlSize="sm"
            value={list.query.pageSize}
            onChange={(event) => list.setPageSize(Number(event.target.value))}
            className="font-semibold"
          >
            {list.pageSizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </Select>
        </label>
      </div>
      {renderContent()}
    </section>
  )
}
