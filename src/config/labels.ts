import {
  ArrowsClockwiseIcon,
  CheckIcon,
  HourglassMediumIcon,
  type Icon,
  ProhibitIcon,
  TimerIcon,
  WarningIcon,
  WrenchIcon,
  XIcon,
} from '@phosphor-icons/react'
import type { DepositStatus, OrderSource, OrderStatus, Reaction, ServerStatus, UserRole, UserStatus } from '@/types'

export type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'

export interface StatusLabel {
  label: string
  tone: Tone
  icon: Icon
  /** Việc đang diễn ra: chấm trạng thái nhấp nháy và icon tự xoay. */
  isLive?: boolean
}

export const orderStatusLabels: Record<OrderStatus, StatusLabel> = {
  running: { label: 'Đang chạy', tone: 'info', icon: ArrowsClockwiseIcon, isLive: true },
  completed: { label: 'Hoàn thành', tone: 'success', icon: CheckIcon },
  cancelled: { label: 'Đã hủy', tone: 'neutral', icon: ProhibitIcon },
  error: { label: 'Lỗi', tone: 'danger', icon: WarningIcon },
}

export const orderSourceLabels: Record<OrderSource, string> = {
  web: 'Web',
  api: 'API',
}

export const depositStatusLabels: Record<DepositStatus, StatusLabel> = {
  pending: { label: 'Chờ thanh toán', tone: 'warning', icon: HourglassMediumIcon, isLive: true },
  success: { label: 'Hoàn tất', tone: 'success', icon: CheckIcon },
  expired: { label: 'Hết hạn', tone: 'neutral', icon: TimerIcon },
}

export const serverStatusLabels: Record<ServerStatus, StatusLabel> = {
  active: { label: 'Hoạt động', tone: 'success', icon: CheckIcon },
  maintenance: { label: 'Bảo trì', tone: 'warning', icon: WrenchIcon },
  disabled: { label: 'Tắt', tone: 'danger', icon: XIcon },
}

export const userStatusLabels: Record<UserStatus, StatusLabel> = {
  active: { label: 'Đang hoạt động', tone: 'success', icon: CheckIcon },
  locked: { label: 'Đã khóa', tone: 'danger', icon: XIcon },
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
