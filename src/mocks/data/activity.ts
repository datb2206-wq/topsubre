/** Sinh đơn hàng và hóa đơn nạp cho các khách mẫu, để trang quản trị có số liệu của nhiều ngày. */
import { LIVESTREAM_MINUTES } from '@/lib/order-rules'
import { calcOrderTotal, discountedRate } from '@/lib/pricing'
import type { AdminServer, Platform, Reaction, ServiceCategory } from '@/types'
import { type MemberSeed, memberSeeds } from './members'
import type { OrderSeed } from './orders'
import type { DepositSeed } from './payments'

export type OwnedOrderSeed = OrderSeed & { userId: number }
export type OwnedDepositSeed = DepositSeed & { userId: number }

const HOUR = 3_600_000
/** Số ngày có dữ liệu. */
const DAYS = 75
const REACTIONS: Reaction[] = ['like', 'love', 'haha', 'wow', 'care']
const DEPOSIT_AMOUNTS = [50_000, 100_000, 200_000, 300_000, 500_000, 1_000_000, 2_000_000, 5_000_000]
/** Nền tảng nào khách mua nhiều hơn. */
const PLATFORM_DEMAND: Record<string, number> = { facebook: 6, tiktok: 5, instagram: 3, youtube: 2, telegram: 2 }

/** Bộ số ngẫu nhiên có mầm cố định (mulberry32): tải lại trang vẫn ra đúng dữ liệu cũ. */
function createRandom(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32
  }
}

const random = createRandom(2026)
const randomBetween = (min: number, max: number) => min + random() * (max - min)

function pick<T>(items: readonly T[], weightOf: (item: T) => number = () => 1): T {
  let rest = random() * items.reduce((total, item) => total + weightOf(item), 0)
  for (const item of items) {
    rest -= weightOf(item)
    if (rest < 0) return item
  }
  return items[items.length - 1] as T
}

/** Làm tròn về con số người ta hay đặt, ví dụ 1.500 hay 35.000. */
function roundNicely(value: number): number {
  const step = Math.max(1, 10 ** Math.floor(Math.log10(Math.max(value, 1))) / 2)
  return Math.max(1, Math.round(value / step) * step)
}

/** Đơn càng cũ thì càng chắc đã xong. Đơn lỗi mới đây thì chưa hoàn tiền, để dành cho quản trị viên xử lý. */
function pickProgress(quantity: number, hoursAgo: number): Pick<OrderSeed, 'status' | 'delivered' | 'errorMessage' | 'isRefunded'> {
  const chance = random()
  const delivered = Math.round(quantity * randomBetween(0.05, 0.9))
  const [running, error, cancelled] = hoursAgo < 20 ? [0.6, 0.67, 0.67] : hoursAgo < 72 ? [0.1, 0.14, 0.18] : [0, 0.03, 0.07]
  if (chance < running) return { status: 'running', delivered }
  if (chance < error) {
    const isRefunded = hoursAgo >= 72
    return { status: 'error', delivered: 0, isRefunded, errorMessage: 'Link không mở được, có thể nội dung đang để riêng tư.' }
  }
  if (chance < cancelled) return { status: 'cancelled', delivered }
  return { status: 'completed' }
}

interface Catalog {
  platforms: Platform[]
  categories: ServiceCategory[]
  servers: AdminServer[]
}

