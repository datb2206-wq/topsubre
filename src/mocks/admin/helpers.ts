import { fieldError, MockError, type MockRequest } from '../core'
import { type Account, accounts, addLog } from '../db'
import { currentAccount } from '../session'

/** Ghi nhật ký việc quản trị viên vừa làm. */
export function logAdmin(content: string) {
  const admin = currentAccount()
  if (admin) addLog(admin, 'admin', content)
}

/** Báo lỗi ở ô đầu tiên chưa hợp lệ. Nhận kết quả của các hàm trong lib/admin-rules. */
export function requireValid(errors: Record<string, string | null>) {
  for (const [field, message] of Object.entries(errors)) {
    if (message) throw fieldError(field, message)
  }
}

/** Những tài khoản khớp bộ lọc `userId` và `username` trên danh sách. */
export function matchedAccounts(query: URLSearchParams): Account[] {
  const userId = Number(query.get('userId')) || null
  const name = (query.get('username') ?? '').trim().toLowerCase()
  return accounts.filter(({ user }) => (userId === null || user.id === userId) && user.username.includes(name))
}

/** Tìm mục có id nằm trên đường dẫn. `name` là tên của mục đó để báo lỗi, ví dụ "nền tảng". */
export function findById<T extends { id: number }>(items: T[], { params }: MockRequest, name: string): T {
  const item = items.find(({ id }) => id === Number(params.id))
  if (!item) throw new MockError(404, `Không tìm thấy ${name}`)
  return item
}

export const nextId = (items: Array<{ id: number }>) => Math.max(0, ...items.map(({ id }) => id)) + 1

/** Xóa một mục khỏi danh sách. */
export function removeItem<T>(items: T[], item: T) {
  items.splice(items.indexOf(item), 1)
}

/** Đổi chỗ với mục đứng ngay trước hoặc ngay sau, trong nhóm các mục cùng cấp. */
export function moveItem<T extends { sortOrder: number }>(siblings: T[], item: T, direction: 'up' | 'down') {
  const sorted = siblings.toSorted((a, b) => a.sortOrder - b.sortOrder)
  const neighbor = sorted[sorted.indexOf(item) + (direction === 'up' ? -1 : 1)]
  if (!neighbor) return
  const { sortOrder } = item
  item.sortOrder = neighbor.sortOrder
  neighbor.sortOrder = sortOrder
}
