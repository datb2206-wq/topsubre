import { BankIcon, ReceiptIcon } from '@phosphor-icons/react'
import type { ComponentType } from 'react'
import { useSearchParams } from 'react-router'
import { AdminHeader } from '@/components/layout/AdminHeader'
import { type TabItem, TabNav } from '@/components/ui/TabNav'
import { DepositList } from './DepositList'
import { TransferList } from './TransferList'

const tabs: Array<TabItem & { Panel: ComponentType }> = [
  { slug: '', label: 'Hóa đơn', icon: ReceiptIcon, Panel: DepositList },
  { slug: 'ngan-hang', label: 'Tiền vào ngân hàng', icon: BankIcon, Panel: TransferList },
]

export function DepositsPage() {
  const [params] = useSearchParams()
  const current = tabs.find((tab) => tab.slug === params.get('muc')) ?? tabs[0]
  if (!current) return null
  return (
    <>
      <AdminHeader title="Tiền nạp" />
      <TabNav label="Tiền nạp" param="muc" tabs={tabs} current={current} className="mb-5" />
      <current.Panel key={current.slug} />
    </>
  )
}
