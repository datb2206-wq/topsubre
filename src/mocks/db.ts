/**
 * "Cơ sở dữ liệu" trong bộ nhớ của bản demo. Tải lại trang là về dữ liệu ban đầu.
 * Số dư, tổng nạp, tổng chi đều suy ra từ đơn hàng và lịch sử nạp nên luôn khớp nhau.
 */
import { site } from '@/config/site'
import { calcDepositBonus } from '@/lib/deposit-rules'
import { formatNumber } from '@/lib/format'
import { calcOrderTotal, discountedRate } from '@/lib/pricing'
import type {
  ActivityLog,
  AdminServer,
  Announcement,
  BankTransfer,
  Banner,
  BlockedIp,
  CategorySummary,
  CreateDepositInput,
  Deposit,
  Faq,
  LogKind,
  LoginFailure,
  Order,
  Platform,
  PlatformSummary,
  Post,
  RegisterInput,
  SecuritySettings,
  ServiceCategory,
  TelegramSettings,
  Transaction,
  User,
  UserLock,
} from '@/types'
import { codeFromId } from './code'
import { generateActivity, type OwnedDepositSeed, type OwnedOrderSeed } from './data/activity'
import { commonNotes, platformSeeds } from './data/catalog'
import { announcementSeeds, banners as bannerSeeds, faqs as faqSeeds, postSeeds, terms } from './data/content'
import { type MemberSeed, memberSeeds } from './data/members'
import { orderSeeds } from './data/orders'
import {
  AUTO_PAY_SECONDS,
  depositMethods as depositMethodSeeds,
  depositNotes,
  depositPromotions,
  depositSeeds,
  INVOICE_MINUTES,
} from './data/payments'
import { type SupplierSeed, supplierSeeds } from './data/suppliers'
import { blockedIpSeeds, DEVICES, loginFailureSeeds, transferSeeds } from './data/system'
import { adminPassword, adminUser, demoPassword, demoUser } from './data/user'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const startedAt = Date.now()
const hoursAgo = (hours: number) => new Date(startedAt - hours * HOUR).toISOString()
const nowIso = () => new Date().toISOString()
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
export const byNewest = (a: { createdAt: string }, b: { createdAt: string }) => b.createdAt.localeCompare(a.createdAt)

// --- Cấu hình: những mục chỉ có một bản ---

const security: SecuritySettings = { maxLoginAttempts: 5, blockMinutes: 15, maxAccountsPerIp: 3, sessionDays: 30 }
const telegram: TelegramSettings = { hasBotToken: false, chatId: '', events: ['order-error', 'transfer-unmatched', 'supplier-low'] }

export const config = { site: { ...site }, commonNotes, depositNotes, promotions: depositPromotions, terms, security, telegram }

// --- Nguồn API và danh mục dịch vụ ---

export interface SupplierRecord extends Omit<SupplierSeed, 'checkedMinutesAgo'> {
  checkedAt: string
}

export const suppliers: SupplierRecord[] = supplierSeeds.map(({ checkedMinutesAgo, ...seed }) => ({
  ...seed,
  checkedAt: hoursAgo(checkedMinutesAgo / 60),
}))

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
    notes: category.notes ?? [],
    sortOrder: index + 1,
    isActive: true,
  })),
)

