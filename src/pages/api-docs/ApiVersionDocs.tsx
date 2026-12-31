import { InfoIcon } from '@phosphor-icons/react'
import { RichText } from '@/components/shared/RichText'
import { plainCardClass } from '@/components/ui/card-styles'
import { cn } from '@/lib/cn'
import type { ApiVersion } from './api-reference'
import { EndpointCard } from './EndpointCard'

interface ApiVersionDocsProps {
  version: ApiVersion
  /** Mở sẵn mọi endpoint. */
  isExpanded?: boolean
}

/** Lời giới thiệu và danh sách endpoint của một bản API. */
export function ApiVersionDocs({ version, isExpanded }: ApiVersionDocsProps) {
  return (
    <div className="space-y-3">
      <section className={cn(plainCardClass, 'px-4 py-5 sm:px-6')}>
        <h2 className="flex items-center gap-2 text-lg leading-[25px] font-bold text-ink">
          <InfoIcon size={17} weight="duotone" aria-hidden className="shrink-0 text-primary-ink" />
          {version.name}
        </h2>
        <p className="mt-2 text-sm leading-[23px] font-normal">
          <RichText text={version.intro} />
        </p>
      </section>
      {version.endpoints.map((endpoint) => (
        <EndpointCard key={endpoint.id} endpoint={endpoint} isInitiallyOpen={isExpanded} />
      ))}
    </div>
  )
}
