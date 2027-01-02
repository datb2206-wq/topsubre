/**
 * "Cơ sở dữ liệu" trong bộ nhớ của bản demo. Tải lại trang là về dữ liệu ban đầu.
 * Số dư, tổng nạp, tổng chi đều suy ra từ đơn hàng và lịch sử nạp nên luôn khớp nhau.
 */
import { formatNumber } from '@/lib/format'
import { calcOrderTotal } from '@/lib/pricing'
import type {
  Announcement,
  CategorySummary,
  CreateDepositInput,
  Deposit,
  Order,
  Platform,
  PlatformSummary,
  Post,
  RegisterInput,
  ServiceCategory,
  ServiceServer,
  Transaction,
  User,
} from '@/types'
import { codeFromId } from './code'
import { commonNotes, platformSeeds } from './data/catalog'
import { announcementSeeds, postSeeds } from './data/content'
import { orderSeeds } from './data/orders'
import { AUTO_PAY_SECONDS, depositBonus, depositMethods, depositSeeds, INVOICE_MINUTES } from './data/payments'
import { demoPassword, demoUser } from './data/user'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const startedAt = Date.now()
const hoursAgo = (hours: number) => new Date(startedAt - hours * HOUR).toISOString()

// --- Danh mục dịch vụ ---

export const platforms: Platform[] = platformSeeds.map(({ id, slug, name }, index) => ({
  id,
  slug,
  name,
  sortOrder: index + 1,
  isActive: true,
}))

export const categories: ServiceCategory[] = platformSeeds.flatMap((platform) =>
  platform.categories.map((category, index) => ({
    id: category.id,
    platformId: platform.id,
    slug: category.slug,
    name: category.name,
    formType: category.formType ?? 'default',
    linkPlaceholder: category.linkPlaceholder,
    notes: [...commonNotes, ...(category.notes ?? [])],
    sortOrder: index + 1,
    isActive: true,
  })),
)

export const servers: ServiceServer[] = platformSeeds.flatMap((platform) =>
  platform.categories.flatMap((category) =>
    category.servers.map((server, index) => ({
      ...server,
      code: `${category.codePrefix}${index + 1}`,
      categoryId: category.id,
      sortOrder: index + 1,
    })),
  ),
)

export function findServer(serverId: number) {
  const server = servers.find((item) => item.id === serverId)
  const category = categories.find((item) => item.id === server?.categoryId)
  const platform = platforms.find((item) => item.id === category?.platformId)
  return server && category && platform ? { server, category, platform } : null
}

export const summarizePlatform = ({ id, slug, name }: Platform): PlatformSummary => ({ id, slug, name })
export const summarizeCategory = ({ id, slug, name }: ServiceCategory): CategorySummary => ({ id, slug, name })

// --- Đơn hàng ---

const FIRST_ORDER_ID = 100_001

const orders: Order[] = orderSeeds.map((seed, index) => {
  const found = findServer(seed.serverId)
  if (!found) throw new Error(`Đơn mẫu dùng server ${seed.serverId} không tồn tại`)
  const { server, category, platform } = found
  const id = FIRST_ORDER_ID + orderSeeds.length - 1 - index
  const delivered = seed.delivered ?? (seed.status === 'completed' ? seed.quantity : 0)
  const price = (quantity: number) => calcOrderTotal({ rate: server.rate, quantity, minutes: seed.minutes })
  const isRefunded = seed.status === 'cancelled' || seed.status === 'error'
  return {
    id,
    code: codeFromId(id),
    userId: demoUser.id,
    source: seed.source ?? 'web',
    platform: summarizePlatform(platform),
    category: summarizeCategory(category),
    server: { id: server.id, name: server.name },
    link: seed.link,
    quantity: seed.quantity,
    startCount: seed.startCount,
    delivered,
    rate: server.rate,
    total: price(seed.quantity),
    refunded: isRefunded ? price(seed.quantity) - price(delivered) : 0,
    status: seed.status,
    note: seed.note ?? null,
    reaction: seed.reaction ?? null,
    comments: seed.comments ?? [],
    minutes: seed.minutes ?? null,
    errorMessage: seed.errorMessage ?? null,
    createdAt: hoursAgo(seed.hoursAgo),
    updatedAt: hoursAgo(seed.hoursAgo * 0.9),
  }
})

// --- Nạp tiền ---

