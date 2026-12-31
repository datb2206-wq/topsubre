import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { Pagination } from '@/components/ui/Pagination'
import { SkeletonRows } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { cn } from '@/lib/cn'
import type { Paginated } from '@/types'

export interface Column<T> {
  header: string
  cell: (row: T) => ReactNode
  className?: string
}

/** Class cho cột chiếm phần chỗ còn lại của bảng và tự cắt bớt chữ, để bảng không bao giờ tràn ngang. */
export const fluidColumn = 'w-full max-w-0'

interface DataTableProps<T> {
  query: UseQueryResult<Paginated<T>>
  columns: Column<T>[]
  /** Giao diện một dòng khi khung chứa hẹp hơn 880px, nơi bảng không đủ chỗ. */
  renderCard: (row: T) => ReactNode
  /** Tên của thứ đang liệt kê, ví dụ "đơn". */
  unit: string
  emptyTitle: string
  onPageChange: (page: number) => void
}

/** Bảng có phân trang, tự lo các trạng thái đang tải, lỗi và trống. */
export function DataTable<T extends { id: number }>({
  query: { data, isError, isPlaceholderData, refetch },
  columns,
  renderCard,
  unit,
  emptyTitle,
  onPageChange,
}: DataTableProps<T>) {
  if (isError) return <ErrorState onRetry={() => void refetch()} />
  if (!data) return <SkeletonRows rows={6} />
  if (data.total === 0) return <EmptyState title={emptyTitle} />
  if (data.items.length === 0) {
    return (
      <EmptyState title="Trang này không có dữ liệu">
        <Button variant="outline" size="sm" onClick={() => onPageChange(1)}>
          Về trang đầu
        </Button>
      </EmptyState>
    )
  }
  return (
    <div className={cn('@container transition-opacity', isPlaceholderData && 'opacity-60')}>
      <ul className="grid grid-cols-1 gap-3 @xl:grid-cols-2 @min-[880px]:hidden">
        {data.items.map((row) => (
          <li key={row.id} className="rounded-xl border border-line bg-surface p-4">
            {renderCard(row)}
          </li>
        ))}
      </ul>
      <div className="overflow-x-auto rounded-lg border border-line/70 @max-[880px]:hidden">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="bg-ink-3/8 text-[13px] text-ink-3">
              {columns.map((column) => (
                <th
                  key={column.header}
                  scope="col"
                  className={cn('px-3 py-3 font-semibold whitespace-nowrap @5xl:px-4', column.className)}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.items.map((row) => (
              <tr key={row.id} className="border-t border-line/60 transition-colors hover:bg-primary/4">
                {columns.map((column) => (
                  <td key={column.header} className={cn('px-3 py-3 @5xl:px-4', column.className)}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4">
        <Pagination data={data} unit={unit} onChange={onPageChange} />
      </div>
    </div>
  )
}
