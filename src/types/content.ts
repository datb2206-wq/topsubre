import type { OrderStatus } from './order.ts'

export interface Announcement {
  id: number
  title: string
  content: string
  author: string
  /** Hiện thành popup khi mở trang, mỗi người chỉ thấy một lần. */
  isPopup: boolean
  createdAt: string
}

/** Banner quảng cáo trên trang chủ. */
export interface Banner {
  id: number
  /** Mô tả ngắn, hiện khi ảnh không tải được và dùng cho trình đọc màn hình. */
  title: string
  /** Ảnh cho máy tính, tỉ lệ 1200 x 160. */
  imageUrl: string
  /** Ảnh cho điện thoại, tỉ lệ 800 x 300. */
  mobileImageUrl: string
  /** Đường dẫn trong web hoặc link ngoài. */
  linkUrl: string
}

export interface Faq {
  id: number
  question: string
  answer: string
}

export interface DashboardSummary {
  balance: number
  totalDeposit: number
  totalSpent: number
  /** `refunded` là số đơn đã được hoàn tiền, gồm cả đơn hủy và đơn lỗi. */
  orders: Record<OrderStatus | 'all' | 'refunded', number>
}

/** Một đoạn nội dung có tiêu đề, dùng cho bài viết và điều khoản. */
export interface ContentSection {
  title: string
  /** Mỗi đoạn là một dòng chữ thường, có thể chèn link, **chữ đậm** và `mã`. */
  paragraphs: string[]
}

export interface Terms {
  sections: ContentSection[]
  /** Ghi chú cuối trang. */
  note: string
}

export interface PostSummary {
  id: number
  slug: string
  title: string
  excerpt: string
  /** Ảnh bìa tỉ lệ 16:9, null thì hiện khung màu có icon. */
  imageUrl: string | null
  createdAt: string
}

export interface Post extends PostSummary {
  sections: ContentSection[]
}
