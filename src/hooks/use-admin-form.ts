import { type SubmitEvent, useState } from 'react'
import { fieldErrorsOf, useAdminMutation } from './use-admin'

/** Những thứ một ô nhập cần, truyền thẳng vào các component trong components/form. */
export interface FieldBinding<V> {
  value: V
  onChange: (value: V) => void
  error?: string | null
}

interface FormOptions<Values, Result> {
  initial: Values
  /** Lỗi của từng ô, null là hợp lệ. */
  validate?: (values: Values) => Partial<Record<keyof Values, string | null>>
  send: (values: Values) => Promise<Result>
  /** Lời báo khi lưu xong. */
  message: string
  onSaved?: (result: Result) => void
}

/** Đưa con trỏ tới ô lỗi đầu tiên, vì ô đó có thể đang nằm ngoài màn hình. */
function focusFirstError(form: HTMLFormElement) {
  requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid]')?.focus())
}

/** Form trong khu quản trị: giữ giá trị các ô, kiểm tra, gửi đi và hiện lỗi đúng chỗ. */
export function useAdminForm<Values extends object, Result = unknown>({
  initial,
  validate,
  send,
  message,
  onSaved,
}: FormOptions<Values, Result>) {
  const mutation = useAdminMutation(send, message)
  const [values, setValues] = useState(initial)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const errors: Partial<Record<keyof Values, string | null>> = validate?.(values) ?? {}
  const serverErrors = fieldErrorsOf(mutation.error)

  function change(next: Partial<Values>) {
    setValues((current) => ({ ...current, ...next }))
    if (mutation.isError) mutation.reset()
  }

  return {
    values,
    /** Đổi một hay nhiều ô cùng lúc. */
    change,
    field: <K extends keyof Values>(key: K): FieldBinding<Values[K]> => ({
      value: values[key],
      onChange: (value) => change({ [key]: value } as unknown as Partial<Values>),
      error: (hasSubmitted ? errors[key] : null) ?? serverErrors[String(key)],
    }),
    isPending: mutation.isPending,
    handleSubmit: (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault()
      const form = event.currentTarget
      setHasSubmitted(true)
      if (Object.values(errors).some(Boolean)) return focusFirstError(form)
      mutation.mutate(values, { onSuccess: onSaved, onError: () => focusFirstError(form) })
    },
  }
}
