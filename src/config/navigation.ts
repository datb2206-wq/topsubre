import {
  ClockCounterClockwiseIcon,
  FileTextIcon,
  HouseIcon,
  type Icon,
  ListBulletsIcon,
  NewspaperIcon,
  PackageIcon,
  UserCircleIcon,
  UserIcon,
  WalletIcon,
  WebhooksLogoIcon,
} from '@phosphor-icons/react'
import { paths } from './paths'

export interface NavLink {
  label: string
  to: string
}

export interface NavItem extends NavLink {
  icon: Icon
  children?: NavLink[]
}

/** Menu chính trong sidebar. Danh sách nền tảng phía dưới lấy từ API danh mục. */
export const mainNav: NavItem[] = [
  { label: 'Trang chủ', to: paths.home, icon: HouseIcon },
  { label: 'Thông tin tài khoản', to: paths.account, icon: UserIcon },
  { label: 'Nạp tiền', to: paths.deposit, icon: WalletIcon },
  {
    label: 'Lịch sử',
    to: paths.orderHistory,
    icon: ClockCounterClockwiseIcon,
    children: [
      { label: 'Lịch sử đơn hàng', to: paths.orderHistory },
      { label: 'Lịch sử tài khoản', to: paths.accountHistory },
    ],
  },
  { label: 'Danh sách dịch vụ', to: paths.services, icon: PackageIcon },
  { label: 'Bài viết', to: paths.posts, icon: NewspaperIcon },
  { label: 'Điều khoản sử dụng', to: paths.terms, icon: FileTextIcon },
  { label: 'Kết nối API', to: paths.apiDocs, icon: WebhooksLogoIcon },
]

/** Thanh điều hướng dưới đáy màn hình điện thoại. */
export const bottomNav: NavItem[] = [
  { label: 'Trang chủ', to: paths.home, icon: HouseIcon },
  { label: 'Dịch vụ', to: paths.services, icon: ListBulletsIcon },
  { label: 'Nạp tiền', to: paths.deposit, icon: WalletIcon },
  { label: 'Lịch sử', to: paths.orderHistory, icon: ClockCounterClockwiseIcon },
  { label: 'Tài khoản', to: paths.account, icon: UserCircleIcon },
]
