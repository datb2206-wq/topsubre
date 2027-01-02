import { ArrowUpRightIcon, BookOpenIcon, BracketsCurlyIcon, LockIcon, ShieldWarningIcon } from '@phosphor-icons/react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { CardPageHeader } from '@/components/layout/CardPageHeader'
import { ApiKeyField } from '@/components/shared/ApiKeyField'
import { RenewApiKey } from '@/components/shared/RenewApiKey'
import { Badge } from '@/components/ui/Badge'
import { buttonClass } from '@/components/ui/button-styles'
import { paddedCardClass } from '@/components/ui/card-styles'
import { CopyButton } from '@/components/ui/CopyButton'
import { Field } from '@/components/ui/Field'
import { ReadOnlyInput } from '@/components/ui/Input'
import { paths } from '@/config/paths'
import { useAuth } from '@/hooks/use-auth'
import { cn } from '@/lib/cn'
import { IS_MOCK } from '@/lib/http'
import { apiBaseUrl, apiVersions } from './api-reference'
import { ApiNotes } from './ApiNotes'
import { ApiVersionDocs } from './ApiVersionDocs'

function GuestKey() {
  const { pathname, search } = useLocation()
  return (
    <div>
      <p className="mb-2 font-semibold text-ink">API Key</p>
      <div className="flex min-h-[46px] flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-md border border-dashed border-line bg-fill py-1 pr-1 pl-4 max-sm:py-3 max-sm:pr-4">
        <span className="flex items-center gap-2 font-normal text-ink-3">
          <LockIcon size={16} aria-hidden />
          Đăng nhập để lấy API key
        </span>
        <Link to={paths.login} state={{ from: pathname + search }} className={buttonClass({ variant: 'strong', size: 'sm' })}>
          Đăng nhập
        </Link>
      </div>
    </div>
  )
}

function VersionTabs({ currentSlug }: { currentSlug: string }) {
  return (
    <nav aria-label="Phiên bản API" className="flex gap-1 rounded-xl border border-line bg-surface p-[3px] [--line:var(--line-neutral)] max-sm:w-full">
      {apiVersions.map(({ slug, name, label, icon: TabIcon }) => {
        const isCurrent = slug === currentSlug
        return (
          <Link
            key={slug}
            to={{ search: slug && `?tab=${slug}` }}
            replace
            preventScrollReset
            aria-current={isCurrent ? 'page' : undefined}
            className={cn(
              'flex h-[43px] items-center justify-center gap-[7px] rounded-[9px] px-[17px] text-[15px] font-semibold whitespace-nowrap transition-colors max-sm:flex-1 max-sm:px-2',
              isCurrent ? 'bg-primary/12 text-primary-deep' : 'text-ink-2 hover:bg-primary/6 hover:text-primary-deep',
            )}
          >
            <TabIcon size={16} weight="bold" aria-hidden />
            {name}
            <span className={cn('mb-[3px] text-xs font-normal max-[400px]:hidden', isCurrent ? 'opacity-80' : 'text-ink-3')}>{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

export function ApiDocsPage() {
  const { user, isPending } = useAuth()
  const [searchParams] = useSearchParams()
  const version = apiVersions.find(({ slug }) => slug === searchParams.get('tab')) ?? apiVersions[0]
  if (!version) return null

  return (
    <div className="space-y-[21px]">
      <section className={paddedCardClass}>
        <CardPageHeader
          title="Tích hợp API"
          description="Đặt đơn và theo dõi đơn từ hệ thống của bạn. Mọi yêu cầu cần API key bên dưới."
          icon={BracketsCurlyIcon}
          extra={
            <Link to={paths.apiReference} target="_blank" className={buttonClass({ variant: 'neutral', size: 'card' })}>
              <BookOpenIcon size={16} weight="bold" aria-hidden />
              Tài liệu đầy đủ
              <ArrowUpRightIcon size={14} weight="bold" aria-hidden />
            </Link>
          }
        />
        <div className="mt-[18px] grid grid-cols-1 gap-4 text-sm *:[--line:var(--line-strong)] lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          {user || isPending ? <ApiKeyField /> : <GuestKey />}
          <Field label="Base URL">
            {(control) => (
              <div className="flex gap-2">
                <ReadOnlyInput {...control} value={apiBaseUrl} />
                <CopyButton look="square" value={apiBaseUrl} label="Base URL" />
              </div>
            )}
          </Field>
        </div>
        {user && (
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-5">
            <RenewApiKey user={user} size="card" />
            <p className="flex items-center gap-2 text-[13px] font-normal text-ink-3">
              <ShieldWarningIcon size={15} weight="duotone" aria-hidden className="shrink-0 text-amber-600 dark:text-amber-400" />
              Không chia sẻ key, đổi ngay nếu nghi bị lộ.
            </p>
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <VersionTabs currentSlug={version.slug} />
        {IS_MOCK && <Badge tone="warning">Bản dùng thử: API chưa nhận yêu cầu</Badge>}
      </div>

      <ApiVersionDocs key={version.slug} version={version} />
      <ApiNotes />
    </div>
  )
}
