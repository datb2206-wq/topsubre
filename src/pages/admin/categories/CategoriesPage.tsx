import { ArrowDownIcon, ArrowUpIcon, NoteIcon, PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { ConfirmModal } from '@/components/form/ConfirmModal'
import { NotesField } from '@/components/form/NotesField'
import { AdminHeader } from '@/components/layout/AdminHeader'
import { PlatformIcon } from '@/components/shared/PlatformIcon'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { IconButton } from '@/components/ui/IconButton'
import { SkeletonRows } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/ui/States'
import { formTypeLabels } from '@/config/admin'
import { adminPaths } from '@/config/paths'
import { useAdminCatalog, useAdminMutation } from '@/hooks/use-admin'
import { useAdminForm } from '@/hooks/use-admin-form'
import { useDialog } from '@/hooks/use-dialog'
import { formatNumber } from '@/lib/format'
import { adminService } from '@/services/admin'
import type { AdminCatalog, MoveInput, Platform, ServiceCategory, ServiceNote } from '@/types'
import { CategoryModal } from './CategoryModal'
import { PlatformModal } from './PlatformModal'

interface ItemActionsProps {
  name: string
  isFirst: boolean
  isLast: boolean
  onEdit: () => void
  onDelete: () => void
  move: (direction: MoveInput['direction']) => Promise<unknown>
}

/** Hàng nút lên, xuống, sửa, xóa của một nền tảng hoặc danh mục. */
function ItemActions({ name, isFirst, isLast, onEdit, onDelete, move }: ItemActionsProps) {
  const mutation = useAdminMutation(move, 'Đã đổi thứ tự')
  return (
    <span className="ml-auto flex">
      <IconButton icon={ArrowUpIcon} label={`Chuyển ${name} lên trên`} disabled={isFirst || mutation.isPending} onClick={() => mutation.mutate('up')} />
      <IconButton icon={ArrowDownIcon} label={`Chuyển ${name} xuống dưới`} disabled={isLast || mutation.isPending} onClick={() => mutation.mutate('down')} />
      <IconButton icon={PencilSimpleIcon} label={`Sửa ${name}`} onClick={onEdit} />
      <IconButton icon={TrashIcon} label={`Xóa ${name}`} isDanger onClick={onDelete} />
    </span>
  )
}

/** Lưu ý hiện ở mọi trang tạo đơn. */
function CommonNotes({ notes }: { notes: ServiceNote[] }) {
  const form = useAdminForm<{ notes: ServiceNote[] }>({
    initial: { notes },
    send: (values) => adminService.updateServiceNotes(values.notes.filter((note) => note.text.trim() !== '')),
    message: 'Đã lưu lưu ý chung',
  })
  return (
    <Card title="Lưu ý chung, hiện ở mọi dịch vụ" icon={NoteIcon} bodyClassName="p-4 sm:p-6">
      <form onSubmit={form.handleSubmit} noValidate className="space-y-4 text-sm">
        <NotesField value={form.values.notes} onChange={(next) => form.change({ notes: next })} />
        <Button type="submit" variant="strong" isLoading={form.isPending}>
          Lưu lưu ý
        </Button>
      </form>
    </Card>
  )
}

function CatalogTree({ catalog: { platforms, categories, servers } }: { catalog: AdminCatalog }) {
  const [openPlatform, platformDialog] = useDialog((platform: Platform, props) => <PlatformModal platform={platform} {...props} />)
  const [openCategory, categoryDialog] = useDialog((item: { platformId: number; category?: ServiceCategory }, props) => (
    <CategoryModal platforms={platforms} {...item} {...props} />
  ))
  const [openDelete, deleteDialog] = useDialog((item: { name: string; send: () => Promise<unknown> }, props) => (
    <ConfirmModal {...props} title={`Xóa ${item.name}`} confirmLabel="Xóa" message={`Đã xóa ${item.name}`} send={item.send}>
      <p>Chỉ xóa được khi bên trong không còn gì. Nếu chỉ muốn khách không thấy nữa thì sửa và tắt mục Hiện trên web.</p>
    </ConfirmModal>
  ))
  const serverCount = (categoryId: number) => servers.filter((server) => server.categoryId === categoryId).length
  return (
    <>
      <ul className="space-y-4">
        {platforms.map((platform, platformIndex) => {
          const children = categories.filter((category) => category.platformId === platform.id)
          return (
            <li key={platform.id} className="overflow-hidden soft-card">
              <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line/60 px-4 py-3">
                <PlatformIcon slug={platform.slug} size={28} />
                <h2 className="text-[15px] font-bold text-ink">{platform.name}</h2>
                {!platform.isActive && <Badge tone="neutral">Đang ẩn</Badge>}
                <ItemActions
                  name={platform.name}
                  isFirst={platformIndex === 0}
                  isLast={platformIndex === platforms.length - 1}
                  onEdit={() => openPlatform(platform)}
                  onDelete={() => openDelete({ name: platform.name, send: () => adminService.deletePlatform(platform.id) })}
                  move={(direction) => adminService.movePlatform(platform.id, direction)}
                />
              </header>
              <ul className="divide-y divide-line/60">
                {children.map((category, index) => (
                  <li key={category.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 pr-4 pl-4 sm:pl-14">
                    <div className="min-w-0 flex-1 basis-40">
                      <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                        {category.name}
                        {!category.isActive && <Badge tone="neutral">Đang ẩn</Badge>}
                      </p>
                      <p className="mt-0.5 text-[13px] font-normal text-ink-3">
                        <Link to={`${adminPaths.services}?dich-vu=${category.id}`} className="text-primary-ink hover:underline">
                          {formatNumber(serverCount(category.id))} server
                        </Link>
                        , {formTypeLabels[category.formType].label.toLowerCase()}
                      </p>
                    </div>
                    <ItemActions
                      name={category.name}
                      isFirst={index === 0}
                      isLast={index === children.length - 1}
                      onEdit={() => openCategory({ platformId: platform.id, category })}
                      onDelete={() => openDelete({ name: category.name, send: () => adminService.deleteCategory(category.id) })}
                      move={(direction) => adminService.moveCategory(category.id, direction)}
                    />
                  </li>
                ))}
                <li className="px-4 py-2.5 sm:pl-14">
                  <Button variant="soft" size="sm" onClick={() => openCategory({ platformId: platform.id })}>
                    <PlusIcon size={15} weight="bold" aria-hidden />
                    Thêm danh mục
                  </Button>
                </li>
              </ul>
            </li>
          )
        })}
      </ul>
      {platformDialog}
      {categoryDialog}
      {deleteDialog}
    </>
  )
}

export function CategoriesPage() {
  const { data: catalog, isError, refetch } = useAdminCatalog()
  const [openCreate, createDialog] = useDialog((_: void, props) => <PlatformModal {...props} />)
  return (
    <>
      <AdminHeader title="Nền tảng, danh mục">
        <Button variant="strong" onClick={() => openCreate()}>
          <PlusIcon size={17} weight="bold" aria-hidden />
          Thêm nền tảng
        </Button>
      </AdminHeader>
      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : catalog ? (
        <div className="space-y-5">
          <CatalogTree catalog={catalog} />
          <CommonNotes notes={catalog.commonNotes} />
        </div>
      ) : (
        <SkeletonRows rows={5} className="h-40 rounded-2xl" />
      )}
      {createDialog}
    </>
  )
}
