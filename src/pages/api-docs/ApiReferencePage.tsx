import { ArrowLeftIcon, BookOpenIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { CardPageHeader } from '@/components/layout/CardPageHeader'
import { buttonClass } from '@/components/ui/button-styles'
import { paddedCardClass } from '@/components/ui/card-styles'
import { paths } from '@/config/paths'
import { apiVersions } from './api-reference'
import { ApiNotes } from './ApiNotes'
import { ApiVersionDocs } from './ApiVersionDocs'

/** Mọi endpoint mở sẵn trên một trang và không có API key, để khách gửi link cho người viết phần mềm. */
export function ApiReferencePage() {
  return (
    <div className="space-y-[21px]">
      <section className={paddedCardClass}>
        <CardPageHeader
          title="Tài liệu API"
          description="Toàn bộ endpoint của API V1 và V2. Bạn có thể gửi link trang này cho người viết phần mềm."
          icon={BookOpenIcon}
          extra={
            <Link to={paths.apiDocs} className={buttonClass({ variant: 'neutral', size: 'card' })}>
              <ArrowLeftIcon size={15} weight="bold" aria-hidden />
              Lấy API key
            </Link>
          }
        />
        <nav aria-label="Mục lục" className="mt-5 grid grid-cols-1 gap-x-8 gap-y-5 border-t border-line pt-5 text-sm sm:grid-cols-2">
          {apiVersions.map(({ slug, name, endpoints }) => (
            <div key={slug}>
              <p className="font-semibold text-ink">{name}</p>
              <ul className="mt-1.5 flex flex-wrap gap-x-5">
                {endpoints.map(({ id, title }) => (
                  <li key={id}>
                    <Link to={{ hash: id }} className="block py-1.5 text-primary-ink underline-offset-2 hover:underline">
                      {title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </section>
      {apiVersions.map((version) => (
        <ApiVersionDocs key={version.slug} version={version} isExpanded />
      ))}
      <ApiNotes />
    </div>
  )
}
