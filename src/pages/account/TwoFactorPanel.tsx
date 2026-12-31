import { DeviceMobileIcon, ShieldCheckIcon } from '@phosphor-icons/react'
import { QRCodeSVG } from 'qrcode.react'
import { type ReactNode, type SubmitEvent, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { CopyButton } from '@/components/ui/CopyButton'
import { Field } from '@/components/ui/Field'
import { CodeInput } from '@/components/ui/Input'
import { useDisableTwoFactor, useEnableTwoFactor, useSetupTwoFactor } from '@/hooks/use-account'
import { AUTHENTICATOR_CODE_LENGTH } from '@/lib/account-rules'
import { IS_MOCK } from '@/lib/http'
import { toast } from '@/lib/toast'
import type { User } from '@/types'

interface CodeFormProps {
  submitLabel: string
  /** Bật hay tắt bảo mật 2 lớp với mã vừa nhập. */
  request: ReturnType<typeof useEnableTwoFactor>
  successMessage: string
  children?: ReactNode
}

function CodeForm({ submitLabel, request, successMessage, children }: CodeFormProps) {
  const [code, setCode] = useState('')

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    request.mutate({ code }, { onSuccess: () => toast.success(successMessage) })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-[340px] text-sm">
      <Field label="Mã 6 số trong ứng dụng" error={request.error?.message} hint={IS_MOCK && 'Bản dùng thử: nhập 6 số bất kỳ, trừ 000000.'}>
        {(control) => (
          <CodeInput
            {...control}
            value={code}
            onCodeChange={(next) => {
              setCode(next)
              request.reset()
            }}
          />
        )}
      </Field>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <Button
          type="submit"
          variant="strong"
          size="form"
          isLoading={request.isPending}
          disabled={code.length !== AUTHENTICATOR_CODE_LENGTH}
        >
          {submitLabel}
        </Button>
        {children}
      </div>
    </form>
  )
}

export function TwoFactorPanel({ user }: { user: User }) {
  const setup = useSetupTwoFactor()
  const enable = useEnableTwoFactor()
  const disable = useDisableTwoFactor()

  if (user.hasTwoFactor) {
    return (
      <>
        <p className="mb-5 flex items-center gap-2.5 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300">
          <ShieldCheckIcon size={20} weight="fill" aria-hidden className="shrink-0" />
          Bảo mật 2 lớp đang bật. Muốn tắt, nhập mã trong ứng dụng xác thực.
        </p>
        <CodeForm submitLabel="Tắt bảo mật 2 lớp" request={disable} successMessage="Đã tắt bảo mật 2 lớp" />
      </>
    )
  }

  if (!setup.data) {
    return (
      <Button
        variant="strong"
        size="form"
        isLoading={setup.isPending}
        onClick={() => setup.mutate(undefined, { onError: (error) => toast.error(error.message) })}
      >
        <DeviceMobileIcon size={18} weight="bold" aria-hidden />
        Bắt đầu cài đặt
      </Button>
    )
  }

  const { secret, otpauthUrl } = setup.data
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-[auto_minmax(0,1fr)] md:gap-8">
      <div className="mx-auto h-fit rounded-2xl border border-line bg-white p-4 shadow-sm">
        <QRCodeSVG value={otpauthUrl} size={168} level="M" title="Mã QR cho ứng dụng xác thực" className="block" />
      </div>
      <div>
        <ol className="mb-5 list-decimal space-y-2 pl-5 text-sm leading-relaxed font-normal marker:font-semibold marker:text-primary-ink">
          <li>Cài ứng dụng xác thực trên điện thoại, ví dụ Google Authenticator.</li>
          <li>
            Quét mã QR, hoặc nhập tay khóa này:
            <span className="mt-1.5 flex items-center gap-2 rounded-lg border border-line bg-surface-2 py-1.5 pr-1.5 pl-3">
              <code className="min-w-0 flex-1 font-mono text-[13px] break-all text-ink">{secret}</code>
              <CopyButton value={secret} label="khóa" />
            </span>
          </li>
          <li>Nhập mã 6 số mà ứng dụng đang hiện.</li>
        </ol>
        <CodeForm submitLabel="Bật bảo mật 2 lớp" request={enable} successMessage="Đã bật bảo mật 2 lớp">
          <Button variant="outline" size="form" onClick={() => setup.reset()}>
            Hủy
          </Button>
        </CodeForm>
      </div>
    </div>
  )
}
