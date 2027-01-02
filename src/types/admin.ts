/** Kiểu dữ liệu chỉ dùng trong khu quản trị. Các API của khách không được trả về những trường thêm ở đây. */
import type { ListQuery } from './api.ts'
import type { Banner, Faq, Post } from './content.ts'
import type { Order, OrderQuery, OrderStatus } from './order.ts'
import type { Deposit, DepositMethod, DepositPromotion, DepositQuery, ReceivingAccount, Transaction, TransactionType } from './payment.ts'
import type { Platform, ServiceCategory, ServiceNote, ServiceServer } from './service.ts'
import type { SiteSettings } from './site.ts'
import type { User, UserRole, UserStatus } from './user.ts'

// --- Tổng quan ---

export type StatPeriod = 'today' | 'week' | 'month' | 'all'

export interface PeriodStats {
  newUsers: number
  orders: number
  /** Tiền khách trả cho đơn hàng, đã trừ phần hoàn. */
  revenue: number
  /** Doanh thu trừ giá vốn. */
  profit: number
}

export interface AdminOverview {
  periods: Record<StatPeriod, PeriodStats>
  /** Số việc đang chờ quản trị viên xử lý. */
  todo: {
    errorOrders: number
    pendingDeposits: number
    unmatchedTransfers: number
    lowSuppliers: number
    maintenanceServers: number
  }
}

export interface DayStats {
  /** Đầu ngày, theo giờ Việt Nam. */
  date: string
  orders: number
  revenue: number
  profit: number
  /** Tiền khách nạp, chưa tính khuyến mãi. */
  deposits: number
}

export interface RankedService {
  categoryId: number
  name: string
  platformSlug: string
  orders: number
  revenue: number
}

export interface RankedCustomer {
  userId: number
  username: string
  orders: number
  revenue: number
}

export interface AdminReport {
  /** Mỗi ngày một dòng, từ cũ đến mới, ngày không có đơn vẫn có dòng. */
  days: DayStats[]
  topServices: RankedService[]
  topCustomers: RankedCustomer[]
}

// --- Đơn hàng ---

export interface AdminOrder extends Order {
  username: string
  /** Tiền trả cho nguồn, VNĐ. */
  cost: number
  /** null là đơn xử lý bằng tay. */
  supplierName: string | null
  /** Mã đơn bên nguồn. */
  supplierOrderId: string | null
}

export interface AdminOrderQuery extends OrderQuery {
  /** Chỉ lấy đơn lỗi chưa hoàn tiền. */
  isUnresolved?: boolean
  userId?: number
  username?: string
}

export interface UpdateOrderInput {
  status: OrderStatus
  startCount: number
  delivered: number
  /** Lý do khách thấy khi đơn lỗi, để trống nếu không có. */
  errorMessage: string
}

export interface RefundOrderInput {
  amount: number
  /** Trạng thái của đơn sau khi hoàn tiền. */
  status: OrderStatus
  reason: string
}

// --- Dịch vụ ---

export interface AdminServer extends ServiceServer {
  /** Giá vốn, VNĐ cho 1.000 đơn vị. */
  cost: number
  /** Nguồn chạy đơn của server này, null là xử lý bằng tay. */
  supplierId: number | null
  /** Mã dịch vụ bên nguồn. */
  supplierServiceId: string
}

export interface AdminCatalog {
  platforms: Platform[]
  /** `notes` chỉ gồm lưu ý riêng của từng danh mục. */
  categories: ServiceCategory[]
  servers: AdminServer[]
  /** Lưu ý hiện ở mọi dịch vụ, đứng trước lưu ý riêng. */
  commonNotes: ServiceNote[]
}

export type PlatformInput = Omit<Platform, 'id' | 'sortOrder'>
export type CategoryInput = Omit<ServiceCategory, 'id' | 'sortOrder'>
export type ServerInput = Omit<AdminServer, 'id' | 'sortOrder'>

export interface MoveInput {
  direction: 'up' | 'down'
}

export interface BulkPriceInput {
  /** Không gửi nền tảng hay danh mục thì áp dụng cho mọi server. */
  platformId?: number
  categoryId?: number
  /** percent: tăng hoặc giảm giá bán hiện tại. margin: giá bán bằng giá vốn cộng lãi. */
  mode: 'percent' | 'margin'
  /** Phần trăm. Số âm là giảm giá. */
  value: number
}

// --- Nguồn API ---

export interface Supplier {
  id: number
  name: string
  apiUrl: string
  /** Vài ký tự cuối của khóa. Khóa đầy đủ không bao giờ gửi về trình duyệt. */
  apiKeyHint: string
  /** Loại tiền bên nguồn dùng. Mọi số tiền ở đây đã đổi ra VNĐ. */
  currency: 'VND' | 'USD'
  balance: number
  /** Số dư xuống dưới mức này thì cảnh báo. */
  lowBalance: number
  /** Lãi cộng thêm vào giá vốn khi lấy dịch vụ từ nguồn về. */
  markupPercent: number
  isActive: boolean
  /** Lỗi của lần kết nối gần nhất, null là bình thường. */
  lastError: string | null
  checkedAt: string
  /** Số server đang lấy từ nguồn này. */
  serverCount: number
}

export interface SupplierInput extends Pick<Supplier, 'name' | 'apiUrl' | 'currency' | 'lowBalance' | 'markupPercent' | 'isActive'> {
  /** Để trống khi sửa là giữ khóa cũ. */
  apiKey: string
}

/** Một dịch vụ bên nguồn, chưa chắc đã có trên web. */
export interface SupplierService {
  id: string
  name: string
  category: string
  /** VNĐ cho 1.000 đơn vị. */
  cost: number
  min: number
  max: number
  hasRefill: boolean
  /** Server trên web đang dùng dịch vụ này, null là chưa thêm. */
  serverId: number | null
}

