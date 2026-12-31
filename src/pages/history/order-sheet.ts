import { orderSourceLabels, orderStatusLabels } from '@/config/labels'
import type { SheetColumn } from '@/lib/xlsx'
import type { Order } from '@/types'

/** Các cột trong file Excel đơn hàng. */
export const orderSheet: SheetColumn<Order>[] = [
  { header: 'ID đơn', width: 11, isId: true, value: (order) => order.id },
  { header: 'Mã đơn', width: 11, value: (order) => order.code },
  { header: 'Ngày tạo', width: 17, value: (order) => new Date(order.createdAt) },
  { header: 'Dịch vụ', width: 38, value: (order) => `${order.platform.name} - ${order.category.name}` },
  { header: 'Server', width: 34, value: (order) => `${order.server.id} - ${order.server.name}` },
  { header: 'Link / ID', width: 52, value: (order) => order.link },
  { header: 'Số lượng', width: 11, value: (order) => order.quantity },
  { header: 'Số ban đầu', width: 12, value: (order) => order.startCount },
  { header: 'Đã chạy', width: 11, value: (order) => order.delivered },
  { header: 'Giá 1.000 (VNĐ)', width: 17, value: (order) => order.rate },
  { header: 'Thành tiền (VNĐ)', width: 18, value: (order) => order.total },
  { header: 'Đã hoàn (VNĐ)', width: 15, value: (order) => order.refunded },
  { header: 'Trạng thái', width: 14, value: (order) => orderStatusLabels[order.status].label },
  { header: 'Đặt qua', width: 10, value: (order) => orderSourceLabels[order.source] },
  { header: 'Ghi chú', width: 30, value: (order) => order.note },
]
