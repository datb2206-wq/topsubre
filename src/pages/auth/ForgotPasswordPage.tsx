import { type SubmitEvent, useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { paths } from '@/config/paths'
import { useForgotPassword } from '@/hooks/use-auth'
import { usePageTitle } from '@/hooks/use-page-title'
import { validateEmail } from '@/lib/account-rules'

export function ForgotPasswordPage() {
  usePageTitle('Quên mật khẩu')
  const forgotPassword = useForgotPassword()
  const [email, setEmail] = useState('')
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const emailError = validateEmail(email)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setHasSubmitted(true)
    if (!emailError) forgotPassword.mutate({ email: email.trim() })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <h1 className="mt-8 mb-6 text-center text-2xl font-semibold text-ink">Quên mật khẩu</h1>
      {forgotPassword.isSuccess ? (
        <p role="status" className="rounded-md bg-emerald-500/10 px-4 py-3 text-sm leading-relaxed text-emerald-800 dark:text-emerald-200">
          Nếu <b className="font-semibold break-all">{email.trim()}</b> đã đăng ký, hướng dẫn đặt lại mật khẩu sẽ được gửi tới email này trong vài phút.
        </p>
      ) : (
        <>
          <p className="text-sm leading-relaxed text-ink-3">Nhập email đã đăng ký, hệ thống sẽ gửi hướng dẫn đặt lại mật khẩu.</p>
          <Field label="Email" error={hasSubmitted ? emailError : null}>
            {(control) => (
              <Input
                {...control}
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Nhập email"
                autoComplete="email"
              />
            )}
          </Field>
          {forgotPassword.error && (
            <p role="alert" className="rounded-md bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
              {forgotPassword.error.message}
            </p>
          )}
          <Button type="submit" size="lg" block isLoading={forgotPassword.isPending} className="mt-2">
            Gửi hướng dẫn
          </Button>
        </>
      )}
      <p className="pt-2 pb-4 text-center text-base">
        <Link to={paths.login} className="text-primary-ink hover:underline">
          Quay lại đăng nhập
        </Link>
      </p>
    </form>
  )
}
