export type UserRole = 'member' | 'agency' | 'admin'
export type UserStatus = 'active' | 'locked'

/** Mọi số tiền trong hệ thống là số nguyên VNĐ. Mọi thời gian là chuỗi ISO 8601. */
export interface User {
  id: number
  username: string
  fullName: string
  email: string
  phone: string
  role: UserRole
  status: UserStatus
  balance: number
  totalDeposit: number
  totalSpent: number
  hasTwoFactor: boolean
  /** Phần trăm giảm giá riêng của tài khoản này. Giá trong các API dịch vụ đã trừ sẵn. */
  discountPercent: number
  createdAt: string
  lastLoginAt: string
}

/** Thao tác cần thêm mã của ứng dụng xác thực khi tài khoản đã bật bảo mật 2 lớp. */
interface TwoFactorProtected {
  /** Mã 6 số. Thiếu hoặc sai thì backend trả 422 kèm fieldErrors.code. */
  code?: string
}

export interface LoginInput extends TwoFactorProtected {
  /** Tên tài khoản hoặc email. */
  identifier: string
  password: string
  remember: boolean
}

export interface RegisterInput {
  username: string
  email: string
  password: string
  remember: boolean
}

export interface ForgotPasswordInput {
  email: string
}

export interface ChangePasswordInput extends TwoFactorProtected {
  currentPassword: string
  newPassword: string
}

export type UpdateProfileInput = Pick<User, 'fullName' | 'phone'>

/** Khóa để hệ thống khác đặt đơn thay cho tài khoản này. */
export interface ApiKey {
  apiKey: string
}

export type RenewApiKeyInput = TwoFactorProtected

export interface TelegramStatus {
  /** Tên tài khoản Telegram đang nhận thông báo, null là chưa liên kết. */
  username: string | null
}

export interface TelegramConnect {
  /** Link mở bot kèm mã dùng một lần. Khách bấm Start trong bot là liên kết xong. */
  url: string
}

export interface TwoFactorSetup {
  /** Khóa để nhập tay khi không quét được mã QR. */
  secret: string
  /** Nội dung mã QR, dạng otpauth://totp/... */
  otpauthUrl: string
}

export interface TwoFactorCodeInput {
  code: string
}
