import { LockKeyIcon } from '@phosphor-icons/react'
import { type SubmitEvent, useState } from 'react'
import { AuthenticatorCodeField } from '@/components/shared/AuthenticatorCodeField'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { PasswordInput } from '@/components/ui/Input'
import { useChangePassword } from '@/hooks/use-account'
import { AUTHENTICATOR_CODE_LENGTH, validateConfirmation, validateNewPassword } from '@/lib/account-rules'
import { ApiError } from '@/lib/http'
import { toast } from '@/lib/toast'
import type { User } from '@/types'

export function ChangePasswordForm({ user }: { user: User }) {
  const changePassword = useChangePassword()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [code, setCode] = useState('')
  const [hasSubmitted, setHasSubmitted] = useState(false)

  const errors = {
    current: currentPassword === '' ? 'Vui lòng nhập mật khẩu hiện tại' : null,
    next:
      validateNewPassword(newPassword) ??
      (newPassword === currentPassword ? 'Mật khẩu mới phải khác mật khẩu hiện tại' : null),
    confirmation: validateConfirmation(newPassword, confirmation),
    code: user.hasTwoFactor && code.length !== AUTHENTICATOR_CODE_LENGTH ? 'Vui lòng nhập đủ 6 số' : null,
  }
  const serverErrors = changePassword.error instanceof ApiError ? changePassword.error.fieldErrors : {}

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setHasSubmitted(true)
    if (Object.values(errors).some(Boolean)) return
    changePassword.mutate(
      { currentPassword, newPassword, code: code || undefined },
      {
        onSuccess: () => {
          setCurrentPassword('')
          setNewPassword('')
          setConfirmation('')
          setCode('')
          setHasSubmitted(false)
          toast.success('Đã đổi mật khẩu và tạo API key mới')
        },
        onError: (error) => toast.error(error.message),
      },
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 text-sm">
      {/* Giúp trình quản lý mật khẩu biết đang đổi cho tài khoản nào. */}
      <input type="text" name="username" value={user.username} autoComplete="username" readOnly hidden />
      <Field label="Mật khẩu hiện tại" error={hasSubmitted ? (errors.current ?? serverErrors.currentPassword) : null}>
        {(control) => (
          <PasswordInput
            {...control}
            isInset
            placeholder="Nhập mật khẩu hiện tại"
            value={currentPassword}
            onChange={(event) => {
              setCurrentPassword(event.target.value)
              changePassword.reset()
            }}
            autoComplete="current-password"
          />
        )}
      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Mật khẩu mới" error={hasSubmitted ? errors.next : null}>
          {(control) => (
            <PasswordInput
              {...control}
              isInset
              placeholder="Nhập mật khẩu mới"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
            />
          )}
        </Field>
        <Field label="Nhập lại mật khẩu mới" error={hasSubmitted ? errors.confirmation : null}>
          {(control) => (
            <PasswordInput
              {...control}
              isInset
              placeholder="Nhập lại mật khẩu mới"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              autoComplete="new-password"
            />
          )}
        </Field>
        {user.hasTwoFactor && (
          <AuthenticatorCodeField
            value={code}
            onChange={(next) => {
              setCode(next)
              changePassword.reset()
            }}
            error={hasSubmitted ? (errors.code ?? serverErrors.code) : null}
          />
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <Button type="submit" variant="strong" size="form" isLoading={changePassword.isPending}>
          {!changePassword.isPending && <LockKeyIcon size={16} weight="bold" aria-hidden />}
          Đổi mật khẩu
        </Button>
        <p className="text-[13px] font-normal text-ink-3">API key cũng được đổi mới.</p>
      </div>
    </form>
  )
}
