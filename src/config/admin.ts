import {
  ArticleIcon,
  ArrowsLeftRightIcon,
  CheckIcon,
  CreditCardIcon,
  GaugeIcon,
  GearSixIcon,
  type Icon,
  ListChecksIcon,
  PackageIcon,
  PlugsConnectedIcon,
  ProhibitIcon,
  QuestionIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  ShieldStarIcon,
  ShoppingCartIcon,
  SignInIcon,
  SquaresFourIcon,
  UserGearIcon,
  UsersIcon,
  WalletIcon,
} from '@phosphor-icons/react'
import type { AdminOverview, LogKind, OrderFormType, TelegramEvent, TransferStatus } from '@/types'
import type { StatusLabel, Tone } from './labels'
import { adminPaths } from './paths'

type Todo = keyof AdminOverview['todo']

export interface AdminNavItem {
  label: string
  to: string
  icon: Icon
  /** Hiện số việc đang chờ cạnh tên mục. */
  todo?: Todo
}

/** Menu của khu quản trị, chia theo nhóm việc. */
export const adminNav: Array<{ title?: string; items: AdminNavItem[] }> = [
  { items: [{ label: 'Tổng quan', to: adminPaths.overview, icon: GaugeIcon }] },
  {
    title: 'Bán hàng',
    items: [
      { label: 'Đơn hàng', to: adminPaths.orders, icon: ShoppingCartIcon, todo: 'errorOrders' },
      { label: 'Thành viên', to: adminPaths.users, icon: UsersIcon },
      { label: 'Tiền nạp', to: adminPaths.deposits, icon: WalletIcon, todo: 'unmatchedTransfers' },
      { label: 'Biến động số dư', to: adminPaths.transactions, icon: ArrowsLeftRightIcon },
    ],
  },
  {
    title: 'Dịch vụ',
    items: [
      { label: 'Server và giá', to: adminPaths.services, icon: PackageIcon },
      { label: 'Nền tảng, danh mục', to: adminPaths.categories, icon: SquaresFourIcon },
      { label: 'Nguồn API', to: adminPaths.suppliers, icon: PlugsConnectedIcon, todo: 'lowSuppliers' },
    ],
  },
  {
    title: 'Hệ thống',
    items: [
      { label: 'Cách nạp tiền', to: adminPaths.payment, icon: CreditCardIcon },
      { label: 'Nội dung web', to: adminPaths.content, icon: ArticleIcon },
      { label: 'Bảo mật', to: adminPaths.security, icon: ShieldCheckIcon },
      { label: 'Nhật ký', to: adminPaths.logs, icon: ListChecksIcon },
      { label: 'Cài đặt', to: adminPaths.settings, icon: GearSixIcon },
    ],
  },
]

export const transferStatusLabels: Record<TransferStatus, StatusLabel> = {
  unmatched: { label: 'Chưa rõ của ai', tone: 'warning', icon: QuestionIcon },
  matched: { label: 'Đã cộng tiền', tone: 'success', icon: CheckIcon },
  ignored: { label: 'Bỏ qua', tone: 'neutral', icon: ProhibitIcon },
}

export const logKinds: Record<LogKind, { label: string; icon: Icon; tone: Tone }> = {
  login: { label: 'Đăng nhập', icon: SignInIcon, tone: 'info' },
  order: { label: 'Đơn hàng', icon: ShoppingCartIcon, tone: 'primary' },
  money: { label: 'Nạp tiền', icon: ReceiptIcon, tone: 'success' },
  account: { label: 'Tài khoản', icon: UserGearIcon, tone: 'neutral' },
  admin: { label: 'Việc quản trị', icon: ShieldStarIcon, tone: 'warning' },
}

export const formTypeLabels: Record<OrderFormType, { label: string; hint: string }> = {
  default: { label: 'Link và số lượng', hint: 'Dùng cho hầu hết dịch vụ như like, theo dõi, view.' },
  reaction: { label: 'Có chọn cảm xúc', hint: 'Khách chọn thêm một cảm xúc như Thích, Yêu thích, Haha.' },
  comment: { label: 'Nhập nội dung bình luận', hint: 'Khách tự gõ bình luận, mỗi dòng tính là một.' },
  livestream: { label: 'Mắt livestream', hint: 'Khách chọn số phút, giá tính theo mắt nhân số phút.' },
}

export const telegramEventLabels: Record<TelegramEvent, { label: string; hint: string }> = {
  'order-error': { label: 'Đơn bị lỗi', hint: 'Nguồn báo lỗi hoặc không nhận đơn' },
  'transfer-unmatched': { label: 'Tiền vào chưa rõ của ai', hint: 'Khách ghi sai nội dung chuyển khoản' },
  'supplier-low': { label: 'Nguồn API sắp hết tiền', hint: 'Số dư xuống dưới mức cảnh báo, hoặc không kết nối được' },
  'balance-adjusted': { label: 'Cộng, trừ tiền bằng tay', hint: 'Có quản trị viên sửa số dư của khách' },
  'admin-login': { label: 'Quản trị viên đăng nhập', hint: 'Kèm địa chỉ IP và thiết bị' },
}
