import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { AUTHENTICATOR_CODE_LENGTH } from '@/lib/account-rules'
import { IS_MOCK } from '@/lib/http'

interface AuthenticatorCodeFieldProps {
  value: string
  onChange: (code: string) => void
  error?: string | null
}

/** Ô nhập mã 6 số của ứng dụng xác thực, chỉ nhận số. */
export function AuthenticatorCodeField({ value, onChange, error }: AuthenticatorCodeFieldProps) {
  return (
    <Field label="Mã 6 số trong ứng dụng xác thực" error={error} hint={IS_MOCK && 'Bản dùng thử: nhập 6 số bất kỳ, trừ 000000.'}>
      {(control) => (
        <Input
          {...control}
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="123456"
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, AUTHENTICATOR_CODE_LENGTH))}
          className="tracking-[0.3em] tabular-nums"
        />
      )}
    </Field>
  )
}
