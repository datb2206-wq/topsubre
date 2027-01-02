import type { ListQuery } from './api.ts'

/** `bank` là chuyển khoản ngân hàng bằng VNĐ, `binance` là gửi USDT qua Binance Pay. */
export type DepositMethodType = 'bank' | 'binance'

/** Một cách nạp tiền mà khách chọn được. */
export interface DepositMethod {
  id: number
  type: DepositMethodType
  name: string
  /** Vài điểm nổi bật hiện trên thẻ, mỗi dòng một ý. */
  features: string[]
  /** Giới hạn mỗi hóa đơn, VNĐ. */
  minAmount: number
  maxAmount: number
}

/** Hóa đơn từ `minAmount` trở lên được tặng thêm `percent`. Đạt nhiều mốc thì chỉ tính mốc cao nhất. */
export interface DepositPromotion {
  minAmount: number
  percent: number
}

export interface DepositInfo {
  methods: DepositMethod[]
  promotions: DepositPromotion[]
  /** Lưu ý ở đầu trang nạp tiền, cũng hiện trong popup khi mở trang. */
  notes: string[]
}

export type DepositStatus = 'pending' | 'success' | 'expired'

/** Hóa đơn nạp tiền. */
export interface Deposit {
  id: number
  /** Mã hóa đơn, cũng là nội dung chuyển khoản. Mỗi hóa đơn một mã, chỉ gồm chữ không dấu và số. */
  code: string
  userId: number
  method: Pick<DepositMethod, 'id' | 'type' | 'name'>
  amount: number
  bonus: number
  status: DepositStatus
  createdAt: string
  /** Quá giờ này mà chưa nhận được tiền thì hóa đơn hết hạn. */
  expiresAt: string
  paidAt: string | null
}

export interface BankAccount {
  /** Mã BIN 6 số của ngân hàng, dùng để tạo mã VietQR. */
  bankBin: string
  bankName: string
  accountNumber: string
  accountName: string
}

export interface BinanceAccount {
  binanceId: string
  accountName: string
}

/** Nơi nhận tiền của một cách nạp. */
export type ReceivingAccount = ({ type: 'bank' } & BankAccount) | ({ type: 'binance' } & BinanceAccount)

/** Hóa đơn kèm nơi nhận tiền, dùng cho trang thanh toán. */
export interface DepositInvoice extends Deposit {
  payment: ({ type: 'bank' } & BankAccount) | ({ type: 'binance'; amountUsdt: number } & BinanceAccount)
}

export interface CreateDepositInput {
  methodId: number
  amount: number
}

export interface DepositQuery extends ListQuery {
  status?: DepositStatus
}

/** `adjust` là cộng hoặc trừ tiền bằng tay từ trang quản trị. */
export type TransactionType = 'deposit' | 'order' | 'refund' | 'adjust'

/** Một dòng biến động số dư. */
export interface Transaction {
  id: number
  userId: number
  type: TransactionType
  /** Dương là cộng tiền, âm là trừ tiền. */
  amount: number
  balanceAfter: number
  description: string
  /** Mã đơn hàng, mã hóa đơn nếu là nạp tiền, hoặc mã phiếu nếu cộng trừ bằng tay. */
  refCode: string
  createdAt: string
}
