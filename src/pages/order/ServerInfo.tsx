import { CheckCircleIcon, WarningIcon } from '@phosphor-icons/react'
import { warrantyLabel } from '@/config/labels'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import type { ServiceNote, ServiceServer } from '@/types'

const noteStyles = {
  warning: { icon: WarningIcon, className: 'text-red-700 dark:text-red-300' },
  guide: { icon: CheckCircleIcon, className: 'text-teal-700 dark:text-teal-300' },
}

export function ServerInfo({ server, notes }: { server: ServiceServer; notes: ServiceNote[] }) {
  const facts = [
    { label: 'ID server', value: String(server.id) },
    { label: 'Min - Max', value: `${formatNumber(server.min)} - ${formatNumber(server.max)}` },
    { label: 'Tốc độ', value: server.speed },
    { label: 'Bảo hành', value: warrantyLabel(server.warrantyDays) },
  ]
  return (
    <>
      <h2 className="text-[17px] font-semibold text-primary-ink">Thông tin server</h2>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-xs text-ink-3">{fact.label}</dt>
            <dd className="mt-1 text-sm font-semibold text-ink">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-7 mb-3 text-[17px] font-semibold text-primary-ink">Lưu ý</h2>
      <ul className="space-y-3">
        {notes.map(({ tone, text }) => {
          const { icon: NoteIcon, className } = noteStyles[tone]
          return (
            <li key={text} className={cn('flex gap-2.5 text-sm leading-relaxed font-semibold', className)}>
              <NoteIcon size={18} weight="fill" aria-hidden className="mt-0.5 shrink-0" />
              {text}
            </li>
          )
        })}
      </ul>
    </>
  )
}
