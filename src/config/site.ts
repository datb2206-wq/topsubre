import type { SiteSettings } from '../types/site.ts'

/**
 * Thương hiệu, kênh liên hệ và tỉ giá ban đầu (nhớ sửa cả thẻ title trong index.html).
 * Trong component thì lấy qua useSite(), vì quản trị viên sửa được các mục này ở trang Cài đặt.
 */
export const site: SiteSettings = {
  name: 'SubPanel',
  tagline: 'Dịch vụ tăng tương tác mạng xã hội',
  groupUrl: 'https://t.me/',
  supportUrl: 'https://zalo.me/',
  usdRate: 26_000,
  isRegistrationOpen: true,
  isMaintenance: false,
  maintenanceMessage: 'Hệ thống đang được nâng cấp, bạn quay lại sau ít phút nhé. Số dư và các đơn đang chạy không bị ảnh hưởng.',
}

/** Địa chỉ để khách nối API, ví dụ https://api.tenmien.com. Để trống là dùng luôn địa chỉ của web. */
export const publicApiUrl = ''
