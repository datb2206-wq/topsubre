import { type SubmitEvent, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { AuthenticatorCodeField } from '@/components/shared/AuthenticatorCodeField'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Input, PasswordInput } from '@/components/ui/Input'
import { paths } from '@/config/paths'
import { useLogin } from '@/hooks/use-auth'
import { usePageTitle } from '@/hooks/use-page-title'
import { ApiError, IS_MOCK } from '@/lib/http'
import { RememberRow } from './RememberRow'

export function LoginPage() {
  usePageTitle('Đăng nhập')
  const login = useLogin()
  const location = useLocation()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [remember, setRemember] = useState(true)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [needsCode, setNeedsCode] = useState(false)
  // Lỗi ở ô mã hiện ngay dưới ô đó, các lỗi khác hiện chung phía trên nút.
  const codeError = login.error instanceof ApiError ? login.error.fieldErrors.code : undefined

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setHasSubmitted(true)
    if (!identifier.trim() || !password) return
    login.mutate(
      { identifier: identifier.trim(), password, remember, code: code || undefined },
      {
        onError: (error) => {
          if (error instanceof ApiError && error.fieldErrors.code) setNeedsCode(true)
        },
      },
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <h1 className="mt-8 mb-10 text-center text-2xl font-semibold text-ink">Đăng nhập</h1>
      <Field label="Tài khoản hoặc email" error={hasSubmitted && !identifier.trim() ? 'Vui lòng nhập tài khoản hoặc email' : null}>
        {(control) => (
          <Input
            {...control}
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
          />
        )}
      </Field>
      <Field label="Mật khẩu" error={hasSubmitted && !password ? 'Vui lòng nhập mật khẩu' : null}>
        {(control) => (
          <PasswordInput
            {...control}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Nhập mật khẩu"
            autoComplete="current-password"
          />
        )}
      </Field>
      {needsCode && <AuthenticatorCodeField value={code} onChange={setCode} error={codeError} />}
      <RememberRow isChecked={remember} onChange={setRemember} />
      {login.error && !codeError && (
        <p role="alert" className="rounded-md bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {login.error.message}
        </p>
      )}
      <Button type="submit" size="lg" block isLoading={login.isPending} className="relative mt-2 shine overflow-hidden">
        Đăng nhập
      </Button>
      {IS_MOCK && (
        <p className="rounded-md bg-primary/10 px-4 py-3 text-center text-sm leading-relaxed text-ink-2">
          Tài khoản dùng thử: <b className="font-semibold">demo</b> / <b className="font-semibold">demo1234</b>
          <br />
          Khu quản trị: <b className="font-semibold">admin</b> / <b className="font-semibold">admin1234</b>
        </p>
      )}
      <p className="pt-2 pb-4 text-center text-base">
        Không có tài khoản?{' '}
        <Link to={paths.register} state={location.state} className="text-primary-ink hover:underline">
          Đăng ký
        </Link>
      </p>
    </form>
  )
}
