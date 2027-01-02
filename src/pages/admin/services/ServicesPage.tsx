import { PercentIcon, PlusIcon } from '@phosphor-icons/react'
import { AdminHeader } from '@/components/layout/AdminHeader'
import { ExcelButton, FilterBar, FilterSearch, FilterSelect, RefreshButton } from '@/components/list/FilterBar'
import { listPanelClass, rowsCardClass } from '@/components/list/list-styles'
import { RecordRow } from '@/components/list/RecordRow'
import { PlatformIcon } from '@/components/shared/PlatformIcon'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { SkeletonRows } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { toOptions } from '@/config/filters'
import { serverStatusLabels, warrantyLabel } from '@/config/labels'
import { useAdminCatalog, useSuppliers } from '@/hooks/use-admin'
import { useDialog } from '@/hooks/use-dialog'
import { useExcelExport } from '@/hooks/use-excel-export'
import { useListParams } from '@/hooks/use-list-params'
import { formatNumber } from '@/lib/format'
import { marginPercent } from '@/lib/pricing'
import type { SheetColumn } from '@/lib/xlsx'
import { filterGroups } from '@/pages/services/price-list'
import type { AdminServer, ServerInput } from '@/types'
import { BulkPriceModal } from './BulkPriceModal'
import { toServerInput } from './server-input'
import { serverRow } from './server-row'
import { ServerDetail } from './ServerDetail'
import { ServerModal } from './ServerModal'
import { groupServers, isInScope, scopeOptions, type ServerGroup } from './service-scope'

const MANUAL = 'bang-tay'

interface SheetRow extends ServerGroup {
  server: AdminServer
  supplierName: string
}

const sheet: SheetColumn<SheetRow>[] = [
  { header: 'ID', width: 9, isId: true, value: ({ server }) => server.id },
  { header: 'Mã', width: 14, value: ({ server }) => server.code },
  { header: 'Nền tảng', width: 14, value: ({ platform }) => platform.name },
  { header: 'Danh mục', width: 26, value: ({ category }) => category.name },
  { header: 'Tên server', width: 40, value: ({ server }) => server.name },
  { header: 'Giá vốn cho 1.000 (VNĐ)', width: 24, value: ({ server }) => server.cost },
  { header: 'Giá bán cho 1.000 (VNĐ)', width: 24, value: ({ server }) => server.rate },
  { header: 'Lãi (%)', width: 9, value: ({ server }) => marginPercent(server) },
  { header: 'Ít nhất', width: 11, value: ({ server }) => server.min },
  { header: 'Nhiều nhất', width: 13, value: ({ server }) => server.max },
  { header: 'Bảo hành', width: 16, value: ({ server }) => warrantyLabel(server.warrantyDays) },
  { header: 'Nguồn', width: 20, value: ({ supplierName }) => supplierName },
  { header: 'Mã bên nguồn', width: 14, value: ({ server }) => server.supplierServiceId },
  { header: 'Trạng thái', width: 13, value: ({ server }) => serverStatusLabels[server.status].label },
]

