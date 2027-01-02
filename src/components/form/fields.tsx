/** Các ô nhập của khu quản trị. Gắn vào form bằng cách truyền thẳng {...form.field('ten')}. */
import { type ComponentProps, type ReactNode, useLayoutEffect, useRef } from 'react'
import { Field } from '@/components/ui/Field'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { SwitchTrack } from '@/components/ui/SwitchTrack'
import type { FieldBinding } from '@/hooks/use-admin-form'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'

interface FieldProps<V> extends FieldBinding<V> {
  label: string
  isLabelHidden?: boolean
  hint?: ReactNode
}

type InputProps = Pick<ComponentProps<'input'>, 'type' | 'placeholder' | 'maxLength' | 'autoComplete' | 'inputMode' | 'spellCheck' | 'className'>

export function TextField({ label, isLabelHidden, hint, error, value, onChange, autoComplete = 'off', ...props }: FieldProps<string> & InputProps) {
  return (
    <Field label={label} isLabelHidden={isLabelHidden} hint={hint} error={error}>
      {(control) => <Input {...control} {...props} autoComplete={autoComplete} value={value} onChange={(event) => onChange(event.target.value)} />}
    </Field>
  )
}

export function TextareaField({
  label,
  isLabelHidden,
  hint,
  error,
  value,
  onChange,
  ...props
}: FieldProps<string> & Pick<ComponentProps<'textarea'>, 'rows' | 'placeholder' | 'maxLength' | 'className'>) {
  return (
    <Field label={label} isLabelHidden={isLabelHidden} hint={hint} error={error}>
      {(control) => <Textarea {...control} {...props} value={value} onChange={(event) => onChange(event.target.value)} />}
    </Field>
  )
}

const MAX_DIGITS = 12
const countDigits = (text: string) => text.replace(/\D/g, '').length

/**
 * Giữ con trỏ đứng đúng chỗ khi dấu chấm hàng nghìn được thêm vào hay bớt đi.
 * Không có bước này thì sửa một số ở giữa, chữ số gõ tiếp theo sẽ rơi xuống cuối.
 */
function useStableCaret(text: string) {
  const ref = useRef<HTMLInputElement>(null)
  const digitsAfterCaret = useRef<number | null>(null)
  useLayoutEffect(() => {
    if (digitsAfterCaret.current === null) return
    let position = text.length
    while (position > 0 && countDigits(text.slice(position)) < digitsAfterCaret.current) position--
    ref.current?.setSelectionRange(position, position)
    digitsAfterCaret.current = null
  })
  const remember = (input: HTMLInputElement) => {
    digitsAfterCaret.current = countDigits(input.value.slice(input.selectionStart ?? input.value.length))
  }
  return [ref, remember] as const
}

interface NumberFieldProps extends FieldProps<number> {
  /** Đơn vị đứng cuối ô, ví dụ VNĐ hay %. */
  unit?: string
  placeholder?: string
}

/** Ô nhập số nguyên từ 0 trở lên, tự tách hàng nghìn. */
export function NumberField({ label, isLabelHidden, hint, error, value, onChange, unit, placeholder = '0' }: NumberFieldProps) {
  const text = value === 0 ? '' : formatNumber(value)
  const [ref, rememberCaret] = useStableCaret(text)
  return (
    <Field label={label} isLabelHidden={isLabelHidden} hint={hint} error={error}>
      {(control) => (
        <div className="relative">
          <Input
            {...control}
            ref={ref}
            inputMode="numeric"
            autoComplete="off"
            placeholder={placeholder}
            value={text}
            onChange={({ target }) => {
              rememberCaret(target)
              onChange(Number(target.value.replace(/\D/g, '').slice(0, MAX_DIGITS)))
            }}
            className={cn('tabular-nums', unit && 'pr-16')}
          />
          {unit && (
            <span aria-hidden className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-ink-3">
              {unit}
            </span>
          )}
        </div>
      )}
    </Field>
  )
}

export interface SelectOption<V> {
  value: V
  label: string
}

export function SelectField<V extends string | number | null>({
  label,
  isLabelHidden,
  hint,
  error,
  value,
  onChange,
  options,
  placeholder,
}: FieldProps<V> & { options: SelectOption<V>[]; placeholder?: string }) {
  return (
    <Field label={label} isLabelHidden={isLabelHidden} hint={hint} error={error}>
      {(control) => (
        <Select
          {...control}
          value={options.findIndex((option) => option.value === value)}
          onChange={(event) => {
            const option = options[Number(event.target.value)]
            if (option) onChange(option.value)
          }}
        >
          {placeholder && (
            <option value={-1} disabled>
              {placeholder}
            </option>
          )}
          {options.map((option, index) => (
            <option key={String(option.value)} value={index}>
              {option.label}
            </option>
          ))}
        </Select>
      )}
    </Field>
  )
}

/** Mục bật tắt, bấm vào đâu trong khung cũng được. */
export function SwitchField({ label, hint, value, onChange }: FieldProps<boolean>) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      onClick={() => onChange(!value)}
      className="flex w-full cursor-pointer items-center gap-4 rounded-md border border-line bg-surface px-4 py-3 text-left transition-colors hover:border-primary"
    >
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">{label}</span>
        {hint && <span className="mt-0.5 block text-[13px] leading-snug font-normal text-ink-3">{hint}</span>}
      </span>
      <SwitchTrack isOn={value} />
    </button>
  )
}
