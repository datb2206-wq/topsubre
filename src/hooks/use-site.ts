import { useQuery } from '@tanstack/react-query'
import { IS_MOCK } from '@/lib/http'
import { queryKeys } from '@/lib/query'
import { savedSite, saveSite } from '@/lib/site-cache'
import { contentService } from '@/services/content'
import type { SiteSettings } from '@/types'
import { setUsdRate } from './use-currency'

const SITE_STALE_TIME = 5 * 60_000

async function loadSite(): Promise<SiteSettings> {
  const settings = await contentService.site()
  setUsdRate(settings.usdRate)
  // Dữ liệu mẫu về ban đầu mỗi lần tải lại trang, nên không cần nhớ.
  if (!IS_MOCK) saveSite(settings)
  return settings
}

/** Tên web, link liên hệ và các cấu hình chung. Luôn có giá trị, kể cả khi chưa tải xong. */
export function useSite(): SiteSettings {
  const { data } = useQuery({
    queryKey: queryKeys.site,
    queryFn: loadSite,
    initialData: savedSite,
    initialDataUpdatedAt: 0,
    staleTime: SITE_STALE_TIME,
  })
  return data
}
