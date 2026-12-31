import { ArrowUUpLeftIcon, CaretDownIcon, CheckIcon, WrenchIcon, XIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { UnitPrice } from '@/components/shared/Money'
import { PlatformIcon } from '@/components/shared/PlatformIcon'
import { StatusBadge } from '@/components/ui/Badge'
import { serverStatusLabels, warrantyLabel } from '@/config/labels'
import { paths } from '@/config/paths'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import type { PriceListGroup, ServiceServer } from '@/types'

const statusIcons = {
  active: { icon: CheckIcon, className: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300' },
  maintenance: { icon: WrenchIcon, className: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  disabled: { icon: XIcon, className: 'bg-red-500/12 text-red-600 dark:text-red-300' },
}

function ServerRow({ server, isPerMinute }: { server: ServiceServer; isPerMinute: boolean }) {
  const { icon: StatusIcon, className } = statusIcons[server.status]
  return (
    <div className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
      <span className={cn('grid size-[42px] shrink-0 place-items-center rounded-full max-sm:hidden', className)}>
        <StatusIcon size={18} weight="bold" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ink">{server.name}</p>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-ink-3">
          <span className="rounded-md bg-ink-3/10 px-2 py-0.5 font-semibold text-ink-2">ID {server.id}</span>
          <span>
            Tối thiểu <b className="font-semibold text-ink-2">{formatNumber(server.min)}</b>
          </span>
          <span>
            Tối đa <b className="font-semibold text-ink-2">{formatNumber(server.max)}</b>
          </span>
          {server.warrantyDays > 0 && (
            <span className="inline-flex items-center gap-1">
              <ArrowUUpLeftIcon size={14} aria-hidden />
              Bảo hành {warrantyLabel(server.warrantyDays)}
            </span>
          )}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-x-8 gap-y-2 max-md:flex-col max-md:items-end">
        <span className="text-sm font-bold whitespace-nowrap text-ink">
          <UnitPrice rate={server.rate} isPerMinute={isPerMinute} />
        </span>
        <span className="flex justify-end md:w-28">
          <StatusBadge status={serverStatusLabels[server.status]} />
        </span>
      </div>
    </div>
  )
}

/** Các server của một danh mục. Bấm vào server đang hoạt động để sang trang tạo đơn. */
export function ServiceGroup({ group: { platform, category, servers } }: { group: PriceListGroup }) {
  const orderPath = paths.order(platform.slug, category.slug)
  const isPerMinute = category.formType === 'livestream'
  return (
    <details open className="group">
      <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-lg px-1 py-2 text-[15px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
        <PlatformIcon slug={platform.slug} size={24} />
        <span className="flex-1">
          {platform.name} - {category.name}
        </span>
        <CaretDownIcon size={15} weight="bold" aria-hidden className="text-ink-3 transition-transform group-open:rotate-180" />
      </summary>
      <ul className="mt-1.5 divide-y divide-line/80 overflow-hidden rounded-2xl border border-line/80 bg-surface">
        {servers.map((server) => (
          <li key={server.id}>
            {server.status === 'active' ? (
              <Link to={`${orderPath}?server=${server.id}`} className="block transition-colors hover:bg-primary/5">
                <ServerRow server={server} isPerMinute={isPerMinute} />
              </Link>
            ) : (
              <ServerRow server={server} isPerMinute={isPerMinute} />
            )}
          </li>
        ))}
      </ul>
    </details>
  )
}
