import { ArrowUUpLeftIcon, CaretDownIcon, ShieldCheckIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { CodeBadge } from '@/components/list/CodeBadge'
import { rowsCardClass } from '@/components/list/list-styles'
import { MetaLine, RowLayout } from '@/components/list/RowLayout'
import { UnitPrice } from '@/components/shared/Money'
import { StatusBadge } from '@/components/ui/Badge'
import { serverStatusLabels, warrantyLabel } from '@/config/labels'
import { paths } from '@/config/paths'
import { formatNumber } from '@/lib/format'
import type { ServiceServer } from '@/types'
import type { NumberedGroup } from './price-list'

/** Tên server kèm nhãn, ví dụ "Like Việt - [ HOT ]". Dấu cách trong ngoặc không bị ngắt dòng. */
const serverTitle = ({ name, tags }: ServiceServer) =>
  [name, ...tags.map((tag) => `[ ${tag.toUpperCase()} ]`.replaceAll(' ', '\u00a0'))].join(' - ')

function Limit({ label, value }: { label: string; value: number }) {
  return (
    <>
      {label} <b className="font-semibold text-ink">{formatNumber(value)}</b>
    </>
  )
}

function ServerRow({ server, isPerMinute }: { server: ServiceServer; isPerMinute: boolean }) {
  const status = serverStatusLabels[server.status]
  return (
    <RowLayout
      icon={status.icon}
      tone={status.tone}
      title={serverTitle(server)}
      meta={
        <MetaLine>
          <span className="flex gap-1.5">
            <CodeBadge>ID {server.id}</CodeBadge>
            <CodeBadge>{server.code}</CodeBadge>
          </span>
          <Limit label="Tối thiểu" value={server.min} />
          <Limit label="Tối đa" value={server.max} />
          {server.isRefundable && (
            <>
              <ArrowUUpLeftIcon size={13} aria-hidden />
              Hoàn tiền
            </>
          )}
          {server.warrantyDays > 0 && (
            <>
              <ShieldCheckIcon size={14} aria-hidden />
              Bảo hành {warrantyLabel(server.warrantyDays)}
            </>
          )}
        </MetaLine>
      }
      side={
        <>
          <span className="text-[15px] font-bold whitespace-nowrap text-ink @4xl/rows:ml-6">
            <UnitPrice rate={server.rate} isPerMinute={isPerMinute} />
          </span>
          <span className="@max-4xl/rows:ml-auto @4xl/rows:flex @4xl/rows:w-[141px] @4xl/rows:justify-end">
            <StatusBadge status={status} />
          </span>
        </>
      }
    />
  )
}

/** Các server của một danh mục. Bấm vào server đang hoạt động để sang trang tạo đơn. */
export function ServiceGroup({ group: { number, platform, category, servers } }: { group: NumberedGroup }) {
  const orderPath = paths.order(platform.slug, category.slug)
  const isPerMinute = category.formType === 'livestream'
  return (
    <details open className="group">
      <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-lg px-1 py-[9px] text-[15px] leading-[22px] font-bold text-ink [&::-webkit-details-marker]:hidden">
        <span className="grid h-[19px] min-w-[30px] shrink-0 place-items-center rounded-md bg-strong/14 px-1.5 text-xs leading-none font-semibold text-primary-ink">
          {number}
        </span>
        <h2 className="flex-1">
          {platform.name} - {category.name}
        </h2>
        <CaretDownIcon size={15} aria-hidden className="mr-1 shrink-0 text-ink-3 transition-transform group-not-open:-rotate-90" />
      </summary>
      <ul className={rowsCardClass}>
        {servers.map((server) => (
          <li key={server.id} className="border-line not-first:border-t">
            {server.status === 'active' ? (
              <Link to={`${orderPath}?server=${server.id}`} className="block -outline-offset-2 transition-colors hover:bg-primary/3">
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
