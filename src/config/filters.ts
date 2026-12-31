import type { Period } from '@/lib/dates'
import { depositStatusLabels, orderStatusLabels, type StatusLabel } from './labels'

export interface FilterOption {
  value: string
  label: string
}

const periodLabels: Record<Period, string> = {
  'hom-nay': 'Hôm nay',
  'hom-qua': 'Hôm qua',
  '7-ngay': '7 ngày qua',
  '30-ngay': '30 ngày qua',
  'thang-nay': 'Tháng này',
  'thang-truoc': 'Tháng trước',
}

const toOptions = (labels: Record<string, string>): FilterOption[] =>
  Object.entries(labels).map(([value, label]) => ({ value, label }))

const toStatusOptions = (labels: Record<string, StatusLabel>): FilterOption[] =>
  Object.entries(labels).map(([value, { label }]) => ({ value, label }))

/** Lựa chọn trong các ô lọc. `value` nằm trên URL. Lựa chọn mặc định có value rỗng do ô lọc tự thêm. */
export const periodOptions = toOptions(periodLabels)
export const orderStatusOptions = toStatusOptions(orderStatusLabels)
export const depositStatusOptions = toStatusOptions(depositStatusLabels)

export function isPeriod(value: string): value is Period {
  return Object.hasOwn(periodLabels, value)
}
