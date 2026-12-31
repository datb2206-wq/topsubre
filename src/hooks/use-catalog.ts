import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query'
import { catalogService } from '@/services/catalog'

const CATALOG_STALE_TIME = 5 * 60_000

export function useCatalog() {
  return useQuery({ queryKey: queryKeys.catalog, queryFn: catalogService.platforms, staleTime: CATALOG_STALE_TIME })
}

export function usePriceList() {
  return useQuery({ queryKey: queryKeys.priceList, queryFn: catalogService.priceList })
}

export function useCategoryDetail(platform: string, category: string) {
  return useQuery({
    queryKey: queryKeys.category(platform, category),
    queryFn: () => catalogService.category(platform, category),
  })
}