export function generateActivity({ platforms, categories, servers }: Catalog, now: number) {
  const orders: OwnedOrderSeed[] = []
  const deposits: OwnedDepositSeed[] = []
  const balances = new Map<number, number>()

  const choices = servers
    .filter((server) => server.status === 'active')
    .flatMap((server) => {
      const category = categories.find((item) => item.id === server.categoryId)
      const platform = platforms.find((item) => item.id === category?.platformId)
      if (!category || !platform) return []
      const demand = (PLATFORM_DEMAND[platform.slug] ?? 0.5) * (server.tags.length > 0 ? 2 : 1)
      return [{ server, category, demand }]
    })

  function addDeposit(member: MemberSeed, needed: number, at: number) {
    const smallest = Math.max(0, DEPOSIT_AMOUNTS.findIndex((amount) => amount >= needed))
    const index = Math.min(DEPOSIT_AMOUNTS.length - 1, smallest + Math.floor(random() ** 2 * 3))
    const amount = DEPOSIT_AMOUNTS[index] ?? needed
    const methodId = amount >= 100_000 && random() < 0.1 ? 3 : random() < 0.65 ? 1 : 2
    deposits.push({ userId: member.id, methodId, amount, status: 'success', hoursAgo: (now - at) / HOUR + randomBetween(0.1, 1.4) })
    balances.set(member.id, (balances.get(member.id) ?? 0) + amount)
  }

  function addOrder(member: MemberSeed, at: number) {
    const { server, category } = pick(choices, (choice) => choice.demand)
    const hoursAgo = (now - at) / HOUR
    const rate = discountedRate(server.rate, member.discountPercent)
    const minutes = category.formType === 'livestream' ? pick(LIVESTREAM_MINUTES) : undefined
    // Phần lớn đơn vài chục nghìn, thỉnh thoảng có đơn vài trăm nghìn.
    const budget = 9000 * Math.exp(random() * 3.4)
    const wanted = roundNicely((budget * 1000) / (rate * (minutes ?? 1)))
    const max = category.formType === 'comment' ? 30 : server.max
    const quantity = Math.min(Math.max(wanted, server.min), max)
    const link = category.linkPlaceholder
      .replace(/ten[a-z]+/g, `vidu_${member.id % 97}`)
      .replaceAll('...', String(122_100_000_000_000 + Math.floor(random() * 1e9)))

    const order: OwnedOrderSeed = {
      userId: member.id,
      serverId: server.id,
      link,
      quantity,
      minutes,
      hoursAgo,
      startCount: Math.round(randomBetween(0, 3000)),
      source: member.role === 'agency' && random() < 0.7 ? 'api' : 'web',
      reaction: category.formType === 'reaction' ? pick(REACTIONS) : undefined,
      comments: category.formType === 'comment' ? Array.from({ length: quantity }, (_, index) => `Bình luận mẫu ${index + 1}`) : undefined,
      ...pickProgress(quantity, hoursAgo),
    }
    // Chưa tới giờ này trong ngày hôm nay.
    if (hoursAgo < 0.05) return

    const total = calcOrderTotal({ rate, quantity, minutes })
    if ((balances.get(member.id) ?? 0) < total) addDeposit(member, total, at)
    balances.set(member.id, (balances.get(member.id) ?? 0) - total)
    orders.push(order)
  }

  const today = new Date(now)
  for (let daysAgo = DAYS - 1; daysAgo >= 0; daysAgo--) {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysAgo)
    const isWeekend = day.getDay() === 0 || day.getDay() === 6
    const growth = 3 + 9 * (1 - daysAgo / DAYS)
    const count = Math.round(growth * randomBetween(0.7, 1.3) * (isWeekend ? 1.25 : 1))
    const members = memberSeeds.filter((seed) => seed.joinedDaysAgo > daysAgo + 1)
    const times = Array.from({ length: count }, () => day.getTime() + randomBetween(7, 23.5) * HOUR).toSorted((a, b) => a - b)
    for (const at of times) addOrder(pick(members, (seed) => seed.activity), at)
    // Thỉnh thoảng có người tạo hóa đơn rồi không chuyển tiền.
    if (random() < 0.25) {
      const hoursAgo = (now - day.getTime()) / HOUR - 10
      if (hoursAgo > 1) deposits.push({ userId: pick(members).id, methodId: 1, amount: 100_000, status: 'expired', hoursAgo })
    }
  }
  deposits.push(
    { userId: 1027, methodId: 1, amount: 300_000, status: 'pending', hoursAgo: 0.15 },
    { userId: 1043, methodId: 2, amount: 100_000, status: 'pending', hoursAgo: 0.05 },
  )

  const newestFirst = (a: { hoursAgo: number }, b: { hoursAgo: number }) => a.hoursAgo - b.hoursAgo
  return { orders: orders.toSorted(newestFirst), deposits: deposits.toSorted(newestFirst) }
}
