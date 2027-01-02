import { ArrowsClockwiseIcon, DownloadSimpleIcon, PencilSimpleIcon, PlugsConnectedIcon, PlusIcon, TrashIcon, WarningIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { ConfirmModal } from '@/components/form/ConfirmModal'
import { AdminHeader } from '@/components/layout/AdminHeader'
import { DetailList } from '@/components/shared/DetailList'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { IconButton } from '@/components/ui/IconButton'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { adminPaths } from '@/config/paths'
import { useAdminCatalog, useAdminMutation, useSuppliers } from '@/hooks/use-admin'
import { useDialog } from '@/hooks/use-dialog'
import { cn } from '@/lib/cn'
import { formatMoney, formatNumber, formatRelativeTime } from '@/lib/format'
import { adminService } from '@/services/admin'
import type { Supplier } from '@/types'
import { ImportModal } from './ImportModal'
import { SupplierModal } from './SupplierModal'

function SupplierBadge({ supplier }: { supplier: Supplier }) {
  if (!supplier.isActive) return <Badge tone="neutral">Đang tắt</Badge>
  if (supplier.lastError) return <Badge tone="danger">Lỗi kết nối</Badge>
  return <Badge tone="success">Đang dùng</Badge>
}

function SupplierCard({ supplier }: { supplier: Supplier }) {
  const { data: catalog } = useAdminCatalog()
  const check = useAdminMutation(() => adminService.checkSupplier(supplier.id), `Đã kiểm tra ${supplier.name}`)
  const [openEdit, editDialog] = useDialog((_: void, props) => <SupplierModal supplier={supplier} {...props} />)
  const [openImport, importDialog] = useDialog((_: void, props) => catalog && <ImportModal supplier={supplier} catalog={catalog} {...props} />)
  const [openDelete, deleteDialog] = useDialog((_: void, props) => (
    <ConfirmModal
      {...props}
      title={`Xóa ${supplier.name}`}
      confirmLabel="Xóa"
      message={`Đã xóa ${supplier.name}`}
      send={() => adminService.deleteSupplier(supplier.id)}
    >
      <p>Chỉ xóa được khi không còn server nào lấy từ nguồn này.</p>
    </ConfirmModal>
  ))
  const isLow = supplier.balance < supplier.lowBalance

  return (
    <Card title={supplier.name} icon={PlugsConnectedIcon} extra={<SupplierBadge supplier={supplier} />} className="flex flex-col" bodyClassName="flex flex-1 flex-col p-4">
      <p className="text-[13px] font-normal text-ink-3">Số dư bên nguồn</p>
      <p className={cn('text-2xl font-bold tracking-tight', isLow ? 'text-red-600 dark:text-red-400' : 'text-ink')}>{formatMoney(supplier.balance)}</p>
      {isLow && (
        <p className="mt-1 flex items-center gap-1.5 text-[13px] text-red-600 dark:text-red-400">
          <WarningIcon size={15} weight="bold" aria-hidden />
          Dưới mức cảnh báo {formatMoney(supplier.lowBalance)}, nên nạp thêm
        </p>
      )}
      {supplier.lastError && (
        <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-[13px] text-red-700 dark:text-red-300">{supplier.lastError}</p>
      )}
      <div className="mt-4 mb-4 border-t border-line/70 pt-4">
        <DetailList
          items={[
            { label: 'Địa chỉ', value: <span className="break-all">{supplier.apiUrl}</span> },
            { label: 'API key', value: `••••${supplier.apiKeyHint}` },
            { label: 'Loại tiền', value: supplier.currency === 'VND' ? 'VNĐ' : 'USD' },
            { label: 'Lãi cộng thêm', value: `${supplier.markupPercent}%` },
            {
              label: 'Đang dùng',
              value: (
                <Link to={`${adminPaths.services}?nguon=${supplier.id}`} className="text-primary-ink hover:underline">
                  {formatNumber(supplier.serverCount)} server
                </Link>
              ),
            },
            { label: 'Kiểm tra lần cuối', value: formatRelativeTime(supplier.checkedAt) },
          ]}
        />
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-2">
        <Button variant="strong" size="sm" disabled={!catalog} onClick={() => openImport()}>
          <DownloadSimpleIcon size={16} aria-hidden />
          Lấy dịch vụ
        </Button>
        <Button variant="outline" size="sm" isLoading={check.isPending} onClick={() => check.mutate()}>
          {!check.isPending && <ArrowsClockwiseIcon size={16} aria-hidden />}
          Kiểm tra
        </Button>
        <span className="ml-auto flex">
          <IconButton icon={PencilSimpleIcon} label={`Sửa ${supplier.name}`} onClick={() => openEdit()} />
          <IconButton icon={TrashIcon} label={`Xóa ${supplier.name}`} isDanger onClick={() => openDelete()} />
        </span>
      </div>
      {editDialog}
      {importDialog}
      {deleteDialog}
    </Card>
  )
}

export function SuppliersPage() {
  const { data: suppliers, isError, refetch } = useSuppliers()
  const [openCreate, createDialog] = useDialog((_: void, props) => <SupplierModal {...props} />)
  return (
    <>
      <AdminHeader title="Nguồn API">
        <Button variant="strong" onClick={() => openCreate()}>
          <PlusIcon size={17} weight="bold" aria-hidden />
          Thêm nguồn
        </Button>
      </AdminHeader>
      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : suppliers?.length === 0 ? (
        <EmptyState icon={PlugsConnectedIcon} title="Chưa có nguồn nào">
          <p className="max-w-md text-sm font-normal text-ink-3">Thêm nguồn để đơn của khách tự chạy. Chưa có nguồn thì mọi đơn đều xử lý bằng tay.</p>
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {suppliers
            ? suppliers.map((supplier) => <SupplierCard key={supplier.id} supplier={supplier} />)
            : Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-[420px] rounded-2xl" />)}
        </div>
      )}
      {createDialog}
    </>
  )
}
