/**
 * API giả lập. Mỗi dòng trong `routes` là một endpoint mà backend thật cần có,
 * với cùng đường dẫn, tham số và dữ liệu trả về. File này không nằm trong bản build
 * khi VITE_USE_MOCK=false.
 */
import { site } from '@/config/site'
import { validateDepositAmount } from '@/lib/deposit-rules'
import { parseComments, validateLink, validateQuantity } from '@/lib/order-rules'
import { calcOrderTotal } from '@/lib/pricing'
import type {
  ApiEnvelope,
  ApiKey,
  CatalogPlatform,
  CategoryDetail,
  ChangePasswordInput,
  CreateDepositInput,
  CreateOrderInput,
  DashboardSummary,
  Deposit,
  DepositInfo,
  DepositInvoice,
  LoginInput,
  Order,
  OrderStatus,
  Paginated,
  Post,
  PostSummary,
  PriceListGroup,
  RegisterInput,
  RenewApiKeyInput,
  TelegramConnect,
  TelegramStatus,
  Transaction,
  TwoFactorCodeInput,
  TwoFactorSetup,
  UpdateProfileInput,
  User,
} from '@/types'
import { codeFromId } from './code'
import { banners, faqs, terms } from './data/content'
import { depositMethods, depositNotes } from './data/payments'
import {
  type Account,
  accounts,
  advanceOrders,
  announcements,
  categories,
  createAccount,
  createApiKey,
  demoAccount,
  findServer,
  insertDeposit,
  insertOrder,
  platforms,
  posts,
  servers,
  settleDeposits,
  summarizeCategory,
  summarizePlatform,
} from './db'

interface MockRequest {
  params: Record<string, string>
  query: URLSearchParams
  body: unknown
}

class MockError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string>

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

// --- Phiên đăng nhập. Mặc định đã đăng nhập sẵn để xem demo ngay. ---

const SESSION_KEY = 'mock-user-id'
const LOGGED_OUT = 'none'

function startSession(account: Account): User {
  sessionStorage.setItem(SESSION_KEY, String(account.user.id))
  return account.user
}

function endSession(): null {
  sessionStorage.setItem(SESSION_KEY, LOGGED_OUT)
  return null
}

function requireAccount(): Account {
  const userId = sessionStorage.getItem(SESSION_KEY)
  if (userId === LOGGED_OUT) throw new MockError(401, 'Vui lòng đăng nhập để tiếp tục')
  // Tài khoản mới đăng ký mất khi tải lại trang, lúc đó quay về tài khoản mẫu.
  const account = accounts.find((item) => String(item.user.id) === userId) ?? demoAccount
  settleDeposits(account)
  advanceOrders(account)
  return account
}

// --- Lọc và phân trang ---

interface ListRules<T> {
  codeOf: (item: T) => string
  /** Các đoạn chữ mà ô tìm kiếm sẽ dò. */
  textOf: (item: T) => string[]
}

/** Tách "a, b c" thành ["a", "b", "c"], bỏ phần trống. */
const splitTerms = (text: string | null) => (text ?? '').toLowerCase().split(/[\s,;]+/).filter(Boolean)

const includesAny = (text: string, terms: string[]) => terms.length === 0 || terms.some((term) => text.toLowerCase().includes(term))

/** Áp dụng các tham số chung trong ListQuery. `items` phải xếp từ mới đến cũ. */
function listItems<T extends { createdAt: string }>(items: T[], query: URLSearchParams, { codeOf, textOf }: ListRules<T>): Paginated<T> {
  const search = (query.get('search') ?? '').trim().toLowerCase()
  const codes = splitTerms(query.get('codes'))
  const from = query.get('from') ?? ''
  const to = query.get('to')
  const matched = items.filter(
    (item) =>
      item.createdAt >= from &&
      (to === null || item.createdAt < to) &&
      includesAny(codeOf(item), codes) &&
      (search === '' || textOf(item).some((text) => text.toLowerCase().includes(search))),
  )
  if (query.get('sort') === 'oldest') matched.reverse()

  const pageSize = Math.min(Math.max(Number(query.get('pageSize')) || 10, 1), 100)
  const page = Math.max(Number(query.get('page')) || 1, 1)
  return { items: matched.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: matched.length }
}

// --- Xử lý từng endpoint ---

/** Bản dùng thử nhận mọi mã 6 số, trừ 000000 để thử được trường hợp nhập sai. */
function requireAuthenticatorCode(code = '') {
  const message = code === '' ? 'Nhập mã 6 số trong ứng dụng xác thực' : 'Mã xác thực không đúng'
  if (!/^\d{6}$/.test(code) || code === '000000') throw new MockError(422, message, { code: message })
}

