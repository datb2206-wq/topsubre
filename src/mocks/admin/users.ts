import { validateEmail, validateNewPassword, validateUsername } from '@/lib/account-rules'
import { validateDiscount } from '@/lib/admin-rules'
import { formatMoney } from '@/lib/format'
import type { AdjustBalanceInput, AdminUser, CreateUserInput, LockUserInput, Paginated, UpdateUserInput, UserSort } from '@/types'
import { fieldError, listItems, MockError, type MockRequest, type Route } from '../core'
import { type Account, accounts, adjustBalance, byNewest, createAccount, createApiKey, findAccount, lockAccount, unlockAccount } from '../db'
import { currentAccount } from '../session'
import { logAdmin, matchedAccounts } from './helpers'

const toAdminUser = ({ user, orders, lock, note, ip, telegramUsername }: Account): AdminUser => ({
  ...user,
  orderCount: orders.length,
  lock,
  note,
  lastIp: ip,
  telegramUsername,
})

const sorters: Partial<Record<UserSort, (user: AdminUser) => number>> = {
  balance: (user) => user.balance,
  deposit: (user) => user.totalDeposit,
  spent: (user) => user.totalSpent,
}

function listUsers({ query }: MockRequest): Paginated<AdminUser> {
  const role = query.get('role')
  const status = query.get('status')
  const valueOf = sorters[query.get('sort') as UserSort]
  const users = matchedAccounts(query)
    .map(toAdminUser)
    .filter((user) => (role === null || user.role === role) && (status === null || user.status === status))
    .toSorted(valueOf ? (a, b) => valueOf(b) - valueOf(a) : byNewest)
  return listItems(users, query, {
    textOf: (user) => [user.username, user.email, user.phone, user.fullName, String(user.id), user.lastIp],
  })
}

function accountOf({ params }: MockRequest): Account {
  const account = findAccount(Number(params.id))
  if (!account) throw new MockError(404, 'Không tìm thấy thành viên')
  return account
}

/** Chặn quản trị viên tự khóa hoặc tự hạ quyền của chính mình. */
function forbidSelf(account: Account, action: string) {
  if (account === currentAccount()) throw new MockError(422, `Bạn không thể ${action} tài khoản của chính mình`)
}

function checkEmail(email: string, owner?: Account) {
  const emailError = validateEmail(email)
  if (emailError) throw fieldError('email', emailError)
  if (accounts.some((account) => account !== owner && account.user.email === email)) throw fieldError('email', 'Email đã được sử dụng')
}

function createUser({ body }: MockRequest): AdminUser {
  const input = body as CreateUserInput
  const username = input.username.trim().toLowerCase()
  const email = input.email.trim().toLowerCase()
  const usernameError = validateUsername(username)
  if (usernameError) throw fieldError('username', usernameError)
  if (accounts.some(({ user }) => user.username === username)) throw fieldError('username', 'Tên tài khoản đã được sử dụng')
  checkEmail(email)
  const passwordError = validateNewPassword(input.password)
  if (passwordError) throw fieldError('password', passwordError)
  const account = createAccount({ username, email, password: input.password })
  logAdmin(`Thêm thành viên ${username}`)
  return toAdminUser(account)
}

function updateUser(request: MockRequest): AdminUser {
  const account = accountOf(request)
  const { note, ...input } = request.body as UpdateUserInput
  if (input.role !== account.user.role) forbidSelf(account, 'đổi vai trò')
  checkEmail(input.email.trim().toLowerCase(), account)
  const discountError = validateDiscount(input.discountPercent)
  if (discountError) throw fieldError('discountPercent', discountError)
  Object.assign(account.user, {
    ...input,
    fullName: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
  })
  account.note = note.trim()
  logAdmin(`Sửa thông tin của ${account.user.username}`)
  return toAdminUser(account)
}

const adjustments: Record<AdjustBalanceInput['kind'], { label: string; sign: 1 | -1 }> = {
  deposit: { label: 'Cộng tiền', sign: 1 },
  refund: { label: 'Hoàn tiền', sign: 1 },
  withdraw: { label: 'Trừ tiền', sign: -1 },
}

function changeBalance(request: MockRequest): AdminUser {
  const account = accountOf(request)
  const { kind, amount, reason } = request.body as AdjustBalanceInput
  if (!Number.isInteger(amount) || amount <= 0) throw fieldError('amount', 'Vui lòng nhập số tiền')
  if (reason.trim() === '') throw fieldError('reason', 'Vui lòng nhập lý do')
  if (kind === 'withdraw' && amount > account.user.balance) throw fieldError('amount', `Số dư chỉ còn ${formatMoney(account.user.balance)}`)
  const { label, sign } = adjustments[kind]
  adjustBalance(account, sign * amount, `${label}: ${reason.trim()}`)
  if (kind === 'deposit') account.user.totalDeposit += amount
  logAdmin(`${label} ${formatMoney(amount)} cho ${account.user.username}, lý do: ${reason.trim()}`)
  return toAdminUser(account)
}

function lockUser(request: MockRequest): AdminUser {
  const account = accountOf(request)
  const { hours, reason } = request.body as LockUserInput
  forbidSelf(account, 'khóa')
  if (reason.trim() === '') throw fieldError('reason', 'Vui lòng nhập lý do')
  lockAccount(account, { reason: reason.trim(), until: hours === null ? null : new Date(Date.now() + hours * 3_600_000).toISOString() })
  logAdmin(`Khóa tài khoản ${account.user.username}, lý do: ${reason.trim()}`)
  return toAdminUser(account)
}

function unlockUser(request: MockRequest): AdminUser {
  const account = accountOf(request)
  unlockAccount(account)
  logAdmin(`Mở khóa tài khoản ${account.user.username}`)
  return toAdminUser(account)
}

function resetPassword(request: MockRequest): null {
  const account = accountOf(request)
  const { password } = request.body as Pick<CreateUserInput, 'password'>
  const passwordError = validateNewPassword(password)
  if (passwordError) throw fieldError('password', passwordError)
  account.password = password
  account.apiKey = createApiKey()
  logAdmin(`Đặt lại mật khẩu cho ${account.user.username}`)
  return null
}

function renewApiKey(request: MockRequest): null {
  const account = accountOf(request)
  account.apiKey = createApiKey()
  logAdmin(`Đổi API key của ${account.user.username}`)
  return null
}

function disableTwoFactor(request: MockRequest): AdminUser {
  const account = accountOf(request)
  account.user.hasTwoFactor = false
  account.twoFactorSecret = null
  logAdmin(`Tắt bảo mật 2 lớp của ${account.user.username}`)
  return toAdminUser(account)
}

export const userRoutes: Route[] = [
  ['GET', '/users', listUsers],
  ['POST', '/users', createUser],
  ['GET', '/users/:id', (request) => toAdminUser(accountOf(request))],
  ['POST', '/users/:id', updateUser],
  ['POST', '/users/:id/balance', changeBalance],
  ['POST', '/users/:id/lock', lockUser],
  ['POST', '/users/:id/unlock', unlockUser],
  ['POST', '/users/:id/password', resetPassword],
  ['POST', '/users/:id/api-key', renewApiKey],
  ['POST', '/users/:id/two-factor/disable', disableTwoFactor],
]