export function ServicesPage() {
  // Danh mục tải một lần là đủ, nên lọc ngay trên trình duyệt, không phân trang.
  const list = useListParams([])
  const query = useAdminCatalog()
  const { data: suppliers = [] } = useSuppliers()
  const { data: catalog, isError, refetch } = query
  const excel = useExcelExport({ fileName: 'bang-gia', sheetName: 'Server và giá', columns: sheet })
  const [openServer, serverDialog] = useDialog(
    (item: { server?: AdminServer; preset?: Partial<ServerInput> }, props) => catalog && <ServerModal catalog={catalog} {...item} {...props} />,
  )
  const [openPrices, pricesDialog] = useDialog((scope: string, props) => catalog && <BulkPriceModal catalog={catalog} scope={scope} {...props} />)

  const scope = list.get('dich-vu')
  const status = list.get('trang-thai')
  const source = list.get('nguon')
  const supplierName = (id: number | null) => (id === null ? 'Xử lý bằng tay' : (suppliers.find((item) => item.id === id)?.name ?? ''))
  const isMatch = (server: AdminServer) =>
    (status === '' || server.status === status) && (source === '' || (server.supplierId === null ? source === MANUAL : source === String(server.supplierId)))
  const scoped = catalog ? groupServers(catalog).filter((group) => isInScope(scope, group)) : []
  const groups = filterGroups(
    scoped.map((group) => ({ ...group, servers: group.servers.filter(isMatch) })),
    '',
    list.get('tim'),
  )
  const count = groups.reduce((total, group) => total + group.servers.length, 0)

  function renderContent() {
    if (isError) return <ErrorState onRetry={() => void refetch()} />
    if (!catalog) return <SkeletonRows rows={8} className="h-[72px] rounded-2xl" />
    if (groups.length === 0) {
      return (
        <EmptyState title="Không có server nào khớp bộ lọc">
          <Button variant="outline" size="sm" onClick={list.clear}>
            Xóa bộ lọc
          </Button>
        </EmptyState>
      )
    }
    return (
      <div className="space-y-5">
        {groups.map(({ platform, category, servers }) => {
          // Thứ tự lên xuống tính theo cả danh mục, không theo các dòng đang lọc.
          const siblings = catalog.servers.filter((server) => server.categoryId === category.id)
          return (
            <section key={category.id}>
              <header className="mb-2 flex items-center gap-2.5 px-1">
                <PlatformIcon slug={platform.slug} size={24} />
                <h2 className="min-w-0 text-[15px] font-bold text-ink">
                  {platform.name} - {category.name}
                </h2>
                {!(platform.isActive && category.isActive) && <Badge tone="neutral">Đang ẩn</Badge>}
                <Button variant="soft" size="sm" className="ml-auto" onClick={() => openServer({ preset: { categoryId: category.id } })}>
                  <PlusIcon size={15} weight="bold" aria-hidden />
                  <span className="max-sm:sr-only">Thêm server</span>
                </Button>
              </header>
              <ul className={rowsCardClass}>
                {servers.map((server) => (
                  <RecordRow
                    key={server.id}
                    content={serverRow(server, supplierName(server.supplierId))}
                    label={`server ${server.id}`}
                    renderDetail={() => (
                      <ServerDetail
                        server={server}
                        supplierName={supplierName(server.supplierId)}
                        isFirst={server === siblings[0]}
                        isLast={server === siblings.at(-1)}
                        onEdit={() => openServer({ server })}
                        onCopy={() => openServer({ preset: { ...toServerInput(server), name: `${server.name} (bản sao)`, code: '' } })}
                      />
                    )}
                  />
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    )
  }

  return (
    <>
      <AdminHeader title="Server và giá">
        <Button variant="outline" disabled={!catalog} onClick={() => openPrices(scope)}>
          <PercentIcon size={17} weight="bold" aria-hidden />
          Chỉnh giá hàng loạt
        </Button>
        <Button variant="strong" disabled={!catalog} onClick={() => openServer({})}>
          <PlusIcon size={17} weight="bold" aria-hidden />
          Thêm server
        </Button>
      </AdminHeader>
      <div className="space-y-5">
        <FilterBar
          actions={
            <>
              <RefreshButton query={query} />
              <ExcelButton
                isLoading={excel.isPending}
                disabled={count === 0}
                onClick={() =>
                  excel.mutate(() =>
                    Promise.resolve(
                      groups.flatMap((group) => group.servers.map((server) => ({ ...group, server, supplierName: supplierName(server.supplierId) }))),
                    ),
                  )
                }
              />
            </>
          }
        >
          <FilterSelect list={list} filter="dich-vu" label="Dịch vụ" options={catalog ? scopeOptions(catalog) : []} />
          <FilterSelect list={list} filter="trang-thai" label="Trạng thái" options={toOptions(serverStatusLabels)} />
          <FilterSelect
            list={list}
            filter="nguon"
            label="Nguồn"
            options={[...suppliers.map(({ id, name }) => ({ value: String(id), label: name })), { value: MANUAL, label: 'Xử lý bằng tay' }]}
          />
          <FilterSearch list={list} filter="tim" label="Tìm kiếm" placeholder="Tên, mã hoặc ID" />
        </FilterBar>
        <section aria-label="Danh sách server" className={listPanelClass}>
          <p className="mb-4 px-1 text-sm font-semibold text-ink-3 tabular-nums">
            {catalog ? `${formatNumber(count)} server, giá cho 1.000 đơn vị` : !isError && 'Đang tải'}
          </p>
          {renderContent()}
        </section>
      </div>
      {serverDialog}
      {pricesDialog}
    </>
  )
}