/** Bước xác thực thêm của tài khoản đã bật bảo mật 2 lớp. */
function requireSecondFactor({ user }: Account, code?: string) {
  if (user.hasTwoFactor) requireAuthenticatorCode(code)
}

function login({ body }: MockRequest): User {
  const { identifier, password, code } = body as LoginInput
  const name = identifier.trim().toLowerCase()
  const account = accounts.find(({ user }) => name === user.username || name === user.email)
  if (!account || account.password !== password) throw new MockError(422, 'Tài khoản hoặc mật khẩu không đúng')
  requireSecondFactor(account, code)
  return startSession(account)
}

function register({ body }: MockRequest): User {
  const input = body as RegisterInput
  const username = input.username.trim().toLowerCase()
  const email = input.email.trim().toLowerCase()
  if (accounts.some(({ user }) => user.username === username)) {
    throw new MockError(422, 'Tên tài khoản đã được sử dụng', { username: 'Tên tài khoản đã được sử dụng' })
  }
  if (accounts.some(({ user }) => user.email === email)) {
    throw new MockError(422, 'Email đã được sử dụng', { email: 'Email đã được sử dụng' })
  }
  return startSession(createAccount({ username, email, password: input.password }))
}

function changePassword({ body }: MockRequest): null {
  const account = requireAccount()
  const { currentPassword, newPassword, code } = body as ChangePasswordInput
  if (currentPassword !== account.password) {
    throw new MockError(422, 'Mật khẩu hiện tại không đúng', { currentPassword: 'Mật khẩu hiện tại không đúng' })
  }
  requireSecondFactor(account, code)
  account.password = newPassword
  // Mật khẩu có thể đã lộ nên khóa cũ cũng không dùng được nữa.
  account.apiKey = createApiKey()
  return null
}

function updateProfile({ body }: MockRequest): User {
  const { user } = requireAccount()
  const { fullName, phone } = body as UpdateProfileInput
  user.fullName = fullName.trim()
  user.phone = phone.trim()
  return user
}

function renewApiKey({ body }: MockRequest): ApiKey {
  const account = requireAccount()
  requireSecondFactor(account, (body as RenewApiKeyInput).code)
  account.apiKey = createApiKey()
  return { apiKey: account.apiKey }
}

/** Bot thật lưu tài khoản Telegram khi khách bấm Start. Bản dùng thử coi như khách đã bấm sau vài giây. */
const TELEGRAM_START_MS = 5000
let telegramStartsAt = Infinity

function telegram(): TelegramStatus {
  const account = requireAccount()
  if (Date.now() >= telegramStartsAt) account.telegramUsername = account.user.username
  return { username: account.telegramUsername }
}

function connectTelegram(): TelegramConnect {
  requireAccount()
  telegramStartsAt = Date.now() + TELEGRAM_START_MS
  return { url: `https://t.me/ten_bot_cua_ban?start=${codeFromId(Date.now() % 1_000_000)}` }
}

function unlinkTelegram(): TelegramStatus {
  telegramStartsAt = Infinity
  requireAccount().telegramUsername = null
  return { username: null }
}

function setupTwoFactor(): TwoFactorSetup {
  const account = requireAccount()
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  const secret = Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => alphabet[byte % 32]).join('')
  account.twoFactorSecret = secret
  const label = encodeURIComponent(`${site.name}:${account.user.username}`)
  return { secret, otpauthUrl: `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent(site.name)}` }
}

function setTwoFactor(isEnabled: boolean): Handler {
  return ({ body }) => {
    const account = requireAccount()
    if (isEnabled && !account.twoFactorSecret) throw new MockError(422, 'Vui lòng quét mã QR trước')
    requireAuthenticatorCode((body as TwoFactorCodeInput).code)
    account.user.hasTwoFactor = isEnabled
    if (!isEnabled) account.twoFactorSecret = null
    return account.user
  }
}

function dashboard(): DashboardSummary {
  const { user, orders } = requireAccount()
  const countOf = (status: OrderStatus) => orders.filter((order) => order.status === status).length
  return {
    balance: user.balance,
    totalDeposit: user.totalDeposit,
    totalSpent: user.totalSpent,
    orders: {
      all: orders.length,
      running: countOf('running'),
      completed: countOf('completed'),
      cancelled: countOf('cancelled'),
      error: countOf('error'),
      refunded: orders.filter((order) => order.refunded > 0).length,
    },
  }
}

