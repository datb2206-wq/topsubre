import { type ReactNode, useId } from 'react'

export interface FieldControlProps {
  id: string
  'aria-describedby': string | undefined
  'aria-invalid': true | undefined
}

interface FieldProps {
  label: string
  error?: string | null
  hint?: ReactNode
  /** Nhận sẵn id và thuộc tính trợ năng để gắn vào ô nhập. */
  children: (control: FieldControlProps) => ReactNode
}

export function Field({ label, error, hint, children }: FieldProps) {
  const id = useId()
  const messageId = `${id}-message`
  const message = error ?? hint
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-semibold text-ink">
        {label}
      </label>
      {children({
        id,
        'aria-describedby': message ? messageId : undefined,
        'aria-invalid': error ? true : undefined,
      })}
      {message && (
        <p id={messageId} className={error ? 'mt-1.5 text-[13px] text-red-600 dark:text-red-400' : 'mt-1.5 text-[13px] text-ink-3'}>
          {message}
        </p>
      )}
    </div>
  )
}
