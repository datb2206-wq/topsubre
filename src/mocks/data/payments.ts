import type { BankAccount, DepositStatus } from '@/types'

/** Số tài khoản giả, không chuyển tiền thật vào đây. */
export const bankAccounts: BankAccount[] = [
  { id: 1, bankCode: 'MB', bankBin: '970422', bankName: 'MB Bank', accountNumber: '0000000001', accountName: 'NGUYEN VAN A' },
  { id: 2, bankCode: 'VCB', bankBin: '970436', bankName: 'Vietcombank', accountNumber: '0000000002', accountName: 'NGUYEN VAN A' },
  { id: 3, bankCode: 'ACB', bankBin: '970416', bankName: 'ACB', accountNumber: '0000000003', accountName: 'NGUYEN VAN A' },
]

export const minDeposit = 10_000

export const depositNotes: string[] = [
  'Chuyển đúng nội dung chuyển khoản để hệ thống tự động cộng tiền.',
  'Tiền thường vào tài khoản sau 1 đến 5 phút.',
  'Nếu ghi sai nội dung hoặc quá 30 phút chưa nhận được tiền, hãy liên hệ hỗ trợ kèm ảnh biên lai.',
  'Tiền đã nạp chỉ dùng để mua dịch vụ trên hệ thống, không rút lại được.',
]

export interface DepositSeed {
  bankCode: string
  amount: number
  bonus?: number
  status: DepositStatus
  hoursAgo: number
}

/** Sắp xếp từ mới đến cũ. */
export const depositSeeds: DepositSeed[] = [
  { bankCode: 'MB', amount: 200_000, status: 'pending', hoursAgo: 0.1 },
  { bankCode: 'MB', amount: 500_000, status: 'success', hoursAgo: 28 },
  { bankCode: 'VCB', amount: 200_000, status: 'success', hoursAgo: 90 },
  { bankCode: 'MB', amount: 100_000, status: 'success', hoursAgo: 210 },
  { bankCode: 'ACB', amount: 50_000, status: 'failed', hoursAgo: 212 },
  { bankCode: 'MB', amount: 200_000, status: 'success', hoursAgo: 420 },
  { bankCode: 'VCB', amount: 100_000, status: 'success', hoursAgo: 640 },
  { bankCode: 'MB', amount: 100_000, status: 'success', hoursAgo: 900 },
  { bankCode: 'MB', amount: 1_000_000, bonus: 50_000, status: 'success', hoursAgo: 1300 },
  { bankCode: 'ACB', amount: 50_000, status: 'success', hoursAgo: 1660 },
  { bankCode: 'MB', amount: 100_000, status: 'success', hoursAgo: 1820 },
  { bankCode: 'MB', amount: 50_000, status: 'success', hoursAgo: 1960 },
]
