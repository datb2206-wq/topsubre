import type { Icon } from '@phosphor-icons/react'
import { type ReactNode, type SubmitEvent, useId } from 'react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Dialog'
import type { DialogProps } from '@/hooks/use-dialog'

interface FormModalProps extends DialogProps {
  title: string
  icon: Icon
  size?: 'md' | 'lg'
  submitLabel?: string
  /** Kết quả của useAdminForm. */
  form: { isPending: boolean; handleSubmit: (event: SubmitEvent<HTMLFormElement>) => void }
  children: ReactNode
}

/** Hộp thoại chứa một form, có sẵn nút Hủy và nút lưu. */
export function FormModal({ isOpen, onClose, title, icon, size, submitLabel = 'Lưu', form, children }: FormModalProps) {
  const formId = useId()
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      icon={icon}
      size={size}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={form.isPending}>
            Hủy
          </Button>
          <Button type="submit" form={formId} variant="strong" isLoading={form.isPending}>
            {submitLabel}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={form.handleSubmit} noValidate className="space-y-4 text-sm">
        {children}
      </form>
    </Modal>
  )
}
