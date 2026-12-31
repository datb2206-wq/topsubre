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
  createdAt: string
  lastLoginAt: string
}

export interface LoginInput {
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

export interface ChangePasswordInput {
  currentPassword: string
  newPassword: string
}

export type UpdateProfileInput = Pick<User, 'fullName' | 'phone'>

/** Khóa để hệ thống khác đặt đơn thay cho tài khoản này. */
export interface ApiKey {
  apiKey: string
}
