/**
 * API giả lập. Mỗi dòng trong `routes` là một endpoint mà backend thật cần có,
 * với cùng đường dẫn, tham số và dữ liệu trả về. Các endpoint /admin nằm trong thư mục admin.
 * File này không nằm trong bản build khi VITE_USE_MOCK=false.
 */
import { validateDepositAmount } from '@/lib/deposit-rules'
import { formatDateTime } from '@/lib/format'
import { validateLink, validateQuantity } from '@/lib/order-rules'
import { calcOrderTotal, discountedRate } from '@/lib/pricing'
import { splitLines } from '@/lib/text'
import type {
  AdminServer,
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
  ServiceServer,
  TelegramConnect,
  TelegramStatus,
  Transaction,
  TwoFactorCodeInput,
  TwoFactorSetup,
  UpdateProfileInput,
  User,
} from '@/types'
import { adminRoutes } from './admin'
import { codeFromId } from './code'
import { fieldError, type Handler, includesAny, listItems, MockError, type MockRequest, type Route, splitTerms } from './core'
import {
  type Account,
  accounts,
  addLog,
  announcements,
  banners,
  blockedIps,
  categories,
  config,
  createAccount,
  createApiKey,
  depositMethods,
  faqs,
  findAccountByName,
  findServer,
  insertDeposit,
  insertOrder,
  loginFailures,
  type OrderRecord,
  platforms,
  posts,
  schedulePayment,
  servers,
  summarizeCategory,
  summarizePlatform,
} from './db'
import { currentAccount, endSession, lockMessage, requireAccount, startSession, VISITOR_IP } from './session'

// --- Đăng nhập và tài khoản ---

/** Bản dùng thử nhận mọi mã 6 số, trừ 000000 để thử được trường hợp nhập sai. */
function requireAuthenticatorCode(code = '') {
  const message = code === '' ? 'Nhập mã 6 số trong ứng dụng xác thực' : 'Mã xác thực không đúng'
  if (!/^\d{6}$/.test(code) || code === '000000') throw fieldError('code', message)
}

/** Bước xác thực thêm của tài khoản đã bật bảo mật 2 lớp. */
function requireSecondFactor({ user }: Account, code?: string) {
  if (user.hasTwoFactor) requireAuthenticatorCode(code)
}

function requireAllowedIp() {
  const block = blockedIps.find(({ ip, until }) => ip === VISITOR_IP && (until === null || Date.parse(until) > Date.now()))
  if (!block) return
  const opening = block.until ? `Vui lòng thử lại sau ${formatDateTime(block.until)}.` : 'Vui lòng liên hệ hỗ trợ.'
  throw new MockError(422, `Địa chỉ mạng của bạn đang bị chặn đăng nhập. ${opening}`)
}

/** Nhập sai quá nhiều lần liên tiếp thì chặn địa chỉ IP một lúc. */
function recordLoginFailure(name: string) {
  const { maxLoginAttempts, blockMinutes } = config.security
  const now = new Date()
  let failure = loginFailures.find(({ ip }) => ip === VISITOR_IP)
  if (!failure) {
    failure = { ip: VISITOR_IP, usernames: [], count: 0, lastAt: '' }
    loginFailures.unshift(failure)
  }
  failure.count += 1
  failure.lastAt = now.toISOString()
  if (!failure.usernames.includes(name)) failure.usernames.push(name)
  if (failure.count % maxLoginAttempts !== 0) return
  blockedIps.unshift({
    id: Math.max(0, ...blockedIps.map(({ id }) => id)) + 1,
    ip: VISITOR_IP,
    reason: `Nhập sai mật khẩu ${failure.count} lần`,
    until: new Date(now.getTime() + blockMinutes * 60_000).toISOString(),
    createdAt: now.toISOString(),
  })
}

function login({ body }: MockRequest): User {
  const { identifier, password, code } = body as LoginInput
  requireAllowedIp()
  const account = findAccountByName(identifier)
  if (!account || account.password !== password) {
    recordLoginFailure(identifier.trim())
    throw new MockError(422, 'Tài khoản hoặc mật khẩu không đúng')
  }
  const message = lockMessage(account)
  if (message) throw new MockError(422, message)
  requireSecondFactor(account, code)
  const failureIndex = loginFailures.findIndex(({ ip }) => ip === VISITOR_IP)
  if (failureIndex >= 0) loginFailures.splice(failureIndex, 1)
  return startSession(account)
}

