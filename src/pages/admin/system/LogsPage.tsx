import { AdminHeader } from '@/components/layout/AdminHeader'
import { LogList } from './LogList'

export function LogsPage() {
  return (
    <>
      <AdminHeader title="Nhật ký" />
      <LogList />
    </>
  )
}
