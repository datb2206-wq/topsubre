/** Thông tin chung của web. Khách nào cũng tải được, quản trị viên sửa trong mục Cài đặt. */
export interface SiteSettings {
  name: string
  tagline: string
  /** Nhóm nhận thông báo, dùng ở nút trên trang chủ. */
  groupUrl: string
  /** Kênh hỗ trợ khách hàng. */
  supportUrl: string
  /** Số VNĐ đổi 1 USD, chỉ dùng để hiển thị giá. Đơn hàng luôn tính bằng VNĐ. */
  usdRate: number
  isRegistrationOpen: boolean
  /** Đang bảo trì thì khách chỉ thấy lời nhắn, quản trị viên vẫn vào được. */
  isMaintenance: boolean
  maintenanceMessage: string
}