let lastDepositId = 500_000

/** Hóa đơn mới luôn ở trạng thái chờ thanh toán. */
function buildDeposit(userId: number, { methodId, amount }: CreateDepositInput, createdAt: string): Deposit {
  const method = depositMethods.find((item) => item.id === methodId)
  if (!method) throw new Error(`Không có cách nạp tiền ${methodId}`)
  const id = ++lastDepositId
  return {
    id,
    code: `NAP${codeFromId(id)}`,
    userId,
    method: { id: method.id, type: method.type, name: method.name },
    amount,
    bonus: depositBonus(amount),
    status: 'pending',
    createdAt,
    expiresAt: new Date(Date.parse(createdAt) + INVOICE_MINUTES * MINUTE).toISOString(),
    paidAt: null,
  }
}

const deposits: Deposit[] = depositSeeds
  .toReversed()
  .map((seed) => {
    const deposit = buildDeposit(demoUser.id, seed, hoursAgo(seed.hoursAgo))
    const paidAt = seed.status === 'success' ? new Date(Date.parse(deposit.createdAt) + 2 * MINUTE).toISOString() : null
    return { ...deposit, status: seed.status, paidAt }
  })
  .toReversed()

// --- Biến động số dư ---

type LedgerEntry = Pick<Transaction, 'type' | 'amount' | 'description' | 'refCode' | 'createdAt'>

const orderEntry = (order: Order): LedgerEntry => ({
  type: 'order',
  amount: -order.total,
  description: `Mua mã đơn: ${order.code} - Mua ${formatNumber(order.quantity)} ${order.category.name} ${order.platform.name} cho ${order.link}`,
  refCode: order.code,
  createdAt: order.createdAt,
})

const depositEntry = (deposit: Deposit): LedgerEntry => ({
  type: 'deposit',
  amount: deposit.amount + deposit.bonus,
  description: `Nạp tiền qua ${deposit.method.name}, hóa đơn ${deposit.code}`,
  refCode: deposit.code,
  createdAt: deposit.paidAt ?? deposit.createdAt,
})

function buildTransactions(): Transaction[] {
  const entries: LedgerEntry[] = [
    ...orders.map(orderEntry),
    ...orders
      .filter((order) => order.refunded > 0)
      .map((order): LedgerEntry => ({
        type: 'refund',
        amount: order.refunded,
        description: `Hoàn tiền mã đơn: ${order.code}, phần chưa chạy`,
        refCode: order.code,
        createdAt: order.updatedAt,
      })),
    ...deposits.filter((deposit) => deposit.status === 'success').map(depositEntry),
  ].toSorted((a, b) => a.createdAt.localeCompare(b.createdAt))

  let balance = 0
  return entries
    .map((entry, index): Transaction => {
      balance += entry.amount
      return { ...entry, id: index + 1, userId: demoUser.id, balanceAfter: balance }
    })
    .toReversed()
}

const transactions = buildTransactions()

// --- Tài khoản ---

export interface Account {
  user: User
  password: string
  apiKey: string
  telegramUsername: string | null
  /** Khóa của ứng dụng xác thực, có từ lúc bắt đầu cài bảo mật 2 lớp. */
  twoFactorSecret: string | null
  /** Đơn hàng, nạp tiền và biến động số dư đều xếp từ mới đến cũ. */
  orders: Order[]
  deposits: Deposit[]
  transactions: Transaction[]
}

export const createApiKey = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, '0')).join('')

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

export const demoAccount: Account = {
  user: {
    ...demoUser,
    balance: transactions[0]?.balanceAfter ?? 0,
    totalDeposit: sum(deposits.filter((deposit) => deposit.status === 'success').map((deposit) => deposit.amount)),
    totalSpent: sum(orders.map((order) => order.total - order.refunded)),
    hasTwoFactor: false,
    createdAt: hoursAgo(2400),
    lastLoginAt: hoursAgo(5),
  },
  password: demoPassword,
  apiKey: createApiKey(),
  telegramUsername: null,
  twoFactorSecret: null,
  orders,
  deposits,
  transactions,
}

export const accounts: Account[] = [demoAccount]