// --- Thành viên ---

export interface UserLock {
  reason: string
  /** Giờ tự mở khóa, null là khóa đến khi mở bằng tay. */
  until: string | null
}

export interface AdminUser extends User {
  orderCount: number
  lock: UserLock | null
  /** Ghi chú nội bộ, khách không thấy. */
  note: string
  lastIp: string
  telegramUsername: string | null
}

export type UserSort = 'newest' | 'oldest' | 'balance' | 'deposit' | 'spent'

export interface AdminUserQuery extends Omit<ListQuery, 'sort'> {
  role?: UserRole
  status?: UserStatus
  sort?: UserSort
}

export interface CreateUserInput {
  username: string
  email: string
  password: string
}

export type UpdateUserInput = Pick<AdminUser, 'fullName' | 'email' | 'phone' | 'role' | 'discountPercent' | 'note'>

export interface AdjustBalanceInput {
  /** deposit: cộng tiền và tính vào tổng nạp. refund: cộng tiền, không tính vào tổng nạp. withdraw: trừ tiền. */
  kind: 'deposit' | 'refund' | 'withdraw'
  amount: number
  reason: string
}

export interface LockUserInput {
  /** null là khóa đến khi mở bằng tay. */
  hours: number | null
  reason: string
}

// --- Tiền ---

export interface AdminDeposit extends Deposit {
  username: string
}

export interface AdminDepositQuery extends DepositQuery {
  methodId?: number
  userId?: number
  username?: string
}

export interface ApproveDepositInput {
  /** Số tiền thực nhận, có thể khác số ghi trên hóa đơn. */
  amount: number
}

/** matched: đã cộng cho khách. unmatched: chưa biết của ai. ignored: không phải tiền khách nạp. */
export type TransferStatus = 'matched' | 'unmatched' | 'ignored'

/** Một khoản tiền vào tài khoản ngân hàng của web. */
export interface BankTransfer {
  id: number
  /** Mã giao dịch của ngân hàng. */
  reference: string
  methodName: string
  amount: number
  /** Nội dung chuyển khoản. */
  content: string
  status: TransferStatus
  /** Hóa đơn đã được cộng tiền từ khoản này. */
  deposit: { code: string; username: string } | null
  createdAt: string
}

export interface TransferQuery extends ListQuery {
  status?: TransferStatus
}

export interface AssignTransferInput {
  /** Mã hóa đơn hoặc tên tài khoản của người nhận tiền. */
  target: string
}

export interface AdminTransaction extends Transaction {
  username: string
}

export interface AdminTransactionQuery extends ListQuery {
  type?: TransactionType
  userId?: number
  username?: string
}

export interface AdminDepositMethod extends DepositMethod {
  isActive: boolean
  account: ReceivingAccount
}

export type DepositMethodInput = Omit<AdminDepositMethod, 'id'>

export interface PaymentConfig {
  methods: AdminDepositMethod[]
  promotions: DepositPromotion[]
  notes: string[]
}

// --- Nội dung ---

export interface AnnouncementInput {
  title: string
  content: string
  isPopup: boolean
}

export type PostInput = Omit<Post, 'id' | 'createdAt'>
export type FaqInput = Omit<Faq, 'id'>
export type BannerInput = Omit<Banner, 'id'>

export interface UploadInput {
  fileName: string
  /** Ảnh dạng data:image/...;base64,... */
  dataUrl: string
}

export interface UploadResult {
  url: string
}

// --- Hệ thống ---

export type LogKind = 'login' | 'order' | 'money' | 'account' | 'admin'

export interface ActivityLog {
  id: number
  userId: number
  username: string
  kind: LogKind
  content: string
  ip: string
  device: string
  createdAt: string
}

export interface ActivityLogQuery extends ListQuery {
  kind?: LogKind
  userId?: number
  username?: string
}

export interface SecuritySettings {
  /** Nhập sai mật khẩu chừng này lần liên tiếp thì chặn địa chỉ IP đó. */
  maxLoginAttempts: number
  blockMinutes: number
  /** 0 là không giới hạn. */
  maxAccountsPerIp: number
  /** Đăng nhập một lần dùng được bao nhiêu ngày. */
  sessionDays: number
}

export interface BlockedIp {
  id: number
  ip: string
  reason: string
  /** null là chặn đến khi gỡ bằng tay. */
  until: string | null
  createdAt: string
}

export interface BlockIpInput {
  ip: string
  reason: string
  hours: number | null
}

/** Một địa chỉ IP nhập sai mật khẩu trong 24 giờ qua. */
export interface LoginFailure {
  ip: string
  /** Những tên tài khoản đã thử. */
  usernames: string[]
  count: number
  lastAt: string
}

export interface SecurityOverview {
  settings: SecuritySettings
  blockedIps: BlockedIp[]
  failures: LoginFailure[]
  /** Quản trị viên chưa bật bảo mật 2 lớp. */
  unprotectedAdmins: string[]
  lockedUsers: number
}

export type TelegramEvent = 'order-error' | 'transfer-unmatched' | 'supplier-low' | 'balance-adjusted' | 'admin-login'

export interface TelegramSettings {
  /** Đã lưu token của bot hay chưa. Token không bao giờ gửi về trình duyệt. */
  hasBotToken: boolean
  chatId: string
  events: TelegramEvent[]
}

export interface TelegramSettingsInput extends Omit<TelegramSettings, 'hasBotToken'> {
  /** Để trống là giữ token cũ. */
  botToken: string
}

export interface AdminSettings {
  site: SiteSettings
  telegram: TelegramSettings
}
