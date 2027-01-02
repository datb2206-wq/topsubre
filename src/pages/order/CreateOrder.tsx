import { WrenchIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { EmptyState } from '@/components/ui/States'
import type { CategoryDetail } from '@/types'
import { OrderForm } from './OrderForm'
import { ServerInfo } from './ServerInfo'

const panelClass = 'rounded-xl border border-primary/25 bg-surface'

/** Form đặt đơn bên trái, thông tin server và lưu ý bên phải. */
export function CreateOrder({ detail }: { detail: CategoryDetail }) {
  const [params] = useSearchParams()
  const available = detail.servers.filter((server) => server.status === 'active')
  // Trang danh sách dịch vụ mở form này kèm ?server=ID để chọn sẵn gói.
  const requestedId = Number(params.get('server'))
  const [serverId, setServerId] = useState(
    () => (available.find((server) => server.id === requestedId) ?? available[0])?.id,
  )
  const server = available.find((item) => item.id === serverId)

  if (!server) {
    return (
      <section className={panelClass}>
        <EmptyState icon={WrenchIcon} title="Dịch vụ đang tạm ngừng nhận đơn">
          <p className="text-sm font-normal text-ink-3">Mục này hiện chưa có server nào nhận đơn, vui lòng quay lại sau.</p>
        </EmptyState>
      </section>
    )
  }

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <section className={`${panelClass} p-4 sm:p-6`}>
        <OrderForm category={detail.category} servers={detail.servers} server={server} onServerChange={setServerId} />
      </section>
      <aside className={`${panelClass} p-4 sm:p-6`}>
        <ServerInfo server={server} notes={detail.category.notes} />
      </aside>
    </div>
  )
}
