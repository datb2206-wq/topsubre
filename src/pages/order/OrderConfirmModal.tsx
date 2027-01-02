import { CheckCircleIcon, ShoppingCartSimpleIcon } from '@phosphor-icons/react'
import type { UseMutationResult } from '@tanstack/react-query'
import { Link } from 'react-router'
import { DetailList } from '@/components/shared/DetailList'
import { Money } from '@/components/shared/Money'
import { SuccessMark } from '@/components/shared/SuccessMark'
import { Button } from '@/components/ui/Button'
import { buttonClass } from '@/components/ui/button-styles'
import { Modal } from '@/components/ui/Dialog'
import { reactionLabels } from '@/config/labels'
import { formatNumber } from '@/lib/format'
import type { CreateOrderInput, Order, ServiceServer } from '@/types'

interface OrderConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  input: CreateOrderInput
  server: ServiceServer
  total: number
  request: Pick<UseMutationResult<Order, Error, CreateOrderInput>, 'data' | 'error' | 'isPending'>
}

/** Hỏi lại trước khi trừ tiền, sau đó báo kết quả ngay trong cùng hộp thoại. */
export function OrderConfirmModal({ isOpen, onClose, onConfirm, input, server, total, request }: OrderConfirmModalProps) {
  const order = request.data

  if (order) {
    return (
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Tạo đơn thành công"
        icon={CheckCircleIcon}
        footer={
          <>
            <Button variant="outline" onClick={onClose}>
              Đặt đơn khác
            </Button>
            <Link to={{ search: '?tab=lich-su' }} onClick={onClose} className={buttonClass()}>
              Xem đơn hàng
            </Link>
          </>
        }
      >
        <div className="mb-5 grid place-items-center pt-3">
          <SuccessMark />
        </div>
        <DetailList
          items={[
            { label: 'Mã đơn', value: order.code },
            { label: 'Đã thanh toán', value: <Money value={order.total} /> },
          ]}
        />
        <p className="mt-4 text-sm font-normal text-ink-3">Đơn bắt đầu chạy sau vài phút. Bạn theo dõi tiến độ trong lịch sử đơn hàng.</p>
      </Modal>
    )
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Xác nhận đơn hàng"
      icon={ShoppingCartSimpleIcon}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={request.isPending}>
            Quay lại
          </Button>
          <Button onClick={onConfirm} isLoading={request.isPending}>
            <span>
              Thanh toán <Money value={total} />
            </span>
          </Button>
        </>
      }
    >
      <DetailList
        items={[
          { label: 'Server', value: `${server.id} - ${server.name}` },
          { label: 'Link / ID', value: input.link },
          { label: 'Số lượng', value: formatNumber(input.quantity) },
          input.minutes !== undefined && { label: 'Thời gian', value: `${input.minutes} phút` },
          input.reaction !== undefined && { label: 'Cảm xúc', value: reactionLabels[input.reaction] },
          input.note !== undefined && { label: 'Ghi chú', value: input.note },
        ]}
      />
      {request.error && (
        <p role="alert" className="mt-4 rounded-md bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {request.error.message}
        </p>
      )}
    </Modal>
  )
}
