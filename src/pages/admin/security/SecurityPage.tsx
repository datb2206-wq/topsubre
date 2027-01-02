import { CaretRightIcon, LockKeyIcon, PasswordIcon, ProhibitIcon, ShieldWarningIcon, SlidersHorizontalIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { AdminHeader } from '@/components/layout/AdminHeader'
import { ToneIcon } from '@/components/list/ToneIcon'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { buttonClass } from '@/components/ui/button-styles'
import { Card } from '@/components/ui/Card'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/States'
import { adminPaths, paths } from '@/config/paths'
import { useAdminData, useAdminMutation } from '@/hooks/use-admin'
import { useAuth } from '@/hooks/use-auth'
import { useDialog } from '@/hooks/use-dialog'
import { formatDateTime, formatNumber, formatRelativeTime } from '@/lib/format'
import { adminService } from '@/services/admin'
import type { BlockedIp, LoginFailure } from '@/types'
import { BlockIpModal, type BlockPreset } from './BlockIpModal'
import { SecurityForm } from './SecurityForm'

/** Nhắc bật bảo mật 2 lớp cho tài khoản quản trị. */
function TwoFactorWarning({ usernames }: { usernames: string[] }) {
  const { user } = useAuth()
  return (
    <section className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-5 py-4">
      <ShieldWarningIcon size={30} weight="duotone" aria-hidden className="shrink-0 text-amber-600 dark:text-amber-400" />
      <p className="min-w-0 flex-1 basis-60 text-sm leading-relaxed text-ink">
        <b className="font-bold">{usernames.join(', ')}</b> chưa bật bảo mật 2 lớp. Lộ mật khẩu là người khác vào được khu quản trị này.
      </p>
      {user && usernames.includes(user.username) && (
        <Link to={`${paths.account}?tab=bao-mat-2-lop`} className={buttonClass({ variant: 'strong', size: 'sm' })}>
          Bật cho tài khoản của tôi
        </Link>
      )}
    </section>
  )
}

interface FailureRowProps {
  failure: LoginFailure
  isBlocked: boolean
  onBlock: (preset: BlockPreset) => void
}

function FailureRow({ failure: { ip, usernames, count, lastAt }, isBlocked, onBlock }: FailureRowProps) {
  return (
    <li className="flex items-center gap-3 px-4 py-3 sm:px-5">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold break-all text-ink">{ip}</p>
        <p className="mt-0.5 text-[13px] leading-snug font-normal break-words text-ink-3">
          Sai {formatNumber(count)} lần, {formatRelativeTime(lastAt).toLowerCase()}. Đã thử {usernames.join(', ')}
        </p>
      </div>
      {isBlocked ? (
        <Badge tone="danger">Đang chặn</Badge>
      ) : (
        <Button variant="danger" size="sm" onClick={() => onBlock({ ip, reason: `Nhập sai mật khẩu ${count} lần` })}>
          Chặn
        </Button>
      )}
    </li>
  )
}

function BlockedRow({ item: { id, ip, reason, until, createdAt } }: { item: BlockedIp }) {
  const unblock = useAdminMutation(() => adminService.unblockIp(id), `Đã gỡ chặn ${ip}`)
  return (
    <li className="flex items-center gap-3 px-4 py-3 sm:px-5">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold break-all text-ink">{ip}</p>
        <p className="mt-0.5 text-[13px] leading-snug font-normal break-words text-ink-3">
          {reason}. Chặn từ {formatDateTime(createdAt)}, {until ? `tới ${formatDateTime(until)}` : 'tới khi gỡ bằng tay'}
        </p>
      </div>
      <Button variant="outline" size="sm" isLoading={unblock.isPending} onClick={() => unblock.mutate()}>
        Gỡ chặn
      </Button>
    </li>
  )
}

function LockedUsersLink({ count }: { count: number }) {
  return (
    <Link
      to={`${adminPaths.users}?trang-thai=locked`}
      className="group flex items-center gap-3 soft-card px-4 py-3 transition-shadow hover:shadow-[var(--card-shadow-hover)]"
    >
      <ToneIcon icon={LockKeyIcon} tone="neutral" />
      <span className="min-w-0 flex-1 text-sm text-ink-2">
        <b className="mr-1 text-lg font-bold text-ink">{formatNumber(count)}</b>
        tài khoản đang bị khóa
      </span>
      <CaretRightIcon size={16} weight="bold" aria-hidden className="shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}

const emptyText = (text: string) => <p className="px-4 py-6 text-center text-sm font-normal text-ink-3">{text}</p>

export function SecurityPage() {
  const { data, isError, refetch } = useAdminData('security', adminService.security)
  const [openBlock, blockDialog] = useDialog((preset: BlockPreset, props) => <BlockIpModal preset={preset} {...props} />)

  if (!data) return isError ? <ErrorState onRetry={() => void refetch()} /> : <PageLoader />
  const { settings, failures, blockedIps, unprotectedAdmins, lockedUsers } = data
  return (
    <>
      <AdminHeader title="Bảo mật">
        <Button variant="strong" onClick={() => openBlock({ ip: '', reason: '' })}>
          <ProhibitIcon size={17} weight="bold" aria-hidden />
          Chặn địa chỉ IP
        </Button>
      </AdminHeader>
      {unprotectedAdmins.length > 0 && <TwoFactorWarning usernames={unprotectedAdmins} />}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
        <div className="space-y-5">
          <Card title="Đăng nhập và đăng ký" icon={SlidersHorizontalIcon} bodyClassName="p-4 sm:p-6">
            <SecurityForm settings={settings} />
          </Card>
          {lockedUsers > 0 && <LockedUsersLink count={lockedUsers} />}
        </div>
        <div className="space-y-5">
          <Card title="Nhập sai mật khẩu trong 24 giờ qua" icon={PasswordIcon} bodyClassName="">
            {failures.length === 0 ? (
              emptyText('Không có ai nhập sai.')
            ) : (
              <ul className="divide-y divide-line/60">
                {failures.map((failure) => (
                  <FailureRow key={failure.ip} failure={failure} isBlocked={blockedIps.some(({ ip }) => ip === failure.ip)} onBlock={openBlock} />
                ))}
              </ul>
            )}
          </Card>
          <Card title="Địa chỉ IP đang bị chặn" icon={ProhibitIcon} bodyClassName="">
            {blockedIps.length === 0 ? (
              emptyText('Không chặn địa chỉ nào.')
            ) : (
              <ul className="divide-y divide-line/60">
                {blockedIps.map((item) => (
                  <BlockedRow key={item.id} item={item} />
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
      {blockDialog}
    </>
  )
}
