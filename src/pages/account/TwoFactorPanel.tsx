import { ShieldCheckIcon } from '@phosphor-icons/react'
import { QRCodeSVG } from 'qrcode.react'
import { type ReactNode, type SubmitEvent, useState } from 'react'
import { AuthenticatorCodeField } from '@/components/shared/AuthenticatorCodeField'
import { OnOffBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { ButtonStyleOptions } from '@/components/ui/button-styles'
import { CopyButton } from '@/components/ui/CopyButton'
import { useDisableTwoFactor, useEnableTwoFactor, useSetupTwoFactor } from '@/hooks/use-account'
import { AUTHENTICATOR_CODE_LENGTH } from '@/lib/account-rules'
import { toast } from '@/lib/toast'
import type { TwoFactorSetup, User } from '@/types'

interface CodeFormProps {
  submitLabel: string
  submitVariant: ButtonStyleOptions['variant']
  /** Bật hay tắt bảo mật 2 lớp với mã vừa nhập. */
  request: ReturnType<typeof useEnableTwoFactor>
  successMessage: string
  children?: ReactNode
}

function CodeForm({ submitLabel, submitVariant, request, successMessage, children }: CodeFormProps) {
  const [code, setCode] = useState('')

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    request.mutate({ code }, { onSuccess: () => toast.success(successMessage) })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full max-w-[340px] text-sm">
      <AuthenticatorCodeField
        value={code}
        onChange={(next) => {
          setCode(next)
          request.reset()
        }}
        error={request.error?.message}
      />
      <div className="mt-4 flex flex-wrap gap-2.5">
        <Button
          type="submit"
          variant={submitVariant}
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

function SetupSteps({ setup: { secret, otpauthUrl }, onCancel }: { setup: TwoFactorSetup; onCancel: () => void }) {
  const enable = useEnableTwoFactor()
  return (
    <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-[auto_minmax(0,1fr)] md:gap-8">
      <div className="mx-auto h-fit rounded-2xl border border-line bg-white p-4 shadow-sm">
        <QRCodeSVG value={otpauthUrl} size={168} level="M" title="Mã QR cho ứng dụng xác thực" className="block" />
      </div>
      <div>
        <ol className="mb-5 list-decimal space-y-2 pl-5 text-sm leading-relaxed font-normal marker:font-semibold marker:text-primary-ink">
          <li>Cài ứng dụng xác thực trên điện thoại.</li>
          <li>
            Quét mã QR, hoặc nhập tay khóa này:
            <span className="mt-1.5 flex items-center gap-2 rounded-lg border border-line bg-surface-2 py-1.5 pr-1.5 pl-3">
              <code className="min-w-0 flex-1 font-mono text-[13px] break-all text-ink">{secret}</code>
              <CopyButton value={secret} label="khóa" />
            </span>
          </li>
          <li>Nhập mã 6 số mà ứng dụng đang hiện.</li>
        </ol>
        <CodeForm submitLabel="Xác nhận" submitVariant="strong" request={enable} successMessage="Đã bật bảo mật 2 lớp">
          <Button variant="outline" size="form" onClick={onCancel}>
            Hủy
          </Button>
        </CodeForm>
      </div>
    </div>
  )
}

export function TwoFactorPanel({ user }: { user: User }) {
  const setup = useSetupTwoFactor()
  const disable = useDisableTwoFactor()

  if (user.hasTwoFactor) {
    return (
      <div className="flex flex-col items-start gap-5">
        <OnOffBadge isOn>Đang bật</OnOffBadge>
        <CodeForm submitLabel="Tắt bảo mật 2 lớp" submitVariant="danger" request={disable} successMessage="Đã tắt bảo mật 2 lớp" />
      </div>
    )
  }

  return (
    <div className="flex flex-col items-start gap-5">
      <OnOffBadge isOn={false}>Đang tắt</OnOffBadge>
      {setup.data ? (
        <SetupSteps setup={setup.data} onCancel={() => setup.reset()} />
      ) : (
        <Button
          variant="strong"
          size="form"
          isLoading={setup.isPending}
          onClick={() => setup.mutate(undefined, { onError: (error) => toast.error(error.message) })}
        >
          {!setup.isPending && <ShieldCheckIcon size={16} weight="bold" aria-hidden />}
          Bật bảo mật 2 lớp
        </Button>
      )}
    </div>
  )
}