/** Giá vốn và nguồn của server mẫu suy ra từ ID, khỏi phải ghi tay từng cái. Dịch vụ bình luận thì làm bằng tay. */
export const servers: AdminServer[] = platformSeeds.flatMap((platform) =>
  platform.categories.flatMap((category) =>
    category.servers.map((server, index) => {
      const isManual = category.formType === 'comment'
      const supplierId = server.status === 'active' ? (server.id % 2) + 1 : 3
      return {
        ...server,
        code: `${category.codePrefix}${index + 1}`,
        categoryId: category.id,
        sortOrder: index + 1,
        cost: Math.round(server.rate * (0.55 + ((server.id * 37) % 21) / 100)),
        supplierId: isManual ? null : supplierId,
        supplierServiceId: isManual ? '' : String(3000 + (server.id % 997)),
      }
    }),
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

/** Đơn hàng kèm những thông tin khách không được thấy. */
export interface OrderRecord extends Order {
  /** Giá vốn lúc đặt, VNĐ cho 1.000 đơn vị. */
  costRate: number
  supplierId: number | null
  supplierOrderId: string | null
}

/** Nguồn chỉ tính tiền phần đã chạy nếu đơn hủy hoặc lỗi. */
export function orderCost({ costRate, quantity, delivered, minutes, status }: OrderRecord): number {
  const isStopped = status === 'cancelled' || status === 'error'
  return calcOrderTotal({ rate: costRate, quantity: isStopped ? delivered : quantity, minutes })
}

const discounts = new Map(memberSeeds.map((seed) => [seed.id, seed.discountPercent]))

/** `seeds` xếp từ mới đến cũ, đơn mới nhất nhận `lastId`. */
function buildOrders(seeds: OwnedOrderSeed[], lastId: number): OrderRecord[] {
  return seeds.map((seed, index) => {
    const found = findServer(seed.serverId)
    if (!found) throw new Error(`Đơn mẫu dùng server ${seed.serverId} không tồn tại`)
    const { server, category, platform } = found
    const id = lastId - index
    const delivered = seed.delivered ?? (seed.status === 'completed' ? seed.quantity : 0)
    const rate = discountedRate(server.rate, discounts.get(seed.userId) ?? 0)
    const price = (quantity: number) => calcOrderTotal({ rate, quantity, minutes: seed.minutes })
    const isRefunded = (seed.status === 'cancelled' || seed.status === 'error') && seed.isRefunded !== false
    return {
      id,
      code: codeFromId(id),
      userId: seed.userId,
      source: seed.source ?? 'web',
      platform: summarizePlatform(platform),
      category: summarizeCategory(category),
      server: { id: server.id, name: server.name },
      link: seed.link,
      quantity: seed.quantity,
      startCount: seed.startCount,
      delivered,
      rate,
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
      costRate: server.cost,
      supplierId: server.supplierId,
      supplierOrderId: server.supplierId === null ? null : String(7_000_000 + id),
    }
  })
}

// --- Nạp tiền ---

export const depositMethods = depositMethodSeeds

/** Hóa đơn mới luôn ở trạng thái chờ thanh toán. */
function buildDeposit(id: number, userId: number, { methodId, amount }: CreateDepositInput, createdAt: string): Deposit {
  const method = depositMethods.find((item) => item.id === methodId)
  if (!method) throw new Error(`Không có cách nạp tiền ${methodId}`)
  return {
    id,
    code: `NAP${codeFromId(id)}`,
    userId,
    method: { id: method.id, type: method.type, name: method.name },
    amount,
    bonus: calcDepositBonus(amount, config.promotions),
    status: 'pending',
    createdAt,
    expiresAt: new Date(Date.parse(createdAt) + INVOICE_MINUTES * MINUTE).toISOString(),
    paidAt: null,
  }
}

/** `seeds` xếp từ mới đến cũ, hóa đơn mới nhất nhận `lastId`. */
function buildDeposits(seeds: OwnedDepositSeed[], lastId: number): Deposit[] {
  return seeds.map((seed, index) => {
    const deposit = buildDeposit(lastId - index, seed.userId, seed, hoursAgo(seed.hoursAgo))
    const paidAt = seed.status === 'success' ? new Date(Date.parse(deposit.createdAt) + 2 * MINUTE).toISOString() : null
    return { ...deposit, status: seed.status, paidAt }
  })
}

// --- Biến động số dư ---

type LedgerEntry = Pick<Transaction, 'type' | 'amount' | 'description' | 'refCode' | 'createdAt'>

const orderEntry = (order: Order): LedgerEntry => ({
  type: 'order',
  amount: -order.total,
  description: `Mua mã đơn: ${order.code} - Mua ${formatNumber(order.quantity)} ${order.category.name} ${order.platform.name} cho ${order.link}`,
  refCode: order.code,
  createdAt: order.createdAt,
})

const refundEntry = (order: Order, amount: number, reason: string, createdAt: string): LedgerEntry => ({
  type: 'refund',
  amount,
  description: `Hoàn tiền mã đơn: ${order.code}, ${reason}`,
  refCode: order.code,
  createdAt,
})

const depositEntry = (deposit: Deposit): LedgerEntry => ({
  type: 'deposit',
  amount: deposit.amount + deposit.bonus,
  description: `Nạp tiền qua ${deposit.method.name}, hóa đơn ${deposit.code}`,
  refCode: deposit.code,
  createdAt: deposit.paidAt ?? deposit.createdAt,
})

let lastTransactionId = 0

function buildTransactions(userId: number, orders: Order[], deposits: Deposit[]): Transaction[] {
  const entries: LedgerEntry[] = [
    ...orders.map(orderEntry),
    ...orders.filter((order) => order.refunded > 0).map((order) => refundEntry(order, order.refunded, 'phần chưa chạy', order.updatedAt)),
    ...deposits.filter((deposit) => deposit.status === 'success').map(depositEntry),
  ].toSorted((a, b) => a.createdAt.localeCompare(b.createdAt))

  let balance = 0
  return entries
    .map((entry): Transaction => {
      balance += entry.amount
      return { ...entry, id: ++lastTransactionId, userId, balanceAfter: balance }
    })
    .toReversed()
}

// --- Tài khoản ---

export interface Account {
  user: User
  password: string
  apiKey: string
  telegramUsername: string | null
  /** Khóa của ứng dụng xác thực, có từ lúc bắt đầu cài bảo mật 2 lớp. */
  twoFactorSecret: string | null
  lock: UserLock | null
  /** Ghi chú của quản trị viên, khách không thấy. */
  note: string
  ip: string
  /** Đơn hàng, nạp tiền và biến động số dư đều xếp từ mới đến cũ. */
  orders: OrderRecord[]
  deposits: Deposit[]
  transactions: Transaction[]
}

export const createApiKey = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, '0')).join('')

