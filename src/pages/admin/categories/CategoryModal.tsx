import { ListBulletsIcon } from '@phosphor-icons/react'
import { SelectField, SwitchField, TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { NotesField } from '@/components/form/NotesField'
import { formTypeLabels } from '@/config/admin'
import { useAdminForm } from '@/hooks/use-admin-form'
import type { DialogProps } from '@/hooks/use-dialog'
import { toSlug, validateRequired, validateSlug } from '@/lib/admin-rules'
import { adminService } from '@/services/admin'
import type { CategoryInput, OrderFormType, Platform, ServiceCategory } from '@/types'

const formTypeOptions = (Object.keys(formTypeLabels) as OrderFormType[]).map((value) => ({ value, label: formTypeLabels[value].label }))

const emptyCategory: Omit<CategoryInput, 'platformId'> = {
  slug: '',
  name: '',
  formType: 'default',
  linkPlaceholder: '',
  notes: [],
  isActive: true,
}

const toInput = ({ id: _id, sortOrder: _sortOrder, ...input }: ServiceCategory): CategoryInput => input

interface CategoryModalProps extends DialogProps {
  platforms: Platform[]
  /** Nền tảng chọn sẵn khi thêm mới. */
  platformId: number
  /** Danh mục đang sửa, không có là thêm mới. */
  category?: ServiceCategory
}

/** Form thêm hoặc sửa một danh mục dịch vụ. */
export function CategoryModal({ platforms, platformId, category, ...dialog }: CategoryModalProps) {
  const form = useAdminForm<CategoryInput>({
    initial: category ? toInput(category) : { ...emptyCategory, platformId },
    validate: ({ name, slug }) => ({ name: validateRequired(name, 'tên danh mục'), slug: validateSlug(slug) }),
    send: ({ notes, ...values }) => adminService.saveCategory(category?.id ?? null, { ...values, notes: notes.filter((note) => note.text.trim() !== '') }),
    message: category ? 'Đã lưu danh mục' : 'Đã thêm danh mục',
    onSaved: dialog.onClose,
  })
  const { name, slug, formType, notes } = form.values
  return (
    <FormModal {...dialog} size="lg" title={category ? `Sửa ${category.name}` : 'Thêm danh mục'} icon={ListBulletsIcon} form={form}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField label="Nền tảng" options={platforms.map(({ id, name: label }) => ({ value: id, label }))} {...form.field('platformId')} />
        <SelectField label="Form đặt đơn" options={formTypeOptions} hint={formTypeLabels[formType].hint} {...form.field('formType')} />
        <TextField
          label="Tên danh mục"
          placeholder="Ví dụ: Tăng Like Bài Viết"
          maxLength={60}
          {...form.field('name')}
          onChange={(next) => form.change({ name: next, ...(!category && slug === toSlug(name) && { slug: toSlug(next) }) })}
        />
        <TextField
          label="Đường dẫn"
          hint={category && 'Đổi đường dẫn thì link cũ khách đã lưu sẽ hỏng.'}
          maxLength={60}
          spellCheck={false}
          {...form.field('slug')}
        />
      </div>
      <TextField
        label="Chữ gợi ý trong ô nhập link"
        placeholder="Ví dụ: https://www.facebook.com/..."
        maxLength={120}
        {...form.field('linkPlaceholder')}
      />
      <div>
        <p className="mb-2 font-semibold text-ink">Lưu ý riêng của danh mục</p>
        <NotesField value={notes} onChange={(next) => form.change({ notes: next })} />
      </div>
      <SwitchField label="Hiện trên web" hint="Tắt thì khách không thấy danh mục này." {...form.field('isActive')} />
    </FormModal>
  )
}