function listPosts(): PostSummary[] {
  return posts.map(({ id, slug, title, excerpt, imageUrl, createdAt }) => ({ id, slug, title, excerpt, imageUrl, createdAt }))
}

function findPost({ params }: MockRequest): Post {
  const post = posts.find((item) => item.slug === params.slug)
  if (!post) throw new MockError(404, 'Không tìm thấy bài viết')
  return post
}

function catalog(): CatalogPlatform[] {
  return platforms
    .filter((platform) => platform.isActive)
    .map((platform) => ({
      ...summarizePlatform(platform),
      categories: categories
        .filter((category) => category.platformId === platform.id && category.isActive)
        .map(summarizeCategory),
    }))
}

function priceList(): PriceListGroup[] {
  return platforms.flatMap((platform) =>
    categories
      .filter((category) => category.platformId === platform.id && category.isActive)
      .map((category) => ({
        platform: summarizePlatform(platform),
        category: { ...summarizeCategory(category), formType: category.formType },
        servers: servers.filter((server) => server.categoryId === category.id),
      })),
  )
}

function categoryDetail({ params }: MockRequest): CategoryDetail {
  const platform = platforms.find((item) => item.slug === params.platform && item.isActive)
  const category = categories.find(
    (item) => item.platformId === platform?.id && item.slug === params.category && item.isActive,
  )
  if (!platform || !category) throw new MockError(404, 'Không tìm thấy dịch vụ')
  return {
    platform: summarizePlatform(platform),
    category,
    servers: servers.filter((server) => server.categoryId === category.id),
  }
}

function listOrders({ query }: MockRequest): Paginated<Order> {
  const status = query.get('status')
  const categoryId = Number(query.get('categoryId')) || null
  const ids = splitTerms(query.get('ids'))
  const orders = requireAccount().orders.filter(
    (order) =>
      (status === null || order.status === status) &&
      (categoryId === null || order.category.id === categoryId) &&
      includesAny(String(order.id), ids),
  )
  return listItems(orders, query, { codeOf: (order) => order.code, textOf: (order) => [order.code, String(order.id), order.link] })
}

function createOrder({ body }: MockRequest): Order {
  const account = requireAccount()
  const input = body as CreateOrderInput
  const found = findServer(input.serverId)
  if (!found) throw new MockError(404, 'Không tìm thấy server')
  const { server, category, platform } = found
  if (server.status !== 'active') throw new MockError(422, 'Server đang bảo trì, vui lòng chọn server khác')

  const linkError = validateLink(input.link)
  if (linkError) throw new MockError(422, linkError, { link: linkError })

  const comments = category.formType === 'comment' ? parseComments((input.comments ?? []).join('\n')) : []
  const quantity = category.formType === 'comment' ? comments.length : input.quantity
  const quantityError = validateQuantity(quantity, server)
  if (quantityError) throw new MockError(422, quantityError, { quantity: quantityError })

  const minutes = category.formType === 'livestream' ? (input.minutes ?? null) : null
  if (category.formType === 'livestream' && !minutes) throw new MockError(422, 'Vui lòng chọn số phút')

  const total = calcOrderTotal({ rate: server.rate, quantity, minutes })
  if (total > account.user.balance) throw new MockError(422, 'Số dư không đủ, vui lòng nạp thêm tiền')

  return insertOrder(account, {
    platform: summarizePlatform(platform),
    category: summarizeCategory(category),
    server: { id: server.id, name: server.name },
    link: input.link.trim(),
    quantity,
    startCount: 0,
    delivered: 0,
    rate: server.rate,
    total,
    refunded: 0,
    status: 'running',
    note: input.note?.trim() || null,
    reaction: category.formType === 'reaction' ? (input.reaction ?? 'like') : null,
    comments,
    minutes,
    errorMessage: null,
  })
}

function listDeposits({ query }: MockRequest): Paginated<Deposit> {
  const status = query.get('status')
  const deposits = requireAccount().deposits.filter((deposit) => status === null || deposit.status === status)
  return listItems(deposits, query, { codeOf: (deposit) => deposit.code, textOf: (deposit) => [deposit.code, deposit.method.name] })
}

function listTransactions({ query }: MockRequest): Paginated<Transaction> {
  return listItems(requireAccount().transactions, query, {
    codeOf: (transaction) => transaction.refCode,
    textOf: (transaction) => [transaction.refCode, transaction.description],
  })
}

function depositInfo(): DepositInfo {
  requireAccount()
  return { methods: depositMethods.map(({ account: _account, ...method }) => method), notes: depositNotes }
}

