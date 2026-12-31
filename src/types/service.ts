/** Nền tảng mạng xã hội. `slug` nằm trên URL và quyết định icon hiển thị. */
export interface Platform {
  id: number
  slug: string
  name: string
  sortOrder: number
  isActive: boolean
}

/**
 * Loại form đặt đơn của một danh mục:
 * - default: link + số lượng
 * - reaction: thêm chọn cảm xúc
 * - comment: nhập nội dung bình luận, số lượng = số dòng
 * - livestream: thêm số phút, giá tính theo mắt x phút
 */
export type OrderFormType = 'default' | 'reaction' | 'comment' | 'livestream'

export interface ServiceNote {
  tone: 'warning' | 'guide'
  text: string
}

/** Danh mục dịch vụ, là một mục con trong sidebar. */
export interface ServiceCategory {
  id: number
  platformId: number
  slug: string
  name: string
  formType: OrderFormType
  linkPlaceholder: string
  notes: ServiceNote[]
  sortOrder: number
  isActive: boolean
}

export type ServerStatus = 'active' | 'maintenance' | 'disabled'

/** Gói dịch vụ mà khách chọn khi đặt đơn. */
export interface ServiceServer {
  id: number
  categoryId: number
  /** Mã ngắn không trùng nhau, ví dụ like1. */
  code: string
  name: string
  /** Giá bán, VNĐ cho 1.000 đơn vị. Số nguyên để không bị sai số khi nhân. */
  rate: number
  min: number
  max: number
  status: ServerStatus
  description: string
  tags: string[]
  speed: string
  /** Số ngày bảo hành, 0 là không bảo hành. */
  warrantyDays: number
  /** Đơn lỗi hoặc bị hủy được hoàn tiền phần chưa chạy. */
  isRefundable: boolean
  sortOrder: number
}

export type CategorySummary = Pick<ServiceCategory, 'id' | 'slug' | 'name'>
export type PlatformSummary = Pick<Platform, 'id' | 'slug' | 'name'>

/** Cây menu cho sidebar và trang chủ. */
export interface CatalogPlatform extends PlatformSummary {
  categories: CategorySummary[]
}

/** Dữ liệu cho trang tạo đơn. */
export interface CategoryDetail {
  platform: PlatformSummary
  category: ServiceCategory
  servers: ServiceServer[]
}

/** Một nhóm trong trang danh sách dịch vụ. */
export interface PriceListGroup {
  platform: PlatformSummary
  category: CategorySummary & Pick<ServiceCategory, 'formType'>
  servers: ServiceServer[]
}
