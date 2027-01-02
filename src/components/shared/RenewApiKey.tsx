import { ArrowsClockwiseIcon, KeyIcon } from '@phosphor-icons/react'
import { type SubmitEvent, useId, useState } from 'react'
import { Button } from '@/components/ui/Button'
import type { ButtonStyleOptions } from '@/components/ui/button-styles'
import { Modal } from '@/components/ui/Dialog'
import { useRenewApiKey } from '@/hooks/use-account'
import { AUTHENTICATOR_CODE_LENGTH } from '@/lib/account-rules'
import { toast } from '@/lib/toast'
import type { User } from '@/types'
import { AuthenticatorCodeField } from './AuthenticatorCodeField'

interface RenewApiKeyProps {
  user: User
  size: ButtonStyleOptions['size']
}

/** Nút đổi API key kèm bước xác nhận. Tài khoản bật bảo mật 2 lớp phải nhập thêm mã. */
export function RenewApiKey({ user, size }: RenewApiKeyProps) {
  const renewApiKey = useRenewApiKey()
  const formId = useId()
  const [isConfirming, setIsConfirming] = useState(false)
  const [code, setCode] = useState('')

  function handleOpen() {
    renewApiKey.reset()
    setCode('')
    setIsConfirming(true)
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    renewApiKey.mutate(
      { code: code || undefined },
      {
        onSuccess: () => {
          toast.success('Đã đổi API key')
          setIsConfirming(false)
        },
        // Có ô nhập mã thì lỗi hiện ngay dưới ô đó.
        onError: (error) => {
          if (!user.hasTwoFactor) toast.error(error.message)
        },
      },
    )
  }

  return (
    <>
      <Button variant="danger" size={size} onClick={handleOpen}>
        <ArrowsClockwiseIcon size={16} weight="bold" aria-hidden />
        Đổi API Key
      </Button>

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
            <Button
              type="submit"
              form={formId}
              variant="strong"
              isLoading={renewApiKey.isPending}
              disabled={user.hasTwoFactor && code.length !== AUTHENTICATOR_CODE_LENGTH}
            >
              Đổi key
            </Button>
          </>
        }
      >
        <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-4 text-sm">
          <p className="leading-relaxed">
            Key hiện tại ngừng hoạt động ngay. Những hệ thống đang dùng key cũ cần cập nhật key mới thì mới đặt đơn tiếp được.
          </p>
          {user.hasTwoFactor && (
            <AuthenticatorCodeField
              value={code}
              onChange={(next) => {
                setCode(next)
                renewApiKey.reset()
              }}
              error={renewApiKey.error?.message}
            />
          )}
        </form>
      </Modal>
    </>
  )
}
