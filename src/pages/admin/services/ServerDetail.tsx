import { ArrowDownIcon, ArrowUpIcon, CopyIcon, PencilSimpleIcon, PlayIcon, ProhibitIcon, TrashIcon, WrenchIcon } from '@phosphor-icons/react'
import { ConfirmModal } from '@/components/form/ConfirmModal'
import { DetailGrid } from '@/components/list/DetailGrid'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { warrantyLabel } from '@/config/labels'
import { useAdminMutation } from '@/hooks/use-admin'
import { useDialog } from '@/hooks/use-dialog'
import { adminService } from '@/services/admin'
import type { AdminServer, ServerStatus } from '@/types'
import { toServerInput } from './server-input'

interface ServerDetailProps {
  server: AdminServer
  supplierName: string
  isFirst: boolean
  isLast: boolean
  onEdit: () => void
  /** Mở form thêm mới, điền sẵn theo server này. */
  onCopy: () => void
}

/** Nút đổi nhanh sang trạng thái khác. */
const statusActions = [
  { status: 'active', label: 'Mở bán', icon: PlayIcon },
  { status: 'maintenance', label: 'Bảo trì', icon: WrenchIcon },
  { status: 'disabled', label: 'Tắt', icon: ProhibitIcon },
] as const

/** Phần mở ra khi bấm vào một server. */
export function ServerDetail({ server, supplierName, isFirst, isLast, onEdit, onCopy }: ServerDetailProps) {
  const changeStatus = useAdminMutation(
    (status: ServerStatus) => adminService.saveServer(server.id, { ...toServerInput(server), status }),
    `Đã đổi trạng thái của ${server.name}`,
  )
  const move = useAdminMutation((direction: 'up' | 'down') => adminService.moveServer(server.id, direction), 'Đã đổi thứ tự')
  const [openDelete, deleteDialog] = useDialog((_: void, props) => (
    <ConfirmModal
      {...props}
      title={`Xóa server ${server.id}`}
      confirmLabel="Xóa"
      message={`Đã xóa ${server.name}`}
      send={() => adminService.deleteServer(server.id)}
    >
      <p>
        Xóa <b className="font-semibold text-ink">{server.name}</b> khỏi web. Đơn đã đặt vẫn giữ nguyên thông tin. Nếu chỉ muốn ngừng bán một thời
        gian thì chọn Tắt.
      </p>
    </ConfirmModal>
  ))
  return (
    <>
      <DetailGrid
        items={[
          { label: 'Nguồn chạy đơn', value: supplierName },
          server.supplierId !== null && { label: 'Mã dịch vụ bên nguồn', value: server.supplierServiceId },
          { label: 'Tốc độ', value: server.speed || 'Chưa nhập' },
          { label: 'Bảo hành', value: warrantyLabel(server.warrantyDays) },
          { label: 'Hoàn tiền phần chưa chạy', value: server.isRefundable ? 'Có' : 'Không' },
          server.description !== '' && { label: 'Mô tả', isWide: true, value: <span className="whitespace-pre-line">{server.description}</span> },
        ]}
      />
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <Button variant="strong" size="sm" onClick={onEdit}>
          <PencilSimpleIcon size={16} aria-hidden />
          Sửa
        </Button>
        {statusActions
          .filter(({ status }) => status !== server.status)
          .map(({ status, label, icon: ActionIcon }) => (
            <Button key={status} variant="outline" size="sm" disabled={changeStatus.isPending} onClick={() => changeStatus.mutate(status)}>
              <ActionIcon size={16} aria-hidden />
              {label}
            </Button>
          ))}
        <span className="flex">
          <IconButton icon={ArrowUpIcon} label="Chuyển lên trên" disabled={isFirst || move.isPending} onClick={() => move.mutate('up')} />
          <IconButton icon={ArrowDownIcon} label="Chuyển xuống dưới" disabled={isLast || move.isPending} onClick={() => move.mutate('down')} />
          <IconButton icon={CopyIcon} label="Tạo server mới giống server này" onClick={onCopy} />
          <IconButton icon={TrashIcon} label="Xóa server" isDanger onClick={() => openDelete()} />
        </span>
      </div>
      {deleteDialog}
    </>
  )
}
