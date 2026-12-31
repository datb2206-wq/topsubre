/**
 * "Cơ sở dữ liệu" trong bộ nhớ của bản demo. Tải lại trang là về dữ liệu ban đầu.
 * Số dư, tổng nạp, tổng chi đều suy ra từ đơn hàng và lịch sử nạp nên luôn khớp nhau.
 */
import { calcOrderTotal } from '@/lib/pricing'
import type {
  Announcement,
  CategorySummary,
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
import { commonNotes, platformSeeds } from './data/catalog'
import { announcementSeeds, postSeeds } from './data/content'
import { orderSeeds } from './data/orders'
import { depositSeeds } from './data/payments'
import { demoPassword, demoUser } from './data/user'

const HOUR = 3_600_000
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
    category.servers.map((server, index) => ({ ...server, categoryId: category.id, sortOrder: index + 1 })),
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

// --- Đơn hàng và nạp tiền ---

const orderCode = (id: number) => `DH${100_000 + id}`

const orders: Order[] = orderSeeds.map((seed, index) => {
  const found = findServer(seed.serverId)
  if (!found) throw new Error(`Đơn mẫu dùng server ${seed.serverId} không tồn tại`)
  const { server, category, platform } = found
  const id = orderSeeds.length - index
  const delivered = seed.delivered ?? (seed.status === 'completed' ? seed.quantity : 0)
  const price = (quantity: number) => calcOrderTotal({ rate: server.rate, quantity, minutes: seed.minutes })
  const isRefunded = seed.status === 'cancelled' || seed.status === 'error'
  return {
    id,
    code: orderCode(id),
    userId: demoUser.id,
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

export const transferContentOf = (userId: number) => `NAP${userId}`

const deposits: Deposit[] = depositSeeds.map((seed, index) => {
  const id = depositSeeds.length - index
  return {
    id,
    code: `NT${100_000 + id}`,
    userId: demoUser.id,
    bankCode: seed.bankCode,
    amount: seed.amount,
    bonus: seed.bonus ?? 0,
    status: seed.status,
    content: transferContentOf(demoUser.id),
    createdAt: hoursAgo(seed.hoursAgo),
  }
})

// --- Biến động số dư ---

type LedgerEntry = Pick<Transaction, 'type' | 'amount' | 'description' | 'refCode' | 'createdAt'>

const orderEntry = (order: Order): LedgerEntry => ({
  type: 'order',
  amount: -order.total,
  description: `${order.platform.name} - ${order.category.name}`,
  refCode: order.code,
  createdAt: order.createdAt,
})

function buildTransactions(): Transaction[] {
  const entries: LedgerEntry[] = [
    ...orders.map(orderEntry),
    ...orders
      .filter((order) => order.refunded > 0)
      .map((order): LedgerEntry => ({
        type: 'refund',
        amount: order.refunded,
        description: `Hoàn tiền đơn ${order.code}`,
        refCode: order.code,
        createdAt: order.updatedAt,
      })),
    ...deposits
      .filter((deposit) => deposit.status === 'success')
      .map((deposit): LedgerEntry => ({
        type: 'deposit',
        amount: deposit.amount + deposit.bonus,
        description: `Nạp tiền qua ${deposit.bankCode}`,
        refCode: deposit.code,
        createdAt: deposit.createdAt,
      })),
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
  /** Đơn hàng, nạp tiền và biến động số dư đều xếp từ mới đến cũ. */
  orders: Order[]
  deposits: Deposit[]
  transactions: Transaction[]
}

export const createApiKey = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

export const demoAccount: Account = {
  user: {
    ...demoUser,
    balance: transactions[0]?.balanceAfter ?? 0,
    totalDeposit: sum(deposits.filter((deposit) => deposit.status === 'success').map((deposit) => deposit.amount)),
    totalSpent: sum(orders.map((order) => order.total - order.refunded)),
    createdAt: hoursAgo(2000),
    lastLoginAt: hoursAgo(5),
  },
  password: demoPassword,
  apiKey: createApiKey(),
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
      createdAt: now,
      lastLoginAt: now,
    },
    password,
    apiKey: createApiKey(),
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

let lastOrderId = orders.length

/** Lưu đơn mới và trừ tiền. Việc kiểm tra hợp lệ nằm ở server.ts. */
export function insertOrder(
  { user, orders: ownOrders, transactions: ownTransactions }: Account,
  input: Omit<Order, 'id' | 'code' | 'userId' | 'createdAt' | 'updatedAt'>,
): Order {
  const id = ++lastOrderId
  const now = new Date().toISOString()
  const order: Order = { ...input, id, code: orderCode(id), userId: user.id, createdAt: now, updatedAt: now }
  ownOrders.unshift(order)
  user.balance -= order.total
  user.totalSpent += order.total
  ownTransactions.unshift({
    ...orderEntry(order),
    id: (ownTransactions[0]?.id ?? 0) + 1,
    userId: user.id,
    balanceAfter: user.balance,
  })
  return order
}