function register({ body }: MockRequest): User {
  const input = body as RegisterInput
  if (!config.site.isRegistrationOpen) throw new MockError(422, 'Hệ thống đang tạm ngừng nhận đăng ký mới')
  const username = input.username.trim().toLowerCase()
  const email = input.email.trim().toLowerCase()
  if (accounts.some(({ user }) => user.username === username)) throw fieldError('username', 'Tên tài khoản đã được sử dụng')
  if (accounts.some(({ user }) => user.email === email)) throw fieldError('email', 'Email đã được sử dụng')
  const account = createAccount({ username, email, password: input.password })
  addLog(account, 'account', 'Đăng ký tài khoản')
  return startSession(account)
}

function changePassword({ body }: MockRequest): null {
  const account = requireAccount()
  const { currentPassword, newPassword, code } = body as ChangePasswordInput
  if (currentPassword !== account.password) throw fieldError('currentPassword', 'Mật khẩu hiện tại không đúng')
  requireSecondFactor(account, code)
  account.password = newPassword
  // Mật khẩu có thể đã lộ nên khóa cũ cũng không dùng được nữa.
  account.apiKey = createApiKey()
  addLog(account, 'account', 'Đổi mật khẩu')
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
  addLog(account, 'account', 'Tạo API key mới')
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
  const { name } = config.site
  const label = encodeURIComponent(`${name}:${account.user.username}`)
  return { secret, otpauthUrl: `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent(name)}` }
}

function setTwoFactor(isEnabled: boolean): Handler {
  return ({ body }) => {
    const account = requireAccount()
    if (isEnabled && !account.twoFactorSecret) throw new MockError(422, 'Vui lòng quét mã QR trước')
    requireAuthenticatorCode((body as TwoFactorCodeInput).code)
    account.user.hasTwoFactor = isEnabled
    if (!isEnabled) account.twoFactorSecret = null
    addLog(account, 'account', isEnabled ? 'Bật bảo mật 2 lớp' : 'Tắt bảo mật 2 lớp')
    return account.user
  }
}

// --- Nội dung ---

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

// --- Dịch vụ ---

/** Bỏ giá vốn và nguồn, trừ chiết khấu riêng của người đang xem. */
function toCustomerServer({ cost: _cost, supplierId: _supplierId, supplierServiceId: _serviceId, ...server }: AdminServer): ServiceServer {
  return { ...server, rate: discountedRate(server.rate, currentAccount()?.user.discountPercent ?? 0) }
}

const bySortOrder = (a: { sortOrder: number }, b: { sortOrder: number }) => a.sortOrder - b.sortOrder
const activePlatforms = () => platforms.filter((platform) => platform.isActive).toSorted(bySortOrder)
const activeCategories = (platformId: number) =>
  categories.filter((category) => category.platformId === platformId && category.isActive).toSorted(bySortOrder)
const serversOf = (categoryId: number) =>
  servers
    .filter((server) => server.categoryId === categoryId)
    .toSorted(bySortOrder)
    .map(toCustomerServer)

function catalog(): CatalogPlatform[] {
  return activePlatforms().map((platform) => ({
    ...summarizePlatform(platform),
    categories: activeCategories(platform.id).map(summarizeCategory),
  }))
}

function priceList(): PriceListGroup[] {
  return activePlatforms().flatMap((platform) =>
    activeCategories(platform.id).map((category) => ({
      platform: summarizePlatform(platform),
      category: { ...summarizeCategory(category), formType: category.formType },
      servers: serversOf(category.id),
    })),
  )
}

function categoryDetail({ params }: MockRequest): CategoryDetail {
  const platform = activePlatforms().find((item) => item.slug === params.platform)
  const category = platform && activeCategories(platform.id).find((item) => item.slug === params.category)
  if (!platform || !category) throw new MockError(404, 'Không tìm thấy dịch vụ')
  return {
    platform: summarizePlatform(platform),
    category: { ...category, notes: [...config.commonNotes, ...category.notes] },
    servers: serversOf(category.id),
  }
}

