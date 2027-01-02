import type { AdminOverview, AdminReport, DayStats, PeriodStats, RankedCustomer, RankedService } from '@/types'
import type { MockRequest, Route } from '../core'
import { accounts, findAccount, orderCost, type OrderRecord, servers, suppliers, transfers } from '../db'
import { isUnresolved } from './orders'

const TOP_COUNT = 5

const allOrders = () => accounts.flatMap((account) => account.orders)
const allDeposits = () => accounts.flatMap((account) => account.deposits)

const revenueOf = (order: OrderRecord) => order.total - order.refunded
const profitOf = (order: OrderRecord) => revenueOf(order) - orderCost(order)
const sumOf = <T>(items: T[], valueOf: (item: T) => number) => items.reduce((total, item) => total + valueOf(item), 0)

function groupBy<T, K>(items: T[], keyOf: (item: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>()
  for (const item of items) {
    const key = keyOf(item)
    const group = groups.get(key)
    if (group) group.push(item)
    else groups.set(key, [item])
  }
  return groups
}

/** Đầu ngày, lệch `offset` ngày so với `date`. */
const startOfDay = (date: Date, offset = 0) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset)

function statsSince(start: Date | null): PeriodStats {
  const from = start?.toISOString() ?? ''
  const orders = allOrders().filter((order) => order.createdAt >= from)
  return {
    newUsers: accounts.filter(({ user }) => user.role !== 'admin' && user.createdAt >= from).length,
    orders: orders.length,
    revenue: sumOf(orders, revenueOf),
    profit: sumOf(orders, profitOf),
  }
}

function overview(): AdminOverview {
  const now = new Date()
  return {
    periods: {
      today: statsSince(startOfDay(now)),
      // Tuần bắt đầu từ thứ hai.
      week: statsSince(startOfDay(now, -((now.getDay() + 6) % 7))),
      month: statsSince(new Date(now.getFullYear(), now.getMonth(), 1)),
      all: statsSince(null),
    },
    todo: {
      errorOrders: allOrders().filter(isUnresolved).length,
      pendingDeposits: allDeposits().filter((deposit) => deposit.status === 'pending').length,
      unmatchedTransfers: transfers.filter((transfer) => transfer.status === 'unmatched').length,
      lowSuppliers: suppliers.filter((supplier) => supplier.isActive && (supplier.lastError !== null || supplier.balance < supplier.lowBalance)).length,
      maintenanceServers: servers.filter((server) => server.status === 'maintenance').length,
    },
  }
}

/** Gom đơn theo `keyOf`, xếp nhóm có doanh thu cao nhất lên đầu. */
function rank(orders: OrderRecord[], keyOf: (order: OrderRecord) => number) {
  return [...groupBy(orders, keyOf)]
    .map(([id, items]) => ({ id, first: items[0] as OrderRecord, orders: items.length, revenue: sumOf(items, revenueOf) }))
    .toSorted((a, b) => b.revenue - a.revenue)
    .slice(0, TOP_COUNT)
}

function report({ query }: MockRequest): AdminReport {
  const from = query.get('from') ?? startOfDay(new Date(), -29).toISOString()
  const to = query.get('to') ?? new Date().toISOString()
  const isInRange = (iso: string) => iso >= from && iso < to
  const orders = allOrders().filter((order) => isInRange(order.createdAt))
  const deposits = allDeposits().filter((deposit) => deposit.paidAt !== null && isInRange(deposit.paidAt))

  const dayKey = (iso: string) => startOfDay(new Date(iso)).toISOString()
  const ordersByDay = groupBy(orders, (order) => dayKey(order.createdAt))
  const depositsByDay = groupBy(deposits, (deposit) => dayKey(deposit.paidAt ?? ''))
  const days: DayStats[] = []
  for (let day = startOfDay(new Date(from)); day.toISOString() < to; day = startOfDay(day, 1)) {
    const date = day.toISOString()
    const dayOrders = ordersByDay.get(date) ?? []
    days.push({
      date,
      orders: dayOrders.length,
      revenue: sumOf(dayOrders, revenueOf),
      profit: sumOf(dayOrders, profitOf),
      deposits: sumOf(depositsByDay.get(date) ?? [], (deposit) => deposit.amount),
    })
  }

  return {
    days,
    topServices: rank(orders, (order) => order.category.id).map(
      ({ id, first, ...totals }): RankedService => ({ ...totals, categoryId: id, name: first.category.name, platformSlug: first.platform.slug }),
    ),
    topCustomers: rank(orders, (order) => order.userId).map(
      ({ id, first: _first, ...totals }): RankedCustomer => ({ ...totals, userId: id, username: findAccount(id)?.user.username ?? '' }),
    ),
  }
}

export const overviewRoutes: Route[] = [
  ['GET', '/overview', overview],
  ['GET', '/reports', report],
]
