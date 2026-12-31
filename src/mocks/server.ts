/**
 * API giả lập. Mỗi dòng trong `routes` là một endpoint mà backend thật cần có,
 * với cùng đường dẫn, tham số và dữ liệu trả về. File này không nằm trong bản build
 * khi VITE_USE_MOCK=false.
 */
import { parseComments, validateLink, validateQuantity } from '@/lib/order-rules'
import { calcOrderTotal } from '@/lib/pricing'
import type {
  ApiEnvelope,
  ApiKey,
  CatalogPlatform,
  CategoryDetail,
  ChangePasswordInput,
  CreateOrderInput,
  DashboardSummary,
  DepositInfo,
  LoginInput,
  Order,
  OrderList,
  OrderStatus,
  Paginated,
  Post,
  PostSummary,
  PriceListGroup,
  RegisterInput,
  UpdateProfileInput,
  User,
} from '@/types'
import { banners, faqs, terms } from './data/content'
import { bankAccounts, depositNotes, minDeposit } from './data/payments'
import {
  type Account,
  accounts,
  announcements,
  categories,
  createAccount,
  createApiKey,
  demoAccount,
  findServer,
  insertOrder,
  platforms,
  posts,
  servers,
  summarizeCategory,
  summarizePlatform,
  transferContentOf,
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
  return accounts.find((account) => String(account.user.id) === userId) ?? demoAccount
}

function paginate<T>(items: T[], query: URLSearchParams): Paginated<T> {
  const pageSize = Math.min(Math.max(Number(query.get('pageSize')) || 10, 1), 100)
  const page = Math.max(Number(query.get('page')) || 1, 1)
  return { items: items.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: items.length }
}

// --- Xử lý từng endpoint ---

function login({ body }: MockRequest): User {
  const { identifier, password } = body as LoginInput
  const name = identifier.trim().toLowerCase()
  const account = accounts.find(({ user }) => name === user.username || name === user.email)
  if (!account || account.password !== password) throw new MockError(422, 'Tài khoản hoặc mật khẩu không đúng')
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
  const { currentPassword, newPassword } = body as ChangePasswordInput
  if (currentPassword !== account.password) {
    throw new MockError(422, 'Mật khẩu hiện tại không đúng', { currentPassword: 'Mật khẩu hiện tại không đúng' })
  }
  account.password = newPassword
  return null
}

function updateProfile({ body }: MockRequest): User {
  const { user } = requireAccount()
  const { fullName, phone } = body as UpdateProfileInput
  user.fullName = fullName.trim()
  user.phone = phone.trim()
  return user
}

function renewApiKey(): ApiKey {
  const account = requireAccount()
  account.apiKey = createApiKey()
  return { apiKey: account.apiKey }
}

function countOrders(orders: Order[]): OrderList['counts'] {
  const countOf = (status: OrderStatus) => orders.filter((order) => order.status === status).length
  return {
    all: orders.length,
    running: countOf('running'),
    completed: countOf('completed'),
    cancelled: countOf('cancelled'),
    error: countOf('error'),
  }
}

function dashboard(): DashboardSummary {
  const { user, orders } = requireAccount()
  return {
    balance: user.balance,
    totalDeposit: user.totalDeposit,
    totalSpent: user.totalSpent,
    orders: { ...countOrders(orders), refunded: orders.filter((order) => order.refunded > 0).length },
  }
}

function listPosts(): PostSummary[] {
  return posts.map(({ id, slug, title, excerpt, createdAt }) => ({ id, slug, title, excerpt, createdAt }))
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

function listOrders({ query }: MockRequest): OrderList {
  const { orders } = requireAccount()
  const search = (query.get('search') ?? '').trim().toLowerCase()
  const categoryId = Number(query.get('categoryId')) || null
  const matched = orders.filter(
    (order) =>
      (categoryId === null || order.category.id === categoryId) &&
      (search === '' || order.code.toLowerCase().includes(search) || order.link.toLowerCase().includes(search)),
  )
  const status = query.get('status')
  return {
    ...paginate(status ? matched.filter((order) => order.status === status) : matched, query),
    counts: countOrders(matched),
  }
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

function depositInfo(): DepositInfo {
  const { user } = requireAccount()
  return { accounts: bankAccounts, transferContent: transferContentOf(user.id), minAmount: minDeposit, notes: depositNotes }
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
  ['GET', '/deposits', ({ query }) => paginate(requireAccount().deposits, query)],
  ['GET', '/deposits/info', depositInfo],
  ['GET', '/transactions', ({ query }) => paginate(requireAccount().transactions, query)],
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
