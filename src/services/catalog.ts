import { http } from '@/lib/http'
import type { CatalogPlatform, CategoryDetail, PriceListGroup } from '@/types'

export const catalogService = {
  platforms: () => http.get<CatalogPlatform[]>('/catalog'),
  priceList: () => http.get<PriceListGroup[]>('/services'),
  category: (platform: string, category: string) =>
    http.get<CategoryDetail>(`/services/${encodeURIComponent(platform)}/${encodeURIComponent(category)}`),
}
