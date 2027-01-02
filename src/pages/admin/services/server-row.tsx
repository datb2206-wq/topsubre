/** Cách hiện một server trong trang quản lý giá. */
import { CodeBadge } from '@/components/list/CodeBadge'
import { MetaLine, type RowContent } from '@/components/list/RowLayout'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { serverStatusLabels } from '@/config/labels'
import { formatMoney, formatNumber } from '@/lib/format'
import { marginPercent } from '@/lib/pricing'
import type { AdminServer } from '@/types'

export function serverRow(server: AdminServer, supplierName: string): RowContent {
  const status = serverStatusLabels[server.status]
  const margin = marginPercent(server)
  return {
    icon: status.icon,
    tone: status.tone,
    title: (
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {server.name}
        {server.tags.map((tag) => (
          <Badge key={tag} tone="danger">
            {tag}
          </Badge>
        ))}
      </span>
    ),
    meta: (
      <MetaLine>
        <span className="flex gap-1.5">
          <CodeBadge>ID {server.id}</CodeBadge>
          <CodeBadge>{server.code}</CodeBadge>
        </span>
        {`${formatNumber(server.min)} - ${formatNumber(server.max)}`}
        {supplierName}
      </MetaLine>
    ),
    side: (
      <>
        <span className="text-[13px] font-normal text-ink-3 @4xl/rows:min-w-[120px] @4xl/rows:text-right">
          Giá vốn{' '}
          <b className="text-[15px] font-semibold whitespace-nowrap text-ink @4xl/rows:block">{server.cost > 0 ? formatMoney(server.cost) : 'Chưa nhập'}</b>
        </span>
        <span className="text-[13px] font-normal text-ink-3 @4xl/rows:min-w-[120px] @4xl/rows:text-right">
          Giá bán <b className="text-[15px] font-bold whitespace-nowrap text-ink @4xl/rows:block">{formatMoney(server.rate)}</b>
        </span>
        <span className="@4xl/rows:flex @4xl/rows:w-[110px] @4xl/rows:justify-end">
          {margin !== null && <Badge tone={margin > 0 ? 'success' : 'danger'}>{margin >= 0 ? `Lãi ${margin}%` : `Lỗ ${-margin}%`}</Badge>}
        </span>
        <span className="@max-4xl/rows:ml-auto @4xl/rows:flex @4xl/rows:w-[130px] @4xl/rows:justify-end">
          <StatusBadge status={status} />
        </span>
      </>
    ),
  }
}
