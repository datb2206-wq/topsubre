import type { ServiceServer } from '../types/service.ts'
import { formatNumber } from './format.ts'

/** Các lựa chọn thời gian cho đơn mắt livestream, tính bằng phút. */
export const LIVESTREAM_MINUTES = [30, 60, 90, 120, 180, 240]

/** Mỗi dòng có nội dung là một bình luận. */
export function parseComments(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
}

/** Trả về thông báo lỗi, hoặc null nếu hợp lệ. Chấp nhận cả link lẫn ID. */
export function validateLink(link: string): string | null {
  const value = link.trim()
  if (value === '') return 'Vui lòng nhập link hoặc ID'
  if (/\s/.test(value)) return 'Link không được chứa khoảng trắng'
  if (/^https?:/i.test(value) && !URL.canParse(value)) return 'Link không đúng định dạng'
  return null
}

export function validateQuantity(quantity: number, server: Pick<ServiceServer, 'min' | 'max'>): string | null {
  if (!Number.isInteger(quantity) || quantity <= 0) return 'Số lượng phải là số nguyên lớn hơn 0'
  if (quantity < server.min) return `Tối thiểu ${formatNumber(server.min)}`
  if (quantity > server.max) return `Tối đa ${formatNumber(server.max)}`
  return null
}
