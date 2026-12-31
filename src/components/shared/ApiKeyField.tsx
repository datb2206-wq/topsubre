import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { CopyButton } from '@/components/ui/CopyButton'
import { Field } from '@/components/ui/Field'
import { ReadOnlyInput } from '@/components/ui/Input'
import { useApiKey } from '@/hooks/use-account'

/** Ô API key, bấm con mắt để xem. Che bằng chữ thay vì type="password" để trình duyệt không hỏi lưu mật khẩu. */
export function ApiKeyField() {
  const { data, isError, refetch } = useApiKey()
  const [isVisible, setIsVisible] = useState(false)
  const apiKey = data?.apiKey ?? ''
  const ToggleIcon = isVisible ? EyeSlashIcon : EyeIcon
  return (
    <Field label="API Key">
      {(control) => (
        <div className="flex gap-2 max-sm:flex-wrap">
          <ReadOnlyInput
            {...control}
            value={isVisible ? apiKey : '•'.repeat(apiKey.length)}
            placeholder={isError ? 'Không tải được API key' : 'Đang tải...'}
          />
          {isError ? (
            <Button variant="outline" size="input" onClick={() => void refetch()}>
              Thử lại
            </Button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setIsVisible(!isVisible)}
                disabled={apiKey === ''}
                aria-label={isVisible ? 'Ẩn API key' : 'Hiện API key'}
                className="grid size-[46px] shrink-0 cursor-pointer place-items-center rounded-md border border-line bg-surface text-ink-2 transition-colors hover:border-primary hover:text-primary-ink disabled:pointer-events-none disabled:opacity-55"
              >
                <ToggleIcon size={18} aria-hidden />
              </button>
              <CopyButton look="strong" hasText value={apiKey} label="API key" className="max-sm:flex-1" />
            </>
          )}
        </div>
      )}
    </Field>
  )
}
