import type { DepositStatus, OrderStatus, Reaction, ServerStatus, UserRole } from '@/types'

export type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'

export interface StatusLabel {
  label: string
  tone: Tone
}

export const orderStatusLabels: Record<OrderStatus, StatusLabel> = {
  running: { label: 'Đang chạy', tone: 'info' },
  completed: { label: 'Hoàn thành', tone: 'success' },
  cancelled: { label: 'Đã hủy', tone: 'neutral' },
  error: { label: 'Lỗi', tone: 'danger' },
}

export const depositStatusLabels: Record<DepositStatus, StatusLabel> = {
  success: { label: 'Thành công', tone: 'success' },
  pending: { label: 'Đang xử lý', tone: 'warning' },
  failed: { label: 'Thất bại', tone: 'danger' },
}

export const serverStatusLabels: Record<ServerStatus, StatusLabel> = {
  active: { label: 'Hoạt động', tone: 'success' },
  maintenance: { label: 'Bảo trì', tone: 'warning' },
  disabled: { label: 'Tắt', tone: 'danger' },
}

export const roleLabels: Record<UserRole, string> = {
  member: 'Thành viên',
  agency: 'Đại lý',
  admin: 'Quản trị viên',
}

export const reactionLabels: Record<Reaction, string> = {
  like: 'Thích',
  love: 'Yêu thích',
  care: 'Thương thương',
  haha: 'Haha',
  wow: 'Wow',
  sad: 'Buồn',
  angry: 'Phẫn nộ',
}

export function warrantyLabel(days: number): string {
  return days > 0 ? `${days} ngày` : 'Không bảo hành'
}
