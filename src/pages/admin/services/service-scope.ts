import type { FilterOption } from '@/config/filters'
import type { AdminCatalog, AdminServer, BulkPriceInput, Platform, ServiceCategory } from '@/types'

/** Một danh mục kèm nền tảng và các server bên trong. */
export interface ServerGroup {
  platform: Platform
  category: ServiceCategory
  servers: AdminServer[]
}

/** Gom server theo danh mục, xếp đúng thứ tự khách nhìn thấy. */
export function groupServers({ platforms, categories, servers }: AdminCatalog): ServerGroup[] {
  return platforms.flatMap((platform) =>
    categories
      .filter((category) => category.platformId === platform.id)
      .map((category) => ({ platform, category, servers: servers.filter((server) => server.categoryId === category.id) })),
  )
}

/**
 * Ô chọn phạm vi dịch vụ: rỗng là tất cả, "p1" là cả nền tảng có ID 1, "12" là danh mục có ID 12.
 */
export function scopeOptions({ platforms, categories }: Pick<AdminCatalog, 'platforms' | 'categories'>): FilterOption[] {
  return platforms.flatMap((platform) => [
    { value: `p${platform.id}`, label: `${platform.name}, tất cả` },
    ...categories
      .filter((category) => category.platformId === platform.id)
      .map((category) => ({ value: String(category.id), label: `${platform.name} - ${category.name}` })),
  ])
}

export function parseScope(scope: string): Pick<BulkPriceInput, 'platformId' | 'categoryId'> {
  if (scope.startsWith('p')) return { platformId: Number(scope.slice(1)) }
  return scope === '' ? {} : { categoryId: Number(scope) }
}

export const isInScope = (scope: string, { platform, category }: ServerGroup): boolean =>
  scope === '' || scope === `p${platform.id}` || scope === String(category.id)
