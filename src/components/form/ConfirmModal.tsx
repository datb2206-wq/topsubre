import { type Icon, WarningIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Dialog'
import { useAdminMutation } from '@/hooks/use-admin'
import type { DialogProps } from '@/hooks/use-dialog'

interface ConfirmModalProps extends DialogProps {
  title: string
  icon?: Icon
  confirmLabel: string
  /** Lời báo khi làm xong. */
  message: string
  send: () => Promise<unknown>
  onDone?: () => void
  children: ReactNode
}

/** Hỏi lại trước khi làm một việc khó lấy lại, ví dụ xóa. */
export function ConfirmModal({ isOpen, onClose, title, icon = WarningIcon, confirmLabel, message, send, onDone, children }: ConfirmModalProps) {
  const mutation = useAdminMutation(send, message)
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      icon={icon}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={mutation.isPending}>
            Quay lại
          </Button>
          <Button
            variant="strong"
            isLoading={mutation.isPending}
            onClick={() =>
              mutation.mutate(undefined, {
                onSuccess: () => {
                  onClose()
                  onDone?.()
                },
              })
            }
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-sm leading-relaxed">{children}</div>
    </Modal>
  )
}
