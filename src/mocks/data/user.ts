import type { User } from '@/types'

/** Số dư và các tổng được tính từ lịch sử nạp tiền và đơn hàng trong db.ts. */
export const demoUser: Omit<User, 'balance' | 'totalDeposit' | 'totalSpent' | 'hasTwoFactor' | 'createdAt' | 'lastLoginAt'> = {
  id: 1024,
  username: 'demo',
  fullName: 'Nguyễn Văn A',
  email: 'demo@example.com',
  phone: '0900000000',
  role: 'member',
  status: 'active',
}

export const demoPassword = 'demo1234'
