import { useSearchParams } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { PlatformIcon } from '@/components/shared/PlatformIcon'
import { SearchInput } from '@/components/ui/SearchInput'
import { SkeletonRows } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { usePriceList } from '@/hooks/use-catalog'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import type { PriceListGroup } from '@/types'
import { ServiceGroup } from './ServiceGroup'

/** Bỏ dấu tiếng Việt để gõ "like viet" vẫn tìm ra "Like Việt". */
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()

function filterGroups(groups: PriceListGroup[], platform: string, search: string): PriceListGroup[] {
  const keyword = normalize(search.trim())
  return groups
    .filter((group) => platform === '' || group.platform.slug === platform)
    .map((group) => {
      const groupName = normalize(`${group.platform.name} ${group.category.name}`)
      if (groupName.includes(keyword)) return group
      return {
        ...group,
        servers: group.servers.filter(
          (server) => normalize(server.name).includes(keyword) || String(server.id).startsWith(keyword),
        ),
      }
    })
    .filter((group) => group.servers.length > 0)
}

export function ServicesPage() {
  const { data, isError, refetch } = usePriceList()
  const [params, setParams] = useSearchParams()
  const platform = params.get('nen-tang') ?? ''
  const search = params.get('tim') ?? ''

  function setFilter(key: string, value: string) {
    setParams(
      (current) => {
        if (value) current.set(key, value)
        else current.delete(key)
        return current
      },
      { replace: true, preventScrollReset: true },
    )
  }

  const platforms = [...new Map(data?.map((group) => [group.platform.id, group.platform])).values()]
  const groups = filterGroups(data ?? [], platform, search)
  const serverCount = groups.reduce((total, group) => total + group.servers.length, 0)

  return (
    <>
      <PageHeader title="Danh sách dịch vụ" />
      <section className="soft-card p-4 sm:p-5">
        <div className="mb-4 flex gap-3 max-sm:flex-col sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-ink-3">{data ? `${formatNumber(serverCount)} server` : !isError && 'Đang tải'}</p>
          <SearchInput
            value={search}
            onSearch={(value) => setFilter('tim', value)}
            placeholder="Tìm theo tên hoặc ID"
            className="sm:w-72"
          />
        </div>

        {isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : !data ? (
          <SkeletonRows rows={8} className="h-16" />
        ) : (
          <>
            <div role="group" aria-label="Lọc theo nền tảng" className="mb-5 flex flex-wrap gap-2">
              {[{ slug: '', name: 'Tất cả' }, ...platforms].map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  aria-pressed={item.slug === platform}
                  onClick={() => setFilter('nen-tang', item.slug)}
                  className={cn(
                    'inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-[13px] font-semibold transition-colors',
                    item.slug === platform
                      ? 'border-primary bg-primary/12 text-primary-ink'
                      : 'border-line bg-surface text-ink-2 hover:border-primary/50',
                  )}
                >
                  {item.slug !== '' && <PlatformIcon slug={item.slug} size={18} />}
                  {item.name}
                </button>
              ))}
            </div>
            {groups.length === 0 ? (
              <EmptyState title="Không tìm thấy dịch vụ nào" />
            ) : (
              <div className="space-y-5">
                {groups.map((group) => (
                  <ServiceGroup key={group.category.id} group={group} />
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </>
  )
}
