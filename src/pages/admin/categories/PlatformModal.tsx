import { SquaresFourIcon } from '@phosphor-icons/react'
import { SwitchField, TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { PlatformIcon } from '@/components/shared/PlatformIcon'
import { useAdminForm } from '@/hooks/use-admin-form'
import type { DialogProps } from '@/hooks/use-dialog'
import { toSlug, validateRequired, validateSlug } from '@/lib/admin-rules'
import { adminService } from '@/services/admin'
import type { Platform, PlatformInput } from '@/types'

/** Form thêm hoặc sửa một nền tảng. */
export function PlatformModal({ platform, ...dialog }: DialogProps & { platform?: Platform }) {
  const form = useAdminForm<PlatformInput>({
    initial: { name: platform?.name ?? '', slug: platform?.slug ?? '', isActive: platform?.isActive ?? true },
    validate: ({ name, slug }) => ({ name: validateRequired(name, 'tên nền tảng'), slug: validateSlug(slug) }),
    send: (values) => adminService.savePlatform(platform?.id ?? null, values),
    message: platform ? 'Đã lưu nền tảng' : 'Đã thêm nền tảng',
    onSaved: dialog.onClose,
  })
  const { name, slug } = form.values
  return (
    <FormModal {...dialog} title={platform ? `Sửa ${platform.name}` : 'Thêm nền tảng'} icon={SquaresFourIcon} form={form}>
      <TextField
        label="Tên nền tảng"
        maxLength={40}
        {...form.field('name')}
        // Chưa tự sửa đường dẫn thì đường dẫn đổi theo tên.
        onChange={(next) => form.change({ name: next, ...(!platform && slug === toSlug(name) && { slug: toSlug(next) }) })}
      />
      <TextField
        label="Đường dẫn"
        hint={
          <span className="flex items-center gap-2">
            <PlatformIcon slug={slug} size={20} />
            {platform ? 'Đổi đường dẫn thì link cũ khách đã lưu sẽ hỏng. ' : ''}Icon tự chọn theo đường dẫn, ví dụ facebook, tiktok.
          </span>
        }
        maxLength={40}
        spellCheck={false}
        {...form.field('slug')}
      />
      <SwitchField label="Hiện trên web" hint="Tắt thì khách không thấy nền tảng này và mọi danh mục bên trong." {...form.field('isActive')} />
    </FormModal>
  )
}
