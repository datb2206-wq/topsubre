import { type SubmitEvent, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { SupportLink } from '@/components/shared/SupportLink'
import { Button } from '@/components/ui/Button'
import { buttonClass } from '@/components/ui/button-styles'
import { Field } from '@/components/ui/Field'
import { Input, PasswordInput } from '@/components/ui/Input'
import { paths } from '@/config/paths'
import { useRegister } from '@/hooks/use-auth'
import { usePageTitle } from '@/hooks/use-page-title'
import { useSite } from '@/hooks/use-site'
import {
  PASSWORD_MIN_LENGTH,
  validateConfirmation,
  validateEmail,
  validateNewPassword,
  validateUsername,
} from '@/lib/account-rules'
import { ApiError } from '@/lib/http'
import { RememberRow } from './RememberRow'

function RegisterForm() {
  const register = useRegister()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [remember, setRemember] = useState(true)
  const [hasSubmitted, setHasSubmitted] = useState(false)

  const errors = {
    username: validateUsername(username.trim()),
    email: validateEmail(email),
    password: validateNewPassword(password),
    confirmation: validateConfirmation(password, confirmation),
  }
  const serverErrors = register.error instanceof ApiError ? register.error.fieldErrors : {}

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setHasSubmitted(true)
    if (Object.values(errors).some(Boolean)) return
    register.mutate({ username: username.trim(), email: email.trim(), password, remember })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <h1 className="mt-8 mb-10 text-center text-2xl font-semibold text-ink">Đăng ký</h1>
      <Field label="Tài khoản đăng nhập" error={hasSubmitted ? (errors.username ?? serverErrors.username) : null}>
        {(control) => (
          <Input
            {...control}
            value={username}
            onChange={(event) => {
              setUsername(event.target.value)
              register.reset()
            }}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
          />
        )}
      </Field>
      <Field label="Email" error={hasSubmitted ? (errors.email ?? serverErrors.email) : null}>
        {(control) => (
          <Input
            {...control}
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              register.reset()
            }}
            placeholder="Nhập email"
            autoComplete="email"
          />
        )}
      </Field>
      <Field label="Mật khẩu" error={hasSubmitted ? errors.password : null} hint={`Ít nhất ${PASSWORD_MIN_LENGTH} ký tự`}>
        {(control) => (
          <PasswordInput
            {...control}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Nhập mật khẩu"
            autoComplete="new-password"
          />
        )}
      </Field>
      <Field label="Nhập lại mật khẩu" error={hasSubmitted ? errors.confirmation : null}>
        {(control) => (
          <PasswordInput
            {...control}
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            placeholder="Nhập lại mật khẩu"
            autoComplete="new-password"
          />
        )}
      </Field>
      <RememberRow isChecked={remember} onChange={setRemember} />
      {register.error && Object.keys(serverErrors).length === 0 && (
        <p role="alert" className="rounded-md bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {register.error.message}
        </p>
      )}
      <Button type="submit" size="lg" block isLoading={register.isPending} className="relative mt-2 shine overflow-hidden">
        Đăng ký
      </Button>
      <p className="pt-2 pb-4 text-center text-base">
        Đã có tài khoản?{' '}
        <Link to={paths.login} state={location.state} className="text-primary-ink hover:underline">
          Đăng nhập
        </Link>
      </p>
    </form>
  )
}

function RegistrationClosed() {
  return (
    <div className="pt-8 pb-2 text-center">
      <h1 className="text-2xl font-semibold text-ink">Tạm ngừng đăng ký</h1>
      <p className="mt-4 mb-8 text-base leading-relaxed">
        Web đang không nhận tài khoản mới. Nếu cần mở tài khoản, hãy <SupportLink>nhắn bộ phận hỗ trợ</SupportLink>.
      </p>
      <Link to={paths.login} className={buttonClass({ size: 'lg', block: true })}>
        Về trang đăng nhập
      </Link>
    </div>
  )
}

export function RegisterPage() {
  usePageTitle('Đăng ký')
  const { isRegistrationOpen } = useSite()
  return isRegistrationOpen ? <RegisterForm /> : <RegistrationClosed />
}
