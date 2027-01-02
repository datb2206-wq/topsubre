import type { DepositMethodInput, SecuritySettings, ServerInput, TelegramSettingsInput } from '../types/admin.ts'
import type { DepositPromotion } from '../types/payment.ts'
import type { SiteSettings } from '../types/site.ts'
import { removeAccents } from './text.ts'

/** Các quy tắc của form trong khu quản trị. Trả về thông báo lỗi, hoặc null nếu hợp lệ. Backend cần kiểm tra lại. */

export const MAX_DISCOUNT = 50

export function validateRequired(text: string, name: string): string | null {
  return text.trim() === '' ? `Vui lòng nhập ${name}` : null
}

/** Phần tên nằm trên đường dẫn, ví dụ tang-like-bai-viet. */
export function validateSlug(slug: string): string | null {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ? null : 'Chỉ dùng chữ thường không dấu, số và dấu gạch ngang'
}

/** Đổi "Tăng Like Bài Viết" thành "tang-like-bai-viet". */
export function toSlug(text: string): string {
  return removeAccents(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function validateDiscount(percent: number): string | null {
  return Number.isInteger(percent) && percent >= 0 && percent <= MAX_DISCOUNT ? null : `Chiết khấu từ 0 đến ${MAX_DISCOUNT}%`
}

export function validateUrl(url: string): string | null {
  return /^https?:\/\//i.test(url) && URL.canParse(url) ? null : 'Địa chỉ phải bắt đầu bằng https://'
}

/** Trang trong web (bắt đầu bằng /) hoặc trang bên ngoài. */
export function validateLinkTarget(link: string): string | null {
  return /^\/(?!\/)/.test(link) ? null : validateUrl(link)
}

export function validateIp(ip: string): string | null {
  const isV4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(ip) && ip.split('.').every((part) => Number(part) <= 255)
  const isV6 = ip.includes(':') && URL.canParse(`http://[${ip}]`)
  return isV4 || isV6 ? null : 'Địa chỉ IP không đúng'
}

const requirePositive = (value: number) => (value > 0 ? null : 'Phải lớn hơn 0')

/** Giới hạn nhỏ nhất và lớn nhất của một khoảng. */
function validateRange(min: number, max: number) {
  return {
    min: requirePositive(min),
    max: max >= min ? null : 'Phải từ mức tối thiểu trở lên',
  }
}

export function validateServer({ name, code, categoryId, rate, min, max, supplierId, supplierServiceId }: ServerInput) {
  return {
    name: validateRequired(name, 'tên server'),
    code: /^[a-z0-9]+$/.test(code) ? null : 'Chỉ dùng chữ thường không dấu và số, ví dụ like1',
    categoryId: categoryId > 0 ? null : 'Vui lòng chọn danh mục',
    rate: rate > 0 ? null : 'Vui lòng nhập giá bán',
    ...validateRange(min, max),
    supplierServiceId: supplierId === null ? null : validateRequired(supplierServiceId, 'mã dịch vụ bên nguồn'),
  }
}

export function validateDepositMethod({ name, minAmount, maxAmount, account }: DepositMethodInput) {
  const range = validateRange(minAmount, maxAmount)
  return {
    name: validateRequired(name, 'tên cách nạp'),
    minAmount: range.min,
    maxAmount: range.max,
    accountName: validateRequired(account.accountName, 'tên chủ tài khoản'),
    bankBin: account.type === 'bank' ? validateRequired(account.bankBin, 'ngân hàng') : null,
    accountNumber: account.type !== 'bank' || /^[a-z0-9]{4,30}$/i.test(account.accountNumber) ? null : 'Số tài khoản chỉ gồm chữ không dấu và số',
    binanceId: account.type === 'binance' ? validateRequired(account.binanceId, 'Binance ID') : null,
  }
}

const MAX_BONUS = 100

export function validatePromotions(promotions: DepositPromotion[]): string | null {
  if (promotions.some(({ minAmount, percent }) => minAmount <= 0 || percent <= 0)) return 'Mốc nào cũng phải có đủ số tiền và phần trăm'
  if (promotions.some(({ percent }) => percent > MAX_BONUS)) return `Mỗi mốc tặng nhiều nhất ${MAX_BONUS}%`
  if (new Set(promotions.map(({ minAmount }) => minAmount)).size < promotions.length) return 'Có hai mốc trùng số tiền'
  return null
}

export function validateSecurity({ maxLoginAttempts, blockMinutes, sessionDays }: SecuritySettings) {
  return {
    maxLoginAttempts: requirePositive(maxLoginAttempts),
    blockMinutes: requirePositive(blockMinutes),
    sessionDays: requirePositive(sessionDays),
  }
}

export function validateSite({ name, tagline, groupUrl, supportUrl, usdRate, isMaintenance, maintenanceMessage }: SiteSettings) {
  return {
    name: validateRequired(name, 'tên web'),
    tagline: validateRequired(tagline, 'câu giới thiệu'),
    groupUrl: validateUrl(groupUrl),
    supportUrl: validateUrl(supportUrl),
    usdRate: requirePositive(usdRate),
    maintenanceMessage: isMaintenance ? validateRequired(maintenanceMessage, 'lời nhắn') : null,
  }
}

/** Không chọn tin nào để báo thì token và ID bỏ trống được. */
export function validateTelegram({ botToken, chatId, events }: TelegramSettingsInput, hasBotToken: boolean) {
  const isUsed = events.length > 0
  const isTokenOk = botToken === '' ? hasBotToken || !isUsed : /^\d+:[\w-]{30,}$/.test(botToken)
  const isChatIdOk = chatId === '' ? !isUsed : /^(-?\d+|@\w+)$/.test(chatId)
  return {
    botToken: isTokenOk ? null : 'Vui lòng dán đủ token, có dạng 123456789:ABC...',
    chatId: isChatIdOk ? null : 'ID là một dãy số, nhóm thì có dấu trừ ở đầu',
  }
}
