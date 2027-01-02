import { validateDepositMethod, validatePromotions } from '@/lib/admin-rules'
import { formatMoney } from '@/lib/format'
import type {
  AdminDeposit,
  AdminDepositMethod,
  AdminTransaction,
  ApproveDepositInput,
  AssignTransferInput,
  BankTransfer,
  Deposit,
  DepositMethodInput,
  DepositPromotion,
  Paginated,
  PaymentConfig,
} from '@/types'
import { fieldError, listItems, MockError, type MockRequest, type Route } from '../core'
import { accounts, byNewest, config, depositMethods, findAccount, findAccountByName, insertDeposit, payDeposit, transfers } from '../db'
import { findById, logAdmin, matchedAccounts, nextId, removeItem, requireValid } from './helpers'

const usernameOf = (userId: number) => findAccount(userId)?.user.username ?? ''

// --- Hóa đơn nạp tiền ---

const toAdminDeposit = (deposit: Deposit): AdminDeposit => ({ ...deposit, username: usernameOf(deposit.userId) })

function listDeposits({ query }: MockRequest): Paginated<AdminDeposit> {
  const status = query.get('status')
  const methodId = Number(query.get('methodId')) || null
  const deposits = matchedAccounts(query)
    .flatMap((account) => account.deposits)
    .filter((deposit) => (status === null || deposit.status === status) && (methodId === null || deposit.method.id === methodId))
    .toSorted(byNewest)
  const page = listItems(deposits, query, {
    codeOf: (deposit) => deposit.code,
    textOf: (deposit) => [deposit.code, deposit.method.name, usernameOf(deposit.userId)],
  })
  return { ...page, items: page.items.map(toAdminDeposit) }
}

function findDeposit(isMatch: (deposit: Deposit) => boolean) {
  for (const account of accounts) {
    const deposit = account.deposits.find(isMatch)
    if (deposit) return { account, deposit }
  }
  return null
}

function requireDeposit({ params }: MockRequest) {
  const found = findDeposit(({ id }) => id === Number(params.id))
  if (!found) throw new MockError(404, 'Không tìm thấy hóa đơn')
  return found
}

function approveDeposit(request: MockRequest): AdminDeposit {
  const { account, deposit } = requireDeposit(request)
  const { amount } = request.body as ApproveDepositInput
  if (deposit.status === 'success') throw new MockError(422, 'Hóa đơn này đã được cộng tiền')
  if (!Number.isInteger(amount) || amount <= 0) throw fieldError('amount', 'Vui lòng nhập số tiền thực nhận')
  payDeposit(account, deposit, amount)
  logAdmin(`Duyệt hóa đơn ${deposit.code}, cộng ${formatMoney(amount)} cho ${account.user.username}`)
  return toAdminDeposit(deposit)
}

function cancelDeposit(request: MockRequest): AdminDeposit {
  const { deposit } = requireDeposit(request)
  if (deposit.status !== 'pending') throw new MockError(422, 'Chỉ hủy được hóa đơn đang chờ thanh toán')
  deposit.status = 'expired'
  logAdmin(`Hủy hóa đơn ${deposit.code}`)
  return toAdminDeposit(deposit)
}

// --- Tiền vào ngân hàng ---

function listTransfers({ query }: MockRequest): Paginated<BankTransfer> {
  const status = query.get('status')
  return listItems(
    transfers.filter((transfer) => status === null || transfer.status === status),
    query,
    {
      codeOf: (transfer) => transfer.reference,
      textOf: ({ reference, content, methodName, deposit }) => [reference, content, methodName, deposit?.code ?? '', deposit?.username ?? ''],
    },
  )
}

