import { ArrowsClockwiseIcon, KeyIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { CopyButton } from '@/components/ui/CopyButton'
import { Modal } from '@/components/ui/Dialog'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/ui/States'
import { useApiKey, useRenewApiKey } from '@/hooks/use-account'
import { toast } from '@/lib/toast'

export function ApiKeyCard() {
  const { data, isError, refetch } = useApiKey()
  const renewApiKey = useRenewApiKey()
  const [isConfirming, setIsConfirming] = useState(false)

  function handleRenew() {
    renewApiKey.mutate(undefined, {
      onSuccess: () => {
        toast.success('Đã tạo API key mới')
        setIsConfirming(false)
      },
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    <Card title="API key của bạn" icon={KeyIcon} bodyClassName="p-5">
      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : (
        <>
          <div className="flex min-h-[46px] items-center justify-between gap-3 rounded-md border border-line bg-surface py-1.5 pr-2 pl-4">
            {data ? (
              <>
                <code className="min-w-0 font-mono text-sm break-all text-ink">{data.apiKey}</code>
                <CopyButton value={data.apiKey} label="API key" />
              </>
            ) : (
              <Skeleton className="h-5 w-full" />
            )}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink-3">
            Ai có khóa này đều đặt đơn được bằng số dư của bạn. Không gửi cho người khác, không để trong mã nguồn công khai.
          </p>
          <Button variant="outline" size="sm" onClick={() => setIsConfirming(true)} disabled={!data} className="mt-4">
            <ArrowsClockwiseIcon size={16} weight="bold" aria-hidden />
            Tạo khóa mới
          </Button>
        </>
      )}

      <Modal
        isOpen={isConfirming}
        onClose={() => setIsConfirming(false)}
        title="Tạo API key mới"
        icon={KeyIcon}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsConfirming(false)} disabled={renewApiKey.isPending}>
              Quay lại
            </Button>
            <Button onClick={handleRenew} isLoading={renewApiKey.isPending}>
              Đổi khóa
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed">
          Khóa hiện tại ngừng hoạt động ngay. Những hệ thống đang dùng khóa cũ cần cập nhật khóa mới thì mới đặt đơn tiếp được.
        </p>
      </Modal>
    </Card>
  )
}
