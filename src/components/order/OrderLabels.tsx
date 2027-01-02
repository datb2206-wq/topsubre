import { GlobeIcon, PlugsConnectedIcon } from '@phosphor-icons/react'
import { CodeBadge } from '@/components/list/CodeBadge'
import { CopyButton } from '@/components/ui/CopyButton'
import { orderSourceLabels } from '@/config/labels'
import type { OrderSource } from '@/types'

const sourceIcons = { web: GlobeIcon, api: PlugsConnectedIcon }

export function OrderCode({ code }: { code: string }) {
  return (
    <CodeBadge>
      {code}
      <CopyButton look="inline" value={code} label="mã đơn" />
    </CodeBadge>
  )
}

export function OrderSourceLabel({ source }: { source: OrderSource }) {
  const SourceIcon = sourceIcons[source]
  return (
    <>
      <SourceIcon size={13} aria-hidden />
      {orderSourceLabels[source]}
    </>
  )
}
