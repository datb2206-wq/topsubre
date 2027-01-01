import { CaretRightIcon } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { RichText } from '@/components/shared/RichText'
import { plainCardClass } from '@/components/ui/card-styles'
import { CopyButton } from '@/components/ui/CopyButton'
import { cn } from '@/lib/cn'
import { type ApiEndpoint, apiBaseUrl, buildCurl } from './api-reference'

const headingClass = 'text-sm font-semibold text-ink'

function CodeBlock({ title, code, copyLabel }: { title: string; code: string; copyLabel?: string }) {
  return (
    <div>
      <div className="mb-2 flex min-h-[26px] items-center justify-between gap-3">
        <h4 className={headingClass}>{title}</h4>
        {copyLabel && <CopyButton look="outline" hasText value={code} label={copyLabel} />}
      </div>
      <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-[13px] leading-relaxed text-slate-100">
        <code className="font-mono">{code}</code>
      </pre>
    </div>
  )
}

interface EndpointCardProps {
  endpoint: ApiEndpoint
  isInitiallyOpen?: boolean
}

/** Một endpoint, bấm vào dòng tiêu đề để xem tham số, lệnh mẫu và kết quả. */
export function EndpointCard({ endpoint, isInitiallyOpen = false }: EndpointCardProps) {
  const [isOpen, setIsOpen] = useState(isInitiallyOpen)
  const titleId = useId()
  const bodyId = useId()
  const { id, title, path, action, formatNote, params, response, note } = endpoint

  return (
    <section id={id} className={cn(plainCardClass, 'scroll-mt-24')}>
      <header
        className={cn(
          'relative flex flex-wrap items-center gap-x-2.5 gap-y-2 rounded-t-[15px] px-3.5 py-[17px] transition-colors hover:bg-fill sm:gap-x-3 sm:px-[18px]',
          !isOpen && 'rounded-b-[15px]',
        )}
      >
        {/* Vùng bấm phủ cả dòng, trừ nút sao chép nằm phía trên. */}
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={bodyId}
          aria-labelledby={titleId}
          onClick={() => setIsOpen(!isOpen)}
          className="flex cursor-pointer items-center gap-3 after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-primary"
        >
          <CaretRightIcon size={16} aria-hidden className={cn('text-ink-3 transition-transform', isOpen && 'rotate-90')} />
          <span className="grid h-[23px] place-items-center rounded-md bg-blue-500/12 px-2 text-[11px] font-bold tracking-[0.04em] text-blue-700 dark:text-blue-300">
            POST
          </span>
        </button>
        <code className="min-w-0 rounded-md bg-fill px-2 py-px font-mono text-sm leading-[21px] font-bold break-all text-ink max-sm:text-[13px]">
          {/* Địa chỉ gốc đã có ở đầu trang nên màn hình hẹp chỉ hiện phần đường dẫn. */}
          <span className="max-sm:hidden">{apiBaseUrl}</span>
          {path}
        </code>
        <CopyButton look="outline" hasText value={apiBaseUrl + path} label="địa chỉ" className="relative max-sm:[&>span]:hidden" />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 max-sm:basis-full">
          {action && <p className="text-xs font-semibold text-ink-3 sm:px-2">action: {action}</p>}
          <h3 id={titleId} className="text-sm font-semibold text-ink-2">
            {title}
            {formatNote && <span className="text-red-600 dark:text-red-400"> ({formatNote})</span>}
          </h3>
        </div>
      </header>
      <div id={bodyId} hidden={!isOpen} className="border-t border-line p-4 sm:px-6 sm:py-5">
        <div className="grid grid-cols-1 gap-x-8 gap-y-5 xl:grid-cols-2">
          <div className="min-w-0">
            <h4 className={cn(headingClass, 'mb-2 flex min-h-[26px] items-center')}>Tham số</h4>
            <dl className="divide-y divide-line text-sm">
              {params.map(({ name, description, example }) => (
                <div key={name} className="grid grid-cols-[92px_minmax(0,1fr)] gap-3 py-2.5 first:pt-0">
                  <dt className="font-mono text-[13px] leading-[21px] font-semibold break-words text-ink">{name}</dt>
                  <dd className="leading-[21px] font-normal">
                    {example === undefined && <span className="text-ink-3">Không bắt buộc. </span>}
                    <RichText text={description} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="min-w-0 space-y-4">
            <CodeBlock title="Lệnh mẫu" code={buildCurl(endpoint)} copyLabel="lệnh mẫu" />
            <CodeBlock title="Kết quả" code={JSON.stringify(response, null, 2)} />
            {note && (
              <p className="text-sm leading-relaxed font-normal">
                <RichText text={note} />
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
