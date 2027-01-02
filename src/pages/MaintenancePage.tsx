import { WrenchIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { FloatingButtons } from '@/components/layout/FloatingButtons'
import { SupportLink } from '@/components/shared/SupportLink'
import { adminPaths } from '@/config/paths'
import { usePageTitle } from '@/hooks/use-page-title'
import { useSite } from '@/hooks/use-site'

/** Thay cho toàn bộ trang của khách khi quản trị viên bật bảo trì. */
export function MaintenancePage() {
  usePageTitle('Đang bảo trì')
  const { name, maintenanceMessage } = useSite()
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <section className="w-full max-w-[460px] animate-rise soft-card px-6 py-9 text-center">
        <span aria-hidden className="mx-auto grid size-16 place-items-center rounded-2xl bg-primary/12 text-primary-ink">
          <WrenchIcon size={32} weight="duotone" className="animate-wiggle" />
        </span>
        <h1 className="mt-5 text-xl font-bold text-ink">{name} đang bảo trì</h1>
        <p className="mt-2.5 leading-relaxed whitespace-pre-line text-ink-2">{maintenanceMessage}</p>
        <p className="mt-6 text-sm font-normal text-ink-3">
          Cần hỗ trợ gấp, <SupportLink>nhắn cho chúng tôi</SupportLink>.{' '}
          {/* Không mở thẳng trang đăng nhập, vì máy đang đăng nhập tài khoản khách thì trang đó đưa ngược về đây. */}
          <Link to={adminPaths.overview} className="whitespace-nowrap hover:text-primary-ink hover:underline">
            Quản trị viên đăng nhập
          </Link>
        </p>
      </section>
      <FloatingButtons />
    </main>
  )
}