type Profile = Omit<User, 'balance' | 'totalDeposit' | 'totalSpent' | 'hasTwoFactor'>

/** Địa chỉ trong dải dành riêng cho tài liệu, không thuộc về ai. */
const ipOf = (userId: number) => `203.0.113.${(userId * 7) % 250}`

function buildAccount(profile: Profile, password: string, orders: OrderRecord[] = [], deposits: Deposit[] = []): Account {
  const transactions = buildTransactions(profile.id, orders, deposits)
  return {
    user: {
      ...profile,
      balance: transactions[0]?.balanceAfter ?? 0,
      totalDeposit: sum(deposits.filter((deposit) => deposit.status === 'success').map((deposit) => deposit.amount)),
      totalSpent: sum(orders.map((order) => order.total - order.refunded)),
      hasTwoFactor: false,
    },
    password,
    apiKey: createApiKey(),
    telegramUsername: null,
    twoFactorSecret: null,
    lock: null,
    note: '',
    ip: ipOf(profile.id),
    orders,
    deposits,
    transactions,
  }
}

/** ID của dữ liệu mẫu đặt thành từng dải, để đơn và hóa đơn của tài khoản demo luôn giữ nguyên mã. */
let lastOrderId = 100_000 + orderSeeds.length
let lastDepositId = 500_000 + depositSeeds.length

export const demoAccount = buildAccount(
  { ...demoUser, discountPercent: 0, createdAt: hoursAgo(2400), lastLoginAt: hoursAgo(5) },
  demoPassword,
  buildOrders(orderSeeds.map((seed) => ({ ...seed, userId: demoUser.id })), lastOrderId),
  buildDeposits(depositSeeds.map((seed) => ({ ...seed, userId: demoUser.id })), lastDepositId),
)

const adminAccount = buildAccount({ ...adminUser, discountPercent: 0, createdAt: hoursAgo(9000), lastLoginAt: hoursAgo(26) }, adminPassword)

const activity = generateActivity({ platforms, categories, servers }, startedAt)
const memberOrders = buildOrders(activity.orders, 100_000)
const memberDeposits = buildDeposits(activity.deposits, 500_000)

function buildMember({ id, username, fullName, phone, role, discountPercent, joinedDaysAgo, note = '', lock }: MemberSeed): Account {
  const orders = memberOrders.filter((order) => order.userId === id)
  const account = buildAccount(
    {
      id,
      username,
      fullName,
      email: `${username}@example.com`,
      phone,
      role,
      discountPercent,
      status: lock ? 'locked' : 'active',
      createdAt: hoursAgo(joinedDaysAgo * 24),
      lastLoginAt: orders[0]?.createdAt ?? hoursAgo(joinedDaysAgo * 20),
    },
    demoPassword,
    orders,
    memberDeposits.filter((deposit) => deposit.userId === id),
  )
  const until = lock?.hours ? new Date(startedAt + lock.hours * HOUR).toISOString() : null
  return { ...account, note, lock: lock ? { reason: lock.reason, until } : null }
}

export const accounts: Account[] = [adminAccount, ...memberSeeds.map(buildMember), demoAccount]

export const findAccount = (userId: number) => accounts.find(({ user }) => user.id === userId)

/** Tìm theo tên tài khoản hoặc email, không phân biệt hoa thường. */
export function findAccountByName(name: string) {
  const key = name.trim().toLowerCase()
  return accounts.find(({ user }) => user.username === key || user.email === key)
}

