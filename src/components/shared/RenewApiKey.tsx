import { ArrowsClockwiseIcon, KeyIcon, ShieldWarningIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Dialog'
import { useRenewApiKey } from '@/hooks/use-account'
import { toast } from '@/lib/toast'

/** Nút đổi API key kèm bước xác nhận. */
export function RenewApiKey() {
  const renewApiKey = useRenewApiKey()
  const [isConfirming, setIsConfirming] = useState(false)

  function handleRenew() {
    renewApiKey.mutate(undefined, {
      onSuccess: () => {
        toast.success('Đã đổi API key')
        setIsConfirming(false)
      },
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <Button variant="danger" size="card" onClick={() => setIsConfirming(true)}>
        <ArrowsClockwiseIcon size={16} weight="bold" aria-hidden />
        Đổi API Key
      </Button>
      <p className="flex items-center gap-2 text-[13px] font-normal text-ink-3">
        <ShieldWarningIcon size={15} weight="duotone" aria-hidden className="shrink-0 text-amber-500" />
        Không chia sẻ key, đổi ngay nếu nghi bị lộ.
      </p>

      <Modal
        isOpen={isConfirming}
        onClose={() => setIsConfirming(false)}
        title="Đổi API key"
        icon={KeyIcon}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsConfirming(false)} disabled={renewApiKey.isPending}>
              Quay lại
            </Button>
            <Button variant="strong" onClick={handleRenew} isLoading={renewApiKey.isPending}>
              Đổi key
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed">
          Key hiện tại ngừng hoạt động ngay. Những hệ thống đang dùng key cũ cần cập nhật key mới thì mới đặt đơn tiếp được.
        </p>
      </Modal>
    </div>
  )
}
