import type { User } from '@/types'

/** Số dư và các tổng được tính từ lịch sử nạp tiền và đơn hàng trong db.ts. */
type UserSeed = Pick<User, 'id' | 'username' | 'fullName' | 'email' | 'phone' | 'role' | 'status'>

export const demoUser: UserSeed = {
  id: 1024,
  username: 'demo',
  fullName: 'Nguyễn Văn A',
  email: 'demo@example.com',
  phone: '0900000000',
  role: 'member',
  status: 'active',
}

export const demoPassword = 'demo1234'

export const adminUser: UserSeed = {
  id: 1,
  username: 'admin',
  fullName: 'Quản trị viên',
  email: 'admin@example.com',
  phone: '',
  role: 'admin',
  status: 'active',
}

export const adminPassword = 'admin1234'