/** Tài khoản mới đăng ký: số dư 0 và chưa có dữ liệu gì. */
export function createAccount({ username, email, password }: Omit<RegisterInput, 'remember'>): Account {
  const now = nowIso()
  const account = buildAccount(
    {
      id: Math.max(...accounts.map(({ user }) => user.id)) + 1,
      username,
      fullName: username,
      email,
      phone: '',
      role: 'member',
      status: 'active',
      discountPercent: 0,
      createdAt: now,
      lastLoginAt: now,
    },
    password,
  )
  accounts.push(account)
  return account
}

export function lockAccount(account: Account, lock: UserLock) {
  account.lock = lock
  account.user.status = 'locked'
}

export function unlockAccount(account: Account) {
  account.lock = null
  account.user.status = 'active'
}

/** Khóa có thời hạn thì hết giờ là tự mở. */
export function refreshLock(account: Account) {
  const until = account.lock?.until
  if (until && Date.parse(until) <= Date.now()) unlockAccount(account)
}

// --- Nội dung ---

export const announcements: Announcement[] = announcementSeeds.map(({ hoursAgo: hours, ...seed }) => ({
  ...seed,
  createdAt: hoursAgo(hours),
}))

export const posts: Post[] = postSeeds.map(({ hoursAgo: hours, ...seed }) => ({ ...seed, createdAt: hoursAgo(hours) }))

export const faqs: Faq[] = [...faqSeeds]
export const banners: Banner[] = [...bannerSeeds]

// --- Tiền vào tài khoản ngân hàng ---

let lastTransferId = 0

/** Mã giao dịch kiểu ngân hàng, chỉ để nhìn cho giống. */
const bankReference = (id: number) => `FT27${String(id * 48_271).padStart(9, '0').slice(-9)}`

function buildTransfer(input: Omit<BankTransfer, 'id' | 'reference'>): BankTransfer {
  const id = ++lastTransferId
  return { ...input, id, reference: bankReference(id) }
}

const usernameOf = (userId: number) => findAccount(userId)?.user.username ?? ''

const matchedTransfer = (deposit: Deposit) =>
  buildTransfer({
    methodName: deposit.method.name,
    amount: deposit.amount,
    content: `${deposit.code} chuyen tien`,
    status: 'matched',
    deposit: { code: deposit.code, username: usernameOf(deposit.userId) },
    createdAt: deposit.paidAt ?? deposit.createdAt,
  })

const isBankPaid = (deposit: Deposit) => deposit.status === 'success' && deposit.method.type === 'bank'

/** Xếp từ mới đến cũ. */
export const transfers: BankTransfer[] = [
  ...accounts.flatMap((account) => account.deposits.filter(isBankPaid)).map(matchedTransfer),
  ...transferSeeds.map(({ hoursAgo: hours, ...seed }) => buildTransfer({ ...seed, deposit: null, createdAt: hoursAgo(hours) })),
].toSorted(byNewest)

// --- Nhật ký và bảo mật ---

export const blockedIps: BlockedIp[] = blockedIpSeeds.map(({ hoursAgo: hours, ...seed }, index) => ({
  ...seed,
  id: index + 1,
  until: null,
  createdAt: hoursAgo(hours),
}))

export const loginFailures: LoginFailure[] = loginFailureSeeds.map(({ hoursAgo: hours, ...seed }) => ({ ...seed, lastAt: hoursAgo(hours) }))

let lastLogId = 0
/** Chỉ dựng lại nhật ký của từng này ngày gần đây. */
const LOG_HOURS = 24 * 14

function buildLog({ user, ip }: Account, kind: LogKind, content: string, createdAt: string): ActivityLog {
  const device = DEVICES[user.id % DEVICES.length] ?? ''
  return { id: ++lastLogId, userId: user.id, username: user.username, kind, content, ip, device, createdAt }
}

/** Xếp từ mới đến cũ. */
export const logs: ActivityLog[] = accounts
  .flatMap((account) => [
    ...account.orders.map((order) =>
      buildLog(account, 'order', `Đặt đơn ${order.code}, ${order.category.name} ${order.platform.name}, số lượng ${formatNumber(order.quantity)}`, order.createdAt),
    ),
    ...account.deposits
      .filter((deposit) => deposit.status === 'success')
      .map((deposit) => buildLog(account, 'money', `Nạp ${formatNumber(deposit.amount)} VNĐ, hóa đơn ${deposit.code}`, deposit.paidAt ?? deposit.createdAt)),
    buildLog(account, 'login', 'Đăng nhập thành công', account.user.lastLoginAt),
  ])
  .filter((log) => log.createdAt > hoursAgo(LOG_HOURS))
  .toSorted(byNewest)