/** Tài khoản mới đăng ký: số dư 0 và chưa có dữ liệu gì. */
export function createAccount({ username, email, password }: Omit<RegisterInput, 'remember'>): Account {
  const now = new Date().toISOString()
  const account: Account = {
    user: {
      id: demoUser.id + accounts.length,
      username,
      fullName: username,
      email,
      phone: '',
      role: 'member',
      status: 'active',
      balance: 0,
      totalDeposit: 0,
      totalSpent: 0,
      hasTwoFactor: false,
      createdAt: now,
      lastLoginAt: now,
    },
    password,
    apiKey: createApiKey(),
    telegramUsername: null,
    twoFactorSecret: null,
    orders: [],
    deposits: [],
    transactions: [],
  }
  accounts.push(account)
  return account
}

// --- Nội dung ---

export const announcements: Announcement[] = announcementSeeds.map(({ hoursAgo: hours, ...seed }) => ({
  ...seed,
  createdAt: hoursAgo(hours),
}))

export const posts: Post[] = postSeeds.map(({ hoursAgo: hours, ...seed }) => ({ ...seed, createdAt: hoursAgo(hours) }))

// --- Thao tác làm đổi số dư ---

/** Ghi một dòng biến động và cập nhật số dư. */
function addTransaction({ user, transactions: own }: Account, entry: LedgerEntry) {
  user.balance += entry.amount
  own.unshift({ ...entry, id: (own[0]?.id ?? 0) + 1, userId: user.id, balanceAfter: user.balance })
}

let lastOrderId = FIRST_ORDER_ID + orders.length - 1

/** Lưu đơn mới và trừ tiền. Việc kiểm tra hợp lệ nằm ở server.ts. */
export function insertOrder(account: Account, input: Omit<Order, 'id' | 'code' | 'userId' | 'source' | 'createdAt' | 'updatedAt'>): Order {
  const id = ++lastOrderId
  const now = new Date().toISOString()
  const order: Order = { ...input, id, code: codeFromId(id), userId: account.user.id, source: 'web', createdAt: now, updatedAt: now }
  account.orders.unshift(order)
  account.user.totalSpent += order.total
  addTransaction(account, orderEntry(order))
  return order
}

/** Một đơn chạy từ đầu tới cuối mất chừng này, để bản dùng thử thấy được tiến độ nhích lên. */
const ORDER_RUN_MS = 30 * MINUTE

/** Mốc bắt đầu tính tiến độ của từng đơn, theo id đơn. */
const runStarts = new Map<number, { at: number; delivered: number }>()

/** Cho các đơn đang chạy tăng dần theo thời gian, đủ số lượng thì hoàn thành. Đơn mắt livestream chạy theo giờ nên giữ nguyên. */
export function advanceOrders(account: Account) {
  const now = Date.now()
  for (const order of account.orders) {
    if (order.status !== 'running' || order.minutes !== null) continue
    const start = runStarts.get(order.id) ?? { at: now, delivered: order.delivered }
    runStarts.set(order.id, start)
    const delivered = Math.min(order.quantity, start.delivered + Math.floor((order.quantity * (now - start.at)) / ORDER_RUN_MS))
    if (delivered === order.delivered) continue
    order.delivered = delivered
    order.updatedAt = new Date(now).toISOString()
    if (delivered === order.quantity) order.status = 'completed'
  }
}

/** Giờ mà tiền giả lập sẽ vào, theo id hóa đơn. Hóa đơn có sẵn trong dữ liệu mẫu thì không tự hoàn tất. */
const autoPayAt = new Map<number, number>()

export function insertDeposit(account: Account, input: CreateDepositInput): Deposit {
  const deposit = buildDeposit(account.user.id, input, new Date().toISOString())
  account.deposits.unshift(deposit)
  autoPayAt.set(deposit.id, Date.now() + AUTO_PAY_SECONDS * 1000)
  return deposit
}

/** Cập nhật các hóa đơn đang chờ: tiền đã vào thì cộng số dư, quá giờ thì cho hết hạn. */
export function settleDeposits(account: Account) {
  const now = Date.now()
  for (const deposit of account.deposits) {
    if (deposit.status !== 'pending') continue
    if (now >= (autoPayAt.get(deposit.id) ?? Infinity)) {
      deposit.status = 'success'
      deposit.paidAt = new Date(now).toISOString()
      account.user.totalDeposit += deposit.amount
      addTransaction(account, depositEntry(deposit))
    } else if (now >= Date.parse(deposit.expiresAt)) {
      deposit.status = 'expired'
    }
  }
}
