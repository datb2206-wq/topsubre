import { ImageIcon, UploadSimpleIcon } from '@phosphor-icons/react'
import { useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { buttonClass } from '@/components/ui/button-styles'
import { Field } from '@/components/ui/Field'
import { Spinner } from '@/components/ui/Spinner'
import type { FieldBinding } from '@/hooks/use-admin-form'
import { cn } from '@/lib/cn'
import { adminService } from '@/services/admin'

/** Không nhận SVG, vì trong file SVG có thể giấu mã chạy trên trình duyệt của khách. */
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
const MAX_MEGABYTES = 3

function readDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Không đọc được file này'))
    reader.readAsDataURL(file)
  })
}

async function uploadImage(file: File): Promise<string> {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error('Chỉ nhận ảnh PNG, JPG, WEBP hoặc GIF')
  if (file.size > MAX_MEGABYTES * 1024 * 1024) throw new Error(`Ảnh nặng quá ${MAX_MEGABYTES} MB, hãy chọn ảnh nhẹ hơn`)
  const { url } = await adminService.upload({ fileName: file.name, dataUrl: await readDataUrl(file) })
  return url
}

interface ImageFieldProps extends FieldBinding<string> {
  label: string
  hint: string
  /** Tỉ lệ của ảnh khi hiện trên web, ví dụ aspect-video. */
  frameClassName: string
  /** Không bắt buộc có ảnh, nên có thêm nút bỏ ảnh. */
  isOptional?: boolean
}

/** Chọn ảnh từ máy và tải lên. Giá trị là địa chỉ ảnh, chuỗi rỗng là chưa có ảnh. */
export function ImageField({ label, hint, error, value, onChange, frameClassName, isOptional = false }: ImageFieldProps) {
  const upload = useMutation({ mutationFn: uploadImage, onSuccess: onChange })
  const frameClass = cn('w-full rounded-lg border border-line', frameClassName)
  return (
    <Field label={label} hint={hint} error={upload.error?.message ?? error}>
      {(control) => (
        <div className="relative space-y-2.5">
          {value ? (
            <img src={value} alt="" className={cn(frameClass, 'object-cover')} />
          ) : (
            <span aria-hidden className={cn(frameClass, 'grid place-items-center border-dashed text-ink-3')}>
              <ImageIcon size={28} weight="duotone" />
            </span>
          )}
          <div className="flex flex-wrap gap-2">
            <input
              {...control}
              type="file"
              accept={IMAGE_TYPES.join(',')}
              disabled={upload.isPending}
              onChange={({ target }) => {
                const file = target.files?.[0]
                // Xóa lựa chọn, để chọn lại đúng file vừa rồi vẫn được tính.
                target.value = ''
                if (file) upload.mutate(file)
              }}
              className="peer sr-only"
            />
            <label
              htmlFor={control.id}
              className={cn(
                buttonClass({ variant: 'outline', size: 'sm' }),
                'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary peer-disabled:cursor-not-allowed peer-disabled:opacity-55',
              )}
            >
              {upload.isPending ? <Spinner /> : <UploadSimpleIcon size={16} aria-hidden />}
              {value ? 'Đổi ảnh' : 'Chọn ảnh'}
            </label>
            {isOptional && value && (
              <Button variant="outline" size="sm" onClick={() => onChange('')}>
                Bỏ ảnh
              </Button>
            )}
          </div>
        </div>
      )}
    </Field>
  )
}
