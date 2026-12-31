import { useSearchParams } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { listPanelClass } from '@/components/list/list-styles'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Input'
import { SearchInput } from '@/components/ui/SearchInput'
import { SkeletonRows } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { usePriceList } from '@/hooks/use-catalog'
import { formatNumber } from '@/lib/format'
import { filterGroups, numberGroups } from './price-list'
import { ServiceGroup } from './ServiceGroup'

export function ServicesPage() {
  const { data, isError, refetch } = usePriceList()
  const [params, setParams] = useSearchParams()
  const platform = params.get('nen-tang') ?? ''
  const search = params.get('tim') ?? ''

  function setFilters(filters: Record<string, string>) {
    setParams(
      (current) => {
        for (const [key, value] of Object.entries(filters)) {
          if (value) current.set(key, value)
          else current.delete(key)
        }
        return current
      },
      { replace: true, preventScrollReset: true },
    )
  }

  const platforms = [...new Map(data?.map((group) => [group.platform.id, group.platform])).values()]
  const groups = filterGroups(numberGroups(data ?? []), platform, search)
  const serverCount = groups.reduce((total, group) => total + group.servers.length, 0)

  function renderContent() {
    if (isError) return <ErrorState onRetry={() => void refetch()} />
    if (!data) return <SkeletonRows rows={8} className="mt-3 h-[72px] rounded-2xl" />
    if (groups.length === 0) {
      return (
        <EmptyState title="Không tìm thấy dịch vụ nào">
          <Button variant="outline" size="sm" onClick={() => setFilters({ 'nen-tang': '', tim: '' })}>
            Xóa bộ lọc
          </Button>
        </EmptyState>
      )
    }
    return (
      <div className="space-y-2.5">
        {groups.map((group) => (
          // Bắt đầu tìm thì mở lại mọi nhóm, để kết quả không nằm trong nhóm đang thu gọn.
          <ServiceGroup key={`${group.category.id}-${search !== ''}`} group={group} />
        ))}
      </div>
    )
  }

  return (
    <>
      <PageHeader title="Danh sách dịch vụ" />
      <section aria-label="Bảng giá" className={listPanelClass}>
        <div className="mb-0.5 flex flex-wrap items-center gap-2.5">
          <p className="mr-auto text-sm font-semibold text-ink-3 tabular-nums">
            {data ? `${formatNumber(serverCount)} dịch vụ` : !isError && 'Đang tải'}
          </p>
          <div className="w-44">
            <Select
              controlSize="sm"
              aria-label="Nền tảng"
              value={platform}
              onChange={(event) => setFilters({ 'nen-tang': event.target.value })}
              className="font-normal"
            >
              <option value="">Tất cả nền tảng</option>
              {platforms.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </Select>
          </div>
          <SearchInput
            value={search}
            onSearch={(value) => setFilters({ tim: value })}
            placeholder="Tìm theo tên, mã hoặc ID..."
            className="w-full @2xl/rows:w-[300px]"
          />
        </div>
        {renderContent()}
      </section>
    </>
  )
}
