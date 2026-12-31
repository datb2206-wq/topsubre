export interface BankAccount {
  id: number
  bankCode: string
  /** Mã BIN 6 số của ngân hàng, dùng để tạo mã VietQR. */
  bankBin: string
  bankName: string
  accountNumber: string
  accountName: string
}

export interface DepositInfo {
  accounts: BankAccount[]
  /** Nội dung chuyển khoản riêng của từng người dùng, để hệ thống tự cộng tiền. */
  transferContent: string
  minAmount: number
  notes: string[]
}

export type DepositStatus = 'success' | 'pending' | 'failed'

export interface Deposit {
  id: number
  code: string
  userId: number
  bankCode: string
  amount: number
  bonus: number
  status: DepositStatus
  content: string
  createdAt: string
}

export type TransactionType = 'deposit' | 'order' | 'refund'

/** Một dòng biến động số dư. */
export interface Transaction {
  id: number
  userId: number
  type: TransactionType
  /** Dương là cộng tiền, âm là trừ tiền. */
  amount: number
  balanceAfter: number
  description: string
  refCode: string
  createdAt: string
}
