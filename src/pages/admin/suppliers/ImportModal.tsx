import { DownloadSimpleIcon, PlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router'
import { CodeBadge } from '@/components/list/CodeBadge'
import { MetaLine } from '@/components/list/RowLayout'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Dialog'
import { SearchInput } from '@/components/ui/SearchInput'
import { SkeletonRows } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { adminPaths } from '@/config/paths'
import { useSupplierServices } from '@/hooks/use-admin'
import { type DialogProps, useDialog } from '@/hooks/use-dialog'
import { formatMoney, formatNumber } from '@/lib/format'
import { adjustedRate } from '@/lib/pricing'
import { removeAccents } from '@/lib/text'
import type { AdminCatalog, Supplier, SupplierService } from '@/types'
import { ServerModal } from '../services/ServerModal'

/** Số dịch vụ hiện mỗi lần, vì một nguồn có thể có vài nghìn dịch vụ. */
const MAX_ROWS = 50

/** Các ô điền sẵn trong form thêm server. */
const toPreset = (service: SupplierService, supplier: Supplier) => ({
  name: service.name,
  cost: service.cost,
  rate: adjustedRate({ rate: 0, cost: service.cost }, { mode: 'margin', value: supplier.markupPercent }),
  min: service.min,
  max: service.max,
  supplierId: supplier.id,
  supplierServiceId: service.id,
})

interface ImportModalProps extends DialogProps {
  supplier: Supplier
  catalog: AdminCatalog
}

/** Danh sách dịch vụ bên nguồn, bấm Thêm để tạo server mới từ một dịch vụ. */
export function ImportModal({ supplier, catalog, ...dialog }: ImportModalProps) {
  const { data, error, refetch } = useSupplierServices(supplier.id)
  const [search, setSearch] = useState('')
  const [openServer, serverDialog] = useDialog((service: SupplierService, props) => (
    <ServerModal catalog={catalog} preset={toPreset(service, supplier)} {...props} />
  ))
  const keyword = removeAccents(search.trim())
  const matched = data?.filter((service) => removeAccents(`${service.id} ${service.name} ${service.category}`).includes(keyword)) ?? []

  return (
    <>
      <Modal {...dialog} title={`Dịch vụ của ${supplier.name}`} icon={DownloadSimpleIcon} size="lg">
        {error ? (
          <ErrorState message={error.message} onRetry={() => void refetch()} />
        ) : !data ? (
          <SkeletonRows rows={6} className="h-16 rounded-xl" />
        ) : (
          <div className="space-y-4">
            <SearchInput value={search} onSearch={setSearch} placeholder="Tìm tên, nhóm hoặc mã dịch vụ..." />
            {matched.length === 0 && <EmptyState title="Không tìm thấy dịch vụ nào" />}
            <ul className="divide-y divide-line">
              {matched.slice(0, MAX_ROWS).map((service) => (
                <li key={service.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                  <div className="min-w-0 flex-1 basis-60">
                    <p className="text-sm font-semibold text-ink">{service.name}</p>
                    <div className="mt-1">
                      <MetaLine>
                        <CodeBadge>{service.id}</CodeBadge>
                        {service.category}
                        {`${formatNumber(service.min)} - ${formatNumber(service.max)}`}
                        {service.hasRefill && 'Có bảo hành'}
                      </MetaLine>
                    </div>
                  </div>
                  <span className="text-[13px] font-normal text-ink-3 sm:text-right">
                    Giá vốn cho 1.000 <b className="text-sm font-bold whitespace-nowrap text-ink sm:block">{formatMoney(service.cost)}</b>
                  </span>
                  {service.serverId === null ? (
                    <Button variant="soft" size="sm" className="ml-auto" onClick={() => openServer(service)}>
                      <PlusIcon size={15} weight="bold" aria-hidden />
                      Thêm
                    </Button>
                  ) : (
                    <Link to={`${adminPaths.services}?tim=${service.serverId}`} aria-label={`Đã có, xem server ${service.serverId}`} className="ml-auto">
                      <Badge tone="success">Đã có, ID {service.serverId}</Badge>
                    </Link>
                  )}
                </li>
              ))}
            </ul>
            {matched.length > MAX_ROWS && (
              <p className="text-center text-[13px] text-ink-3">
                Đang hiện {MAX_ROWS} trong {formatNumber(matched.length)} dịch vụ, gõ vào ô tìm để thu hẹp.
              </p>
            )}
          </div>
        )}
      </Modal>
      {serverDialog}
    </>
  )
}
