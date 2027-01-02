import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { ConfirmModal } from '@/components/form/ConfirmModal'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { SkeletonRows } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { type DialogProps, useDialog } from '@/hooks/use-dialog'

interface ContentListProps<T> {
  query: { data: T[] | undefined; isError: boolean; refetch: () => unknown }
  /** Tên gọi của một mục, ví dụ "thông báo". */
  unit: string
  /** Các mục này hiện ở đâu trên web. */
  hint: string
  titleOf: (item: T) => string
  renderItem: (item: T) => ReactNode
  /** Form của một mục, undefined là thêm mới. */
  renderForm: (item: T | undefined, props: DialogProps) => ReactNode
  remove: (id: number) => Promise<unknown>
}

/** Danh sách một loại nội dung, kèm nút thêm, sửa và xóa. */
export function ContentList<T extends { id: number }>({
  query: { data: items, isError, refetch },
  unit,
  hint,
  titleOf,
  renderItem,
  renderForm,
  remove,
}: ContentListProps<T>) {
  const [openForm, formDialog] = useDialog(renderForm)
  const [openDelete, deleteDialog] = useDialog((item: T, props) => (
    <ConfirmModal {...props} title={`Xóa ${unit}`} confirmLabel="Xóa" message={`Đã xóa ${unit}`} send={() => remove(item.id)}>
      <p>
        Khách sẽ không thấy <b className="text-ink">{titleOf(item)}</b> nữa. Xóa rồi không lấy lại được.
      </p>
    </ConfirmModal>
  ))

  function renderItems() {
    if (isError) return <ErrorState onRetry={() => void refetch()} />
    if (!items) return <SkeletonRows rows={4} className="h-24 rounded-2xl" />
    if (items.length === 0) return <EmptyState title={`Chưa có ${unit} nào`} />
    return (
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.id} className="flex items-start gap-3 soft-card p-4">
            <div className="min-w-0 flex-1">{renderItem(item)}</div>
            <span className="-mt-1 -mr-1 flex">
              <IconButton icon={PencilSimpleIcon} label={`Sửa ${titleOf(item)}`} onClick={() => openForm(item)} />
              <IconButton icon={TrashIcon} label={`Xóa ${titleOf(item)}`} isDanger onClick={() => openDelete(item)} />
            </span>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-3">{hint}</p>
        <Button variant="strong" onClick={() => openForm(undefined)}>
          <PlusIcon size={17} weight="bold" aria-hidden />
          Thêm {unit}
        </Button>
      </div>
      {renderItems()}
      {formDialog}
      {deleteDialog}
    </section>
  )
}