// --- Đơn hàng ---

/** Bỏ những thông tin chỉ quản trị viên được thấy. */
const toCustomerOrder = ({ costRate: _costRate, supplierId: _supplierId, supplierOrderId: _orderId, ...order }: OrderRecord): Order => order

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
  const page = listItems(orders, query, {
    codeOf: (order) => order.code,
    textOf: (order) => [order.code, String(order.id), order.link],
  })
  return { ...page, items: page.items.map(toCustomerOrder) }
}

function createOrder({ body }: MockRequest): Order {
  const account = requireAccount()
  const input = body as CreateOrderInput
  const found = findServer(input.serverId)
  if (!found || !found.category.isActive || !found.platform.isActive) throw new MockError(404, 'Không tìm thấy server')
  const { server, category, platform } = found
  if (server.status !== 'active') throw new MockError(422, 'Server đang bảo trì, vui lòng chọn server khác')

  const linkError = validateLink(input.link)
  if (linkError) throw fieldError('link', linkError)

  const comments = category.formType === 'comment' ? splitLines((input.comments ?? []).join('\n')) : []
  const quantity = category.formType === 'comment' ? comments.length : input.quantity
  const quantityError = validateQuantity(quantity, server)
  if (quantityError) throw fieldError('quantity', quantityError)

  const minutes = category.formType === 'livestream' ? (input.minutes ?? null) : null
  if (category.formType === 'livestream' && !minutes) throw new MockError(422, 'Vui lòng chọn số phút')

  const rate = discountedRate(server.rate, account.user.discountPercent)
  const total = calcOrderTotal({ rate, quantity, minutes })
  if (total > account.user.balance) throw new MockError(422, 'Số dư không đủ, vui lòng nạp thêm tiền')

  const order = insertOrder(account, {
    platform: summarizePlatform(platform),
    category: summarizeCategory(category),
    server: { id: server.id, name: server.name },
    link: input.link.trim(),
    quantity,
    startCount: 0,
    delivered: 0,
    rate,
    total,
    refunded: 0,
    status: 'running',
    note: input.note?.trim() || null,
    reaction: category.formType === 'reaction' ? (input.reaction ?? 'like') : null,
    comments,
    minutes,
    errorMessage: null,
    costRate: server.cost,
    supplierId: server.supplierId,
  })
  return toCustomerOrder(order)
}

// --- Nạp tiền ---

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

const activeMethods = () => depositMethods.filter((method) => method.isActive)

function depositInfo(): DepositInfo {
  requireAccount()
  return {
    methods: activeMethods().map(({ account: _account, isActive: _isActive, ...method }) => method),
    promotions: config.promotions,
    notes: config.depositNotes,
  }
}

/** Ghép hóa đơn với nơi nhận tiền của cách nạp đã chọn. */
function toInvoice(deposit: Deposit): DepositInvoice {
  const account = depositMethods.find((method) => method.id === deposit.method.id)?.account
  if (!account) throw new MockError(404, 'Cách nạp tiền này không còn dùng')
  // Làm tròn lên hai số lẻ để khách không gửi thiếu.
  const amountUsdt = Math.ceil((deposit.amount / config.site.usdRate) * 100) / 100
  return { ...deposit, payment: account.type === 'binance' ? { ...account, amountUsdt } : account }
}

function createDeposit({ body }: MockRequest): DepositInvoice {
  const account = requireAccount()
  const input = body as CreateDepositInput
  const method = activeMethods().find((item) => item.id === input.methodId)
  if (!method) throw new MockError(404, 'Không tìm thấy cách nạp tiền')
  const amountError = validateDepositAmount(input.amount, method)
  if (amountError) throw fieldError('amount', amountError)
  const deposit = insertDeposit(account, input)
  schedulePayment(deposit)
  return toInvoice(deposit)
}

function findInvoice({ params }: MockRequest): DepositInvoice {
  const deposit = requireAccount().deposits.find((item) => item.code === params.code)
  if (!deposit) throw new MockError(404, 'Không tìm thấy hóa đơn')
  return toInvoice(deposit)
}

const routes: Route[] = [
  ['GET', '/settings', () => config.site],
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
  ['GET', '/terms', () => config.terms],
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
  ...adminRoutes,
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
