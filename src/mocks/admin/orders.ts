import { formatMoney } from '@/lib/format'
import type { AdminOrder, Order, Paginated, RefundOrderInput, UpdateOrderInput } from '@/types'
import { fieldError, includesAny, listItems, MockError, type MockRequest, type Route, splitTerms } from '../core'
import { accounts, byNewest, findAccount, orderCost, type OrderRecord, refundOrder, resetProgress, suppliers } from '../db'
import { logAdmin, matchedAccounts } from './helpers'

function toAdminOrder(order: OrderRecord): AdminOrder {
  const { costRate: _costRate, supplierId, ...rest } = order
  return {
    ...rest,
    username: findAccount(order.userId)?.user.username ?? '',
    cost: orderCost(order),
    supplierName: suppliers.find((supplier) => supplier.id === supplierId)?.name ?? null,
  }
}

/** Đơn lỗi mà khách chưa được hoàn đồng nào. */
export const isUnresolved = (order: Order) => order.status === 'error' && order.refunded === 0

function listOrders({ query }: MockRequest): Paginated<AdminOrder> {
  const status = query.get('status')
  const categoryId = Number(query.get('categoryId')) || null
  const ids = splitTerms(query.get('ids'))
  const orders = matchedAccounts(query)
    .flatMap((account) => account.orders)
    .filter(
      (order) =>
        (status === null || order.status === status) &&
        (query.get('isUnresolved') !== 'true' || isUnresolved(order)) &&
        (categoryId === null || order.category.id === categoryId) &&
        includesAny(String(order.id), ids),
    )
    .toSorted(byNewest)
  const page = listItems(orders, query, {
    codeOf: (order) => order.code,
    textOf: (order) => [order.code, String(order.id), order.link, order.supplierOrderId ?? '', findAccount(order.userId)?.user.username ?? ''],
  })
  return { ...page, items: page.items.map(toAdminOrder) }
}

function findOrder({ params }: MockRequest) {
  for (const account of accounts) {
    const order = account.orders.find(({ id }) => id === Number(params.id))
    if (order) return { account, order }
  }
  throw new MockError(404, 'Không tìm thấy đơn hàng')
}

function updateOrder(request: MockRequest): AdminOrder {
  const { order } = findOrder(request)
  const { status, startCount, delivered, errorMessage } = request.body as UpdateOrderInput
  if (!Number.isInteger(startCount) || startCount < 0) throw fieldError('startCount', 'Số ban đầu phải là số nguyên từ 0 trở lên')
  if (!Number.isInteger(delivered) || delivered < 0 || delivered > order.quantity) {
    throw fieldError('delivered', 'Số đã chạy phải từ 0 đến số lượng đã đặt')
  }
  if (status === 'completed' && delivered < order.quantity) throw fieldError('delivered', 'Đơn hoàn thành phải chạy đủ số lượng')
  Object.assign(order, { status, startCount, delivered, errorMessage: errorMessage.trim() || null, updatedAt: new Date().toISOString() })
  resetProgress(order)
  logAdmin(`Sửa đơn ${order.code}`)
  return toAdminOrder(order)
}

function refund(request: MockRequest): AdminOrder {
  const { account, order } = findOrder(request)
  const { amount, status, reason } = request.body as RefundOrderInput
  const left = order.total - order.refunded
  if (!Number.isInteger(amount) || amount <= 0) throw fieldError('amount', 'Vui lòng nhập số tiền hoàn')
  if (amount > left) throw fieldError('amount', `Đơn này chỉ còn hoàn được tối đa ${formatMoney(left)}`)
  if (reason.trim() === '') throw fieldError('reason', 'Vui lòng nhập lý do')
  order.status = status
  if (status === 'cancelled' || status === 'error') order.errorMessage = reason.trim()
  resetProgress(order)
  refundOrder(account, order, amount, reason.trim())
  logAdmin(`Hoàn ${formatMoney(amount)} cho đơn ${order.code} của ${account.user.username}, lý do: ${reason.trim()}`)
  return toAdminOrder(order)
}

export const orderRoutes: Route[] = [
  ['GET', '/orders', listOrders],
  ['POST', '/orders/:id', updateOrder],
  ['POST', '/orders/:id/refund', refund],
]