/** Ghép hóa đơn với nơi nhận tiền của cách nạp đã chọn. */
function toInvoice(deposit: Deposit): DepositInvoice {
  const account = depositMethods.find((method) => method.id === deposit.method.id)?.account
  if (!account) throw new MockError(404, 'Cách nạp tiền này không còn dùng')
  // Làm tròn lên hai số lẻ để khách không gửi thiếu.
  const amountUsdt = Math.ceil((deposit.amount / site.usdRate) * 100) / 100
  return { ...deposit, payment: account.type === 'binance' ? { ...account, amountUsdt } : account }
}

function createDeposit({ body }: MockRequest): DepositInvoice {
  const account = requireAccount()
  const input = body as CreateDepositInput
  const method = depositMethods.find((item) => item.id === input.methodId)
  if (!method) throw new MockError(404, 'Không tìm thấy cách nạp tiền')
  const amountError = validateDepositAmount(input.amount, method)
  if (amountError) throw new MockError(422, amountError, { amount: amountError })
  return toInvoice(insertDeposit(account, input))
}

function findInvoice({ params }: MockRequest): DepositInvoice {
  const deposit = requireAccount().deposits.find((item) => item.code === params.code)
  if (!deposit) throw new MockError(404, 'Không tìm thấy hóa đơn')
  return toInvoice(deposit)
}

type Handler = (request: MockRequest) => unknown

const routes: Array<[method: string, pattern: string, handler: Handler]> = [
  ['GET', '/auth/me', () => requireAccount().user],
  ['POST', '/auth/login', login],
  ['POST', '/auth/register', register],
  ['POST', '/auth/logout', endSession],
  // Không báo email có tồn tại hay không, để người lạ không dò được ai có tài khoản.
  ['POST', '/auth/forgot-password', () => null],
  ['POST', '/account/profile', updateProfile],
  ['POST', '/account/password', changePassword],
  ['GET', '/account/api-key', (): ApiKey => ({ apiKey: requireAccount().apiKey })],
  ['POST', '/account/api-key', renewApiKey],
  ['GET', '/account/telegram', telegram],
  ['POST', '/account/telegram/connect', connectTelegram],
  ['POST', '/account/telegram/unlink', unlinkTelegram],
  ['POST', '/account/two-factor/setup', setupTwoFactor],
  ['POST', '/account/two-factor/enable', setTwoFactor(true)],
  ['POST', '/account/two-factor/disable', setTwoFactor(false)],
  ['GET', '/dashboard', dashboard],
  ['GET', '/announcements', () => announcements],
  ['GET', '/banners', () => banners],
  ['GET', '/faqs', () => faqs],
  ['GET', '/posts', listPosts],
  ['GET', '/posts/:slug', findPost],
  ['GET', '/terms', () => terms],
  ['GET', '/catalog', catalog],
  ['GET', '/services', priceList],
  ['GET', '/services/:platform/:category', categoryDetail],
  ['GET', '/orders', listOrders],
  ['POST', '/orders', createOrder],
  ['GET', '/deposits', listDeposits],
  ['POST', '/deposits', createDeposit],
  ['GET', '/deposits/info', depositInfo],
  ['GET', '/deposits/:code', findInvoice],
  ['GET', '/transactions', listTransactions],
]

function matchPath(pattern: string, path: string): Record<string, string> | null {
  const expected = pattern.split('/')
  const actual = path.split('/')
  if (expected.length !== actual.length) return null
  const params: Record<string, string> = {}
  for (const [index, segment] of expected.entries()) {
    const value = actual[index] ?? ''
    if (segment.startsWith(':')) params[segment.slice(1)] = decodeURIComponent(value)
    else if (segment !== value) return null
  }
  return params
}

/** Độ trễ giả lập, để thấy được trạng thái đang tải. */
const LATENCY_MS = 250

export async function handleMockRequest(
  method: string,
  path: string,
  query: URLSearchParams,
  body: unknown,
): Promise<{ status: number; payload: ApiEnvelope<unknown> }> {
  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS))
  for (const [routeMethod, pattern, handler] of routes) {
    const params = routeMethod === method ? matchPath(pattern, path) : null
    if (!params) continue
    try {
      // Sao chép dữ liệu để giao diện không sửa trực tiếp vào "cơ sở dữ liệu".
      return { status: 200, payload: { success: true, data: structuredClone(handler({ params, query, body })) } }
    } catch (error) {
      if (!(error instanceof MockError)) throw error
      return {
        status: error.status,
        payload: { success: false, message: error.message, fieldErrors: error.fieldErrors },
      }
    }
  }
  return { status: 404, payload: { success: false, message: `Chưa có endpoint ${method} ${path}` } }
}
