import type { BankTransfer, BlockedIp, LoginFailure } from '@/types'

/** Tiền vào ngân hàng mà hệ thống không tự khớp được với hóa đơn nào. */
export const transferSeeds: Array<Pick<BankTransfer, 'methodName' | 'amount' | 'content' | 'status'> & { hoursAgo: number }> = [
  { methodName: 'MBBANK', amount: 200_000, content: 'HOANG MANH HUNG chuyen tien', status: 'unmatched', hoursAgo: 3.2 },
  { methodName: 'MBBANK', amount: 100_000, content: 'nap tien tk thuylinh95', status: 'unmatched', hoursAgo: 9.5 },
  { methodName: 'BIDV', amount: 500_000, content: 'NAP 7KQ2', status: 'unmatched', hoursAgo: 27 },
  { methodName: 'BIDV', amount: 1_500_000, content: 'tra tien hang thang 12', status: 'ignored', hoursAgo: 50 },
]

/** Các dải 192.0.2.x và 198.51.100.x dành riêng cho tài liệu, không thuộc về ai. */
export const blockedIpSeeds: Array<Pick<BlockedIp, 'ip' | 'reason'> & { hoursAgo: number }> = [
  { ip: '198.51.100.23', reason: 'Dò mật khẩu nhiều tài khoản', hoursAgo: 16 },
  { ip: '192.0.2.77', reason: 'Tạo tài khoản hàng loạt', hoursAgo: 130 },
]

export const loginFailureSeeds: Array<Omit<LoginFailure, 'lastAt'> & { hoursAgo: number }> = [
  { ip: '198.51.100.23', usernames: ['admin', 'administrator', 'root'], count: 14, hoursAgo: 16 },
  { ip: '203.0.113.86', usernames: ['khachmoi88'], count: 5, hoursAgo: 0.3 },
  { ip: '192.0.2.140', usernames: ['quangmedia'], count: 2, hoursAgo: 7 },
]

export const DEVICES = ['Chrome trên Windows', 'Safari trên iPhone', 'Chrome trên Android', 'Edge trên Windows', 'Safari trên Mac']
