import { ReceiptIcon } from '@phosphor-icons/react'
import { DetailList } from '@/components/shared/DetailList'
import { Money, UnitPrice } from '@/components/shared/Money'
import { StatusBadge } from '@/components/ui/Badge'
import { CopyButton } from '@/components/ui/CopyButton'
import { Modal } from '@/components/ui/Dialog'
import { orderStatusLabels, reactionLabels } from '@/config/labels'
import { formatDateTime, formatNumber } from '@/lib/format'
import type { Order } from '@/types'
import { OrderProgress } from './OrderProgress'

interface OrderDetailModalProps {
  order: Order | null
  isOpen: boolean
  onClose: () => void
}

export function OrderDetailModal({ order, isOpen, onClose }: OrderDetailModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Đơn hàng ${order?.code ?? ''}`} icon={ReceiptIcon}>
      {order && (
        <>
          {order.errorMessage && (
            <p className="mb-4 rounded-md bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">{order.errorMessage}</p>
          )}
          <div className="mb-4">
            <OrderProgress order={order} />
          </div>
          <DetailList
            items={[
              { label: 'Trạng thái', value: <StatusBadge status={orderStatusLabels[order.status]} /> },
              { label: 'Dịch vụ', value: `${order.platform.name} - ${order.category.name}` },
              { label: 'Server', value: `${order.server.id} - ${order.server.name}` },
              {
                label: 'Link / ID',
                value: (
                  <span className="flex items-start justify-end gap-2">
                    <span className="min-w-0 break-all">{order.link}</span>
                    <CopyButton value={order.link} label="link" />
                  </span>
                ),
              },
              { label: 'Số ban đầu', value: formatNumber(order.startCount) },
              order.reaction !== null && { label: 'Cảm xúc', value: reactionLabels[order.reaction] },
              order.minutes !== null && { label: 'Thời gian xem', value: `${order.minutes} phút` },
              { label: 'Đơn giá', value: <UnitPrice rate={order.rate} isPerMinute={order.minutes !== null} /> },
              { label: 'Thành tiền', value: <Money value={order.total} /> },
              order.refunded > 0 && { label: 'Đã hoàn', value: <Money value={order.refunded} /> },
              order.note !== null && { label: 'Ghi chú', value: order.note },
              { label: 'Ngày tạo', value: formatDateTime(order.createdAt) },
              { label: 'Cập nhật', value: formatDateTime(order.updatedAt) },
            ]}
          />
          {order.comments.length > 0 && (
            <div className="mt-4 border-t border-line/70 pt-4 text-sm">
              <h3 className="mb-2 text-ink-3">Nội dung bình luận</h3>
              <ol className="max-h-40 list-decimal space-y-1 overflow-y-auto rounded-md bg-ink-3/8 py-3 pr-4 pl-9 text-ink">
                {order.comments.map((comment, index) => (
                  <li key={index}>{comment}</li>
                ))}
              </ol>
            </div>
          )}
        </>
      )}
    </Modal>
  )
}
