import { CodeIcon, KeyIcon, WebhooksLogoIcon } from '@phosphor-icons/react'
import { PageHeader } from '@/components/layout/PageHeader'
import { ApiKeyPanel } from '@/components/shared/ApiKeyPanel'
import { DetailList } from '@/components/shared/DetailList'
import { GuestCard } from '@/components/shared/GuestCard'
import { Card } from '@/components/ui/Card'
import { CopyButton } from '@/components/ui/CopyButton'
import { useAuth } from '@/hooks/use-auth'
import { IS_MOCK } from '@/lib/http'
import { type ApiAction, apiActions } from './api-actions'

const baseUrl = `${window.location.origin}/api/v2`

function ActionCard({ title, params, response }: ApiAction) {
  return (
    <Card title={title} icon={CodeIcon} bodyClassName="grid grid-cols-1 gap-5 p-5 lg:grid-cols-2">
      <div className="min-w-0">
        <h3 className="mb-3 text-sm font-semibold text-ink">Tham số gửi lên</h3>
        <dl className="divide-y divide-line/70 text-sm">
          {params.map((param) => (
            <div key={param.name} className="grid grid-cols-[92px_minmax(0,1fr)] gap-3 py-2.5 first:pt-0 last:pb-0">
              <dt className="font-mono text-[13px] text-primary-ink">{param.name}</dt>
              <dd>
                {param.description}
                {param.isOptional && <span className="text-ink-3"> (không bắt buộc)</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="min-w-0">
        <h3 className="mb-3 text-sm font-semibold text-ink">Kết quả mẫu</h3>
        <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-[13px] leading-relaxed text-slate-100">
          <code className="font-mono">{JSON.stringify(response, null, 2)}</code>
        </pre>
      </div>
    </Card>
  )
}

export function ApiDocsPage() {
  const { user, isPending } = useAuth()
  return (
    <>
      <PageHeader title="Kết nối API" />
      <div className="space-y-5">
        {IS_MOCK && (
          <p className="rounded-xl bg-amber-500/12 px-4 py-3 text-sm leading-relaxed text-amber-900 dark:text-amber-200">
            Web đang chạy bằng dữ liệu mẫu nên địa chỉ API dưới đây chưa nhận yêu cầu.
          </p>
        )}
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
          <Card title="Thông tin kết nối" icon={WebhooksLogoIcon} bodyClassName="p-5">
            <p className="mb-4 text-sm leading-relaxed text-ink-2">
              Đặt đơn và theo dõi đơn từ hệ thống của bạn. API theo chuẩn chung của các SMM panel nên dùng lại được thư viện có sẵn.
            </p>
            <DetailList
              items={[
                {
                  label: 'Địa chỉ',
                  value: (
                    <span className="flex items-center justify-end gap-2">
                      <span className="min-w-0 break-all">{baseUrl}</span>
                      <CopyButton value={baseUrl} label="địa chỉ API" />
                    </span>
                  ),
                },
                { label: 'Phương thức', value: 'POST' },
                { label: 'Dữ liệu gửi', value: 'Form data hoặc JSON' },
                { label: 'Kết quả', value: 'JSON' },
                { label: 'Khi có lỗi', value: <code className="font-mono text-[13px]">{'{ "error": "nội dung lỗi" }'}</code> },
              ]}
            />
          </Card>
          {user ? (
            <Card title="API key của bạn" icon={KeyIcon} bodyClassName="p-5">
              <ApiKeyPanel />
            </Card>
          ) : (
            !isPending && (
              <GuestCard
                title="Đăng nhập để lấy API key"
                description="Tài liệu bên dưới ai cũng xem được, riêng API key chỉ hiện sau khi đăng nhập."
                className=""
              />
            )
          )}
        </div>
        {apiActions.map((action) => (
          <ActionCard key={action.title} {...action} />
        ))}
      </div>
    </>
  )
}
