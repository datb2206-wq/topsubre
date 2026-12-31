import { type ReactNode, useId, useState } from 'react'
import { cn } from '@/lib/cn'
import { ExpandButton } from './RecordRow'

export interface Column<T> {
  header: string
  cell: (item: T) => ReactNode
  className?: string
}

/** Class cho cột chiếm phần chỗ còn lại của bảng và tự cắt bớt chữ, để bảng không tràn ngang. */
export const fluidColumn = 'w-full max-w-0'

interface RecordTableProps<T> {
  items: T[]
  columns: Column<T>[]
  getLabel: (item: T) => string
  renderDetail: (item: T) => ReactNode
}

function TableRow<T>({ item, columns, getLabel, renderDetail }: Omit<RecordTableProps<T>, 'items'> & { item: T }) {
  const [isOpen, setIsOpen] = useState(false)
  const detailId = useId()
  return (
    <>
      <tr className="border-t border-line transition-colors hover:bg-primary/3">
        {columns.map((column) => (
          <td key={column.header} className={cn('px-3 py-3 @6xl/rows:px-4', column.className)}>
            {column.cell(item)}
          </td>
        ))}
        <td className="pr-3">
          <ExpandButton
            label={getLabel(item)}
            isOpen={isOpen}
            detailId={detailId}
            onToggle={() => setIsOpen(!isOpen)}
            className="grid size-8 place-items-center rounded-lg transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary"
          />
        </td>
      </tr>
      {isOpen && (
        <tr id={detailId}>
          <td colSpan={columns.length + 1} className="border-t border-dashed border-line bg-surface-2 p-5">
            {renderDetail(item)}
          </td>
        </tr>
      )}
    </>
  )
}

/** Cách xem dạng bảng, gọn hơn dạng dòng. */
export function RecordTable<T extends { id: number }>({ items, ...rowProps }: RecordTableProps<T>) {
  return (
    <div className="relative overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="w-full border-collapse text-left text-sm tabular-nums">
        <thead>
          <tr className="text-[13px] text-ink-3">
            {rowProps.columns.map((column) => (
              <th key={column.header} scope="col" className={cn('px-3 py-3 font-semibold whitespace-nowrap @6xl/rows:px-4', column.className)}>
                {column.header}
              </th>
            ))}
            <th scope="col">
              <span className="sr-only">Chi tiết</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <TableRow key={item.id} item={item} {...rowProps} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
