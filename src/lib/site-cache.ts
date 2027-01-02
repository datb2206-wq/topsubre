import { site } from '@/config/site'
import type { SiteSettings } from '@/types'
import { storage } from './storage'

const STORAGE_KEY = 'site-settings'

function read(): SiteSettings {
  try {
    return { ...site, ...JSON.parse(storage.get(STORAGE_KEY) ?? '{}') }
  } catch {
    return site
  }
}

/** Cấu hình của lần mở trước, để tên web và giá USD hiện đúng ngay, không phải chờ tải. */
export const savedSite = read()

export function saveSite(settings: SiteSettings) {
  storage.set(STORAGE_KEY, JSON.stringify(settings))
}
