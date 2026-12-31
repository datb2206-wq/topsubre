import { copyText } from '@/lib/clipboard'
import { formatNumber } from '@/lib/format'
import { toast } from '@/lib/toast'
import type { Order } from '@/types'

interface SelectionBarProps {
  orders: Order[]
  onSelectPage: () => void
  onExport: () => void
  onClear: () => void
}

/** Số đơn đang chọn và các việc làm được với chúng. */
export function SelectionBar({ orders, onSelectPage, onExport, onClear }: SelectionBarProps) {
  async function copyCodes() {
    const isCopied = await copyText(orders.map((order) => order.code).join(', '))
    if (isCopied) toast.success(`Đã sao chép ${orders.length} mã đơn`)
    else toast.error('Trình duyệt chặn sao chép')
  }

  const actions = [
    { label: 'Chọn cả trang', onClick: onSelectPage },
    { label: 'Sao chép mã', onClick: () => void copyCodes() },
    { label: 'Xuất Excel', onClick: onExport },
    { label: 'Bỏ chọn', onClick: onClear },
  ]
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      <span role="status" className="text-ink">
        Đã chọn {formatNumber(orders.length)} đơn
      </span>
      {actions.map((action) => (
        <button key={action.label} type="button" onClick={action.onClick} className="cursor-pointer text-[13px] text-primary-ink hover:underline">
          {action.label}
        </button>
      ))}
    </div>
  )
}
