import { orderStatusOptions } from '@/config/filters'

/** Giá trị trên URL của bộ lọc "Lỗi, chưa hoàn tiền". */
export const UNRESOLVED = 'chua-hoan-tien'

export const adminOrderStatusOptions = [...orderStatusOptions, { value: UNRESOLVED, label: 'Lỗi, chưa hoàn tiền' }]
