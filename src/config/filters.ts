import type { Period } from '@/lib/dates'
import { depositStatusLabels, orderStatusLabels } from './labels'

export interface FilterOption {
  value: string
  label: string
}

export const periodLabels: Record<Period, string> = {
  'hom-nay': 'Hôm nay',
  'hom-qua': 'Hôm qua',
  '7-ngay': '7 ngày qua',
  '30-ngay': '30 ngày qua',
  'thang-nay': 'Tháng này',
  'thang-truoc': 'Tháng trước',
}

/** Nhận cả bảng tên thường lẫn bảng có thêm màu và icon như orderStatusLabels. */
export const toOptions = (labels: Record<string, string | { label: string }>): FilterOption[] =>
  Object.entries(labels).map(([value, item]) => ({ value, label: typeof item === 'string' ? item : item.label }))

/** Giá trị lấy từ URL: đúng là một khóa của `labels` thì dùng, không thì coi như chưa lọc. */
export function pickKey<K extends string>(labels: Record<K, unknown>, value: string): K | undefined {
  return Object.hasOwn(labels, value) ? (value as K) : undefined
}

/** Lựa chọn trong các ô lọc. `value` nằm trên URL. Lựa chọn mặc định có value rỗng do ô lọc tự thêm. */
export const periodOptions = toOptions(periodLabels)
export const orderStatusOptions = toOptions(orderStatusLabels)
export const depositStatusOptions = toOptions(depositStatusLabels)

export const pickPeriod = (value: string) => pickKey(periodLabels, value)
