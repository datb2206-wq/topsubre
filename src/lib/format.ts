import { site } from '../config/site.ts'

export type Currency = 'VND' | 'USD'

const integer = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 3 })
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 5 })
const relative = new Intl.RelativeTimeFormat('vi', { numeric: 'always' })
const dateTime = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
const dateOnly = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
const timeOnly = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const weekday = new Intl.DateTimeFormat('vi-VN', { weekday: 'long' })

export function formatNumber(value: number): string {
  return integer.format(value)
}

/** Số tiền luôn tính bằng VNĐ, chọn USD thì quy đổi theo `usdRate`. */
export function formatMoney(value: number, currency: Currency = 'VND', usdRate = site.usdRate): string {
  return currency === 'USD' ? usd.format(value / usdRate) : `${integer.format(value)} VNĐ`
}

/** Số tiền kèm dấu + hoặc −, dùng cho biến động số dư. */
export function formatSignedMoney(value: number, currency: Currency = 'VND', usdRate = site.usdRate): string {
  const sign = value > 0 ? '+' : value < 0 ? '−' : ''
  return sign + formatMoney(Math.abs(value), currency, usdRate)
}

/**
 * Đổi giá VNĐ/1.000 thành giá cho 1 đơn vị, ví dụ 1900 thành "1,9 VNĐ /1".
 * USD giữ nguyên giá cho 1.000 đơn vị vì giá cho 1 đơn vị quá nhỏ.
 */
export function formatUnitPrice(rate: number, perMinute = false, currency: Currency = 'VND', usdRate = site.usdRate): string {
  const price = currency === 'USD' ? `${usd.format(rate / usdRate)} /1000` : `${decimal.format(rate / 1000)} VNĐ /1`
  return price + (perMinute ? '/phút' : '')
}

/** 31/12/2026 13:05 */
export function formatDateTime(iso: string): string {
  const parts = Object.fromEntries(dateTime.formatToParts(new Date(iso)).map((part) => [part.type, part.value]))
  return `${parts.day}/${parts.month}/${parts.year} ${parts.hour}:${parts.minute}`
}

export function formatDate(iso: string): string {
  return dateOnly.format(new Date(iso))
}

/** 13:05 */
export function formatTime(iso: string): string {
  return timeOnly.format(new Date(iso))
}

/** Thứ bảy, Chủ nhật */
export function formatWeekday(iso: string): string {
  const name = weekday.format(new Date(iso)).toLowerCase()
  return name.charAt(0).toUpperCase() + name.slice(1)
}

const COMPACT_UNITS = [
  [1_000_000_000, ' tỷ'],
  [1_000_000, ' tr'],
  [1000, 'k'],
] as const

/** 1.250.000 thành "1,25 tr", dùng ở chỗ hẹp như trục của biểu đồ. */
export function formatCompact(value: number): string {
  const [size, unit] = COMPACT_UNITS.find(([threshold]) => Math.abs(value) >= threshold) ?? [1, '']
  return decimal.format(Math.round((value / size) * 100) / 100) + unit
}

/** 31/12 */
export function formatDayMonth(iso: string): string {
  return formatDate(iso).slice(0, 5)
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

export function formatRelativeTime(iso: string, now = Date.now()): string {
  const elapsed = now - new Date(iso).getTime()
  if (elapsed < MINUTE) return 'Vừa xong'
  if (elapsed < HOUR) return relative.format(-Math.floor(elapsed / MINUTE), 'minute')
  if (elapsed < DAY) return relative.format(-Math.floor(elapsed / HOUR), 'hour')
  if (elapsed < 30 * DAY) return relative.format(-Math.floor(elapsed / DAY), 'day')
  if (elapsed < 365 * DAY) return relative.format(-Math.floor(elapsed / (30 * DAY)), 'month')
  return relative.format(-Math.floor(elapsed / (365 * DAY)), 'year')
}
