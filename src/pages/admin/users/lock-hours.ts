import type { SelectOption } from '@/components/form/fields'

/** Thời hạn khóa tài khoản hay chặn địa chỉ IP. null là tới khi gỡ bằng tay. */
export const lockHours: SelectOption<number | null>[] = [
  { value: null, label: 'Tới khi mở bằng tay' },
  { value: 1, label: '1 giờ' },
  { value: 24, label: '1 ngày' },
  { value: 24 * 7, label: '7 ngày' },
  { value: 24 * 30, label: '30 ngày' },
]
