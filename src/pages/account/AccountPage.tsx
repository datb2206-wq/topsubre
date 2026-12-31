import { LockKeyIcon } from '@phosphor-icons/react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Avatar } from '@/components/shared/Avatar'
import { Money } from '@/components/shared/Money'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { roleLabels } from '@/config/labels'
import { useAuth } from '@/hooks/use-auth'
import { ChangePasswordForm } from './ChangePasswordForm'
import { ProfileInfo } from './ProfileInfo'

export function AccountPage() {
  const { user } = useAuth()
  if (!user) return null

  const totals = [
    { label: 'Số dư hiện tại', value: user.balance },
    { label: 'Tổng đã nạp', value: user.totalDeposit },
    { label: 'Đã sử dụng', value: user.totalSpent },
  ]
  return (
    <>
      <PageHeader title="Thông tin tài khoản" />
      <div className="space-y-5">
        <section className="soft-card overflow-hidden">
          <div className="flex items-center gap-4 bg-primary/20 p-5 sm:p-6">
            <Avatar username={user.username} size={72} className="rounded-2xl bg-[#22c55e] shadow-lg shadow-black/10" />
            <div className="min-w-0">
              <h2 className="truncate text-xl font-bold text-ink">{user.fullName}</h2>
              <p className="mt-0.5 mb-2 truncate text-sm text-ink-2">@{user.username}</p>
              <Badge className="bg-surface!">{roleLabels[user.role]}</Badge>
            </div>
          </div>
          <dl className="grid sm:grid-cols-3">
            {totals.map((item) => (
              <div key={item.label} className="border-line/70 px-6 py-4 not-first:border-t sm:not-first:border-t-0 sm:not-first:border-l">
                <dt className="text-[13px] text-ink-3">{item.label}</dt>
                <dd className="mt-0.5 text-lg font-bold text-ink">
                  <Money value={item.value} />
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="grid items-start gap-5 lg:grid-cols-2">
          <ProfileInfo user={user} />
          <Card title="Đổi mật khẩu" icon={LockKeyIcon} bodyClassName="p-5">
            <ChangePasswordForm username={user.username} />
          </Card>
        </div>
      </div>
    </>
  )
}
