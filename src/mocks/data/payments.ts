import type { BankAccount, BinanceAccount, DepositMethod, DepositStatus } from '@/types'

type ReceivingAccount = ({ type: 'bank' } & BankAccount) | ({ type: 'binance' } & BinanceAccount)

/** Các cách nạp kèm nơi nhận tiền. Số tài khoản đều là giả, không chuyển tiền thật vào đây. */
export const depositMethods: Array<DepositMethod & { account: ReceivingAccount }> = [
  {
    id: 1,
    type: 'bank',
    name: 'MBBANK',
    features: ['Nạp tự động', 'Hỗ trợ 24/7'],
    minAmount: 10_000,
    maxAmount: 100_000_000,
    account: { type: 'bank', bankBin: '970422', bankName: 'MB Bank', accountNumber: '0000000001', accountName: 'NGUYEN VAN A' },
  },
  {
    id: 2,
    type: 'bank',
    name: 'BIDV',
    features: ['Nạp tự động', 'Hỗ trợ 24/7'],
    minAmount: 10_000,
    maxAmount: 100_000_000,
    account: { type: 'bank', bankBin: '970418', bankName: 'BIDV', accountNumber: '0000000002', accountName: 'NGUYEN VAN A' },
  },
  {
    id: 3,
    type: 'binance',
    name: 'Binance',
    features: ['Nạp tự động', 'Hỗ trợ 24/7'],
    minAmount: 100_000,
    maxAmount: 100_000_000,
    account: { type: 'binance', binanceId: '000000001', accountName: 'SubPanel Demo' },
  },
]

export const depositNotes: string[] = [
  'Chuyển từ ngân hàng nào cũng được, không cần cùng ngân hàng với bên nhận',
  'Nhập đúng nội dung chuyển khoản và số tiền trong hóa đơn để tiền được cộng tự động',
  'Hóa đơn từ 1.000.000 VNĐ được tặng thêm 5%. Cần nạp nhiều hơn, nhắn Zalo hỗ trợ để có khuyến mãi riêng',
]

/** Khuyến mãi khi nạp, tính bằng VNĐ. */
export const depositBonus = (amount: number) => (amount >= 1_000_000 ? Math.floor(amount * 0.05) : 0)

/** Hóa đơn hết hạn sau từng này phút. */
export const INVOICE_MINUTES = 30

/** Bản dùng thử không có tiền thật vào, nên hóa đơn mới tự hoàn tất sau từng này giây. */
export const AUTO_PAY_SECONDS = 15

export interface DepositSeed {
  methodId: number
  amount: number
  status: DepositStatus
  hoursAgo: number
}

/** Sắp xếp từ mới đến cũ. */
export const depositSeeds: DepositSeed[] = [
  { methodId: 1, amount: 200_000, status: 'pending', hoursAgo: 0.1 },
  { methodId: 1, amount: 500_000, status: 'success', hoursAgo: 28 },
  { methodId: 2, amount: 200_000, status: 'success', hoursAgo: 90 },
  { methodId: 3, amount: 100_000, status: 'success', hoursAgo: 210 },
  { methodId: 2, amount: 50_000, status: 'expired', hoursAgo: 212 },
  { methodId: 1, amount: 200_000, status: 'success', hoursAgo: 420 },
  { methodId: 2, amount: 100_000, status: 'success', hoursAgo: 640 },
  { methodId: 1, amount: 100_000, status: 'success', hoursAgo: 900 },
  { methodId: 1, amount: 1_000_000, status: 'success', hoursAgo: 1300 },
  { methodId: 2, amount: 50_000, status: 'success', hoursAgo: 1660 },
  { methodId: 1, amount: 100_000, status: 'success', hoursAgo: 1820 },
  { methodId: 1, amount: 50_000, status: 'success', hoursAgo: 1960 },
]