export function addLog(account: Account, kind: LogKind, content: string) {
  logs.unshift(buildLog(account, kind, content, nowIso()))
}

// --- Thao tác làm đổi số dư ---

/** Ghi một dòng biến động và cập nhật số dư. */
function addTransaction({ user, transactions }: Account, entry: LedgerEntry) {
  user.balance += entry.amount
  transactions.unshift({ ...entry, id: ++lastTransactionId, userId: user.id, balanceAfter: user.balance })
}

type NewOrder = Omit<OrderRecord, 'id' | 'code' | 'userId' | 'source' | 'createdAt' | 'updatedAt' | 'supplierOrderId'>

/** Lưu đơn mới và trừ tiền. Việc kiểm tra hợp lệ nằm ở server.ts. */
export function insertOrder(account: Account, input: NewOrder): OrderRecord {
  const id = ++lastOrderId
  const now = nowIso()
  const order: OrderRecord = {
    ...input,
    id,
    code: codeFromId(id),
    userId: account.user.id,
    source: 'web',
    createdAt: now,
    updatedAt: now,
    supplierOrderId: input.supplierId === null ? null : String(7_000_000 + id),
  }
  account.orders.unshift(order)
  account.user.totalSpent += order.total
  addTransaction(account, orderEntry(order))
  addLog(account, 'order', `Đặt đơn ${order.code}, ${order.category.name} ${order.platform.name}, số lượng ${formatNumber(order.quantity)}`)
  return order
}

export function refundOrder(account: Account, order: OrderRecord, amount: number, reason: string) {
  order.refunded += amount
  order.updatedAt = nowIso()
  account.user.totalSpent -= amount
  addTransaction(account, refundEntry(order, amount, reason, order.updatedAt))
}

/** Một đơn chạy từ đầu tới cuối mất chừng này, để bản dùng thử thấy được tiến độ nhích lên. */
const ORDER_RUN_MS = 30 * MINUTE

/** Mốc bắt đầu tính tiến độ của từng đơn, theo id đơn. */
const runStarts = new Map<number, { at: number; delivered: number }>()

/** Quản trị viên vừa sửa số đã chạy thì tính tiếp từ số mới. */
export const resetProgress = (order: OrderRecord) => runStarts.delete(order.id)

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
  const deposit = buildDeposit(++lastDepositId, account.user.id, input, nowIso())
  account.deposits.unshift(deposit)
  return deposit
}

/** Bản dùng thử không có tiền thật vào, nên hẹn giờ để hóa đơn tự hoàn tất. */
export function schedulePayment(deposit: Deposit) {
  autoPayAt.set(deposit.id, Date.now() + AUTO_PAY_SECONDS * 1000)
}

/** Cộng tiền cho hóa đơn theo số thực nhận. */
export function payDeposit(account: Account, deposit: Deposit, amount = deposit.amount) {
  deposit.amount = amount
  deposit.bonus = calcDepositBonus(amount, config.promotions)
  deposit.status = 'success'
  deposit.paidAt = nowIso()
  account.user.totalDeposit += amount
  addTransaction(account, depositEntry(deposit))
  addLog(account, 'money', `Nạp ${formatNumber(amount)} VNĐ, hóa đơn ${deposit.code}`)
}

/** Cập nhật các hóa đơn đang chờ: tiền đã vào thì cộng số dư, quá giờ thì cho hết hạn. */
export function settleDeposits(account: Account) {
  const now = Date.now()
  for (const deposit of account.deposits) {
    if (deposit.status !== 'pending') continue
    if (now >= (autoPayAt.get(deposit.id) ?? Infinity)) {
      payDeposit(account, deposit)
      if (isBankPaid(deposit)) transfers.unshift(matchedTransfer(deposit))
    } else if (now >= Date.parse(deposit.expiresAt)) {
      deposit.status = 'expired'
    }
  }
}

let lastAdjustmentId = 700_000

/** Cộng hoặc trừ tiền bằng tay. `amount` âm là trừ. */
export function adjustBalance(account: Account, amount: number, description: string) {
  const refCode = `DC${codeFromId(++lastAdjustmentId)}`
  addTransaction(account, { type: 'adjust', amount, description, refCode, createdAt: nowIso() })
}
