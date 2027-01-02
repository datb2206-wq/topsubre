/** Phiên đăng nhập của bản demo. Mặc định đã đăng nhập sẵn bằng tài khoản demo để xem ngay. */
import { formatDateTime } from '@/lib/format'
import type { User } from '@/types'
import { MockError } from './core'
import { type Account, accounts, addLog, advanceOrders, demoAccount, refreshLock, settleDeposits } from './db'

/** Người đang dùng thử web chỉ có một địa chỉ IP. */
export const VISITOR_IP = '203.0.113.5'

const SESSION_KEY = 'mock-user-id'
const LOGGED_OUT = 'none'

export function startSession(account: Account): User {
  sessionStorage.setItem(SESSION_KEY, String(account.user.id))
  account.user.lastLoginAt = new Date().toISOString()
  addLog(account, 'login', 'Đăng nhập thành công')
  return account.user
}

export function endSession(): null {
  sessionStorage.setItem(SESSION_KEY, LOGGED_OUT)
  return null
}

/** Lời báo cho khách có tài khoản đang bị khóa, null là không khóa. */
export function lockMessage(account: Account): string | null {
  refreshLock(account)
  if (!account.lock) return null
  const { reason, until } = account.lock
  const opening = until ? `Tài khoản tự mở lại lúc ${formatDateTime(until)}.` : 'Vui lòng liên hệ hỗ trợ để được mở lại.'
  return `Tài khoản đang bị khóa. Lý do: ${reason}. ${opening}`
}

/** Tài khoản đang đăng nhập, hoặc null nếu là khách. */
export function currentAccount(): Account | null {
  const userId = sessionStorage.getItem(SESSION_KEY)
  if (userId === LOGGED_OUT) return null
  // Tài khoản mới đăng ký mất khi tải lại trang, lúc đó quay về tài khoản mẫu.
  return accounts.find(({ user }) => String(user.id) === userId) ?? demoAccount
}

export function requireAccount(): Account {
  const account = currentAccount()
  if (!account) throw new MockError(401, 'Vui lòng đăng nhập để tiếp tục')
  const message = lockMessage(account)
  if (message) throw new MockError(401, message)
  settleDeposits(account)
  advanceOrders(account)
  return account
}

/** Chỉ quản trị viên mới qua được. Cập nhật mọi tài khoản trước, để danh sách luôn là số mới nhất. */
export function requireAdmin(): Account {
  const admin = requireAccount()
  if (admin.user.role !== 'admin') throw new MockError(403, 'Bạn không có quyền thực hiện thao tác này')
  for (const account of accounts) {
    refreshLock(account)
    settleDeposits(account)
    advanceOrders(account)
  }
  return admin
}