/** Cộng tiền vào hóa đơn đã có, hoặc lập hóa đơn mới nếu chỉ biết tên tài khoản. */
function assignTransfer(request: MockRequest): BankTransfer {
  const transfer = findById(transfers, request, 'khoản tiền')
  const target = (request.body as AssignTransferInput).target.trim()
  if (transfer.status === 'matched') throw new MockError(422, 'Khoản tiền này đã được cộng rồi')
  if (target === '') throw fieldError('target', 'Vui lòng nhập mã hóa đơn hoặc tên tài khoản')

  const found = findDeposit(({ code }) => code === target.toUpperCase())
  if (found?.deposit.status === 'success') throw fieldError('target', 'Hóa đơn này đã được cộng tiền')
  const account = found?.account ?? findAccountByName(target)
  if (!account) throw fieldError('target', 'Không tìm thấy hóa đơn hoặc tài khoản này')

  const methodId = depositMethods.find(({ name }) => name === transfer.methodName)?.id ?? 1
  const deposit = found?.deposit ?? insertDeposit(account, { methodId, amount: transfer.amount })
  payDeposit(account, deposit, transfer.amount)
  transfer.status = 'matched'
  transfer.deposit = { code: deposit.code, username: account.user.username }
  logAdmin(`Cộng ${formatMoney(transfer.amount)} từ giao dịch ${transfer.reference} cho ${account.user.username}`)
  return transfer
}

function ignoreTransfer(request: MockRequest): BankTransfer {
  const transfer = findById(transfers, request, 'khoản tiền')
  if (transfer.status === 'matched') throw new MockError(422, 'Khoản tiền này đã được cộng rồi')
  transfer.status = 'ignored'
  logAdmin(`Bỏ qua giao dịch ${transfer.reference}`)
  return transfer
}

// --- Biến động số dư ---

function listTransactions({ query }: MockRequest): Paginated<AdminTransaction> {
  const type = query.get('type')
  const transactions = matchedAccounts(query)
    .flatMap((account) => account.transactions)
    .filter((transaction) => type === null || transaction.type === type)
    .toSorted(byNewest)
  const page = listItems(transactions, query, {
    codeOf: (transaction) => transaction.refCode,
    textOf: (transaction) => [transaction.refCode, transaction.description, usernameOf(transaction.userId)],
  })
  return { ...page, items: page.items.map((transaction) => ({ ...transaction, username: usernameOf(transaction.userId) })) }
}

// --- Cách nạp và khuyến mãi ---

const paymentConfig = (): PaymentConfig => ({ methods: depositMethods, promotions: config.promotions, notes: config.depositNotes })

function createMethod({ body }: MockRequest): AdminDepositMethod {
  const input = body as DepositMethodInput
  requireValid(validateDepositMethod(input))
  const method = { ...input, id: nextId(depositMethods) }
  depositMethods.push(method)
  logAdmin(`Thêm cách nạp ${method.name}`)
  return method
}

function updateMethod(request: MockRequest): AdminDepositMethod {
  const method = findById(depositMethods, request, 'cách nạp')
  const input = request.body as DepositMethodInput
  requireValid(validateDepositMethod(input))
  Object.assign(method, input)
  logAdmin(`Sửa cách nạp ${method.name}`)
  return method
}

function deleteMethod(request: MockRequest) {
  const method = findById(depositMethods, request, 'cách nạp')
  if (findDeposit((deposit) => deposit.method.id === method.id)) {
    throw new MockError(422, 'Đã có hóa đơn dùng cách nạp này, hãy tắt thay vì xóa')
  }
  removeItem(depositMethods, method)
  logAdmin(`Xóa cách nạp ${method.name}`)
  return null
}

function updatePromotions({ body }: MockRequest) {
  const promotions = body as DepositPromotion[]
  requireValid({ promotions: validatePromotions(promotions) })
  config.promotions = promotions.toSorted((a, b) => a.minAmount - b.minAmount)
  logAdmin('Sửa khuyến mãi nạp tiền')
  return null
}

function updateDepositNotes({ body }: MockRequest) {
  config.depositNotes = body as string[]
  logAdmin('Sửa lưu ý khi nạp tiền')
  return null
}

export const paymentRoutes: Route[] = [
  ['GET', '/deposits', listDeposits],
  ['POST', '/deposits/:id/approve', approveDeposit],
  ['POST', '/deposits/:id/cancel', cancelDeposit],
  ['GET', '/transfers', listTransfers],
  ['POST', '/transfers/:id/assign', assignTransfer],
  ['POST', '/transfers/:id/ignore', ignoreTransfer],
  ['GET', '/transactions', listTransactions],
  ['GET', '/payment-config', paymentConfig],
  ['POST', '/deposit-methods', createMethod],
  ['POST', '/deposit-methods/:id', updateMethod],
  ['POST', '/deposit-methods/:id/delete', deleteMethod],
  ['POST', '/promotions', updatePromotions],
  ['POST', '/deposit-notes', updateDepositNotes],
]
