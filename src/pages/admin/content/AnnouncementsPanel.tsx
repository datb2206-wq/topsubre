import { MegaphoneIcon } from '@phosphor-icons/react'
import { SwitchField, TextareaField, TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { RichText } from '@/components/shared/RichText'
import { Badge } from '@/components/ui/Badge'
import { useAdminForm } from '@/hooks/use-admin-form'
import { useAnnouncements } from '@/hooks/use-content'
import type { DialogProps } from '@/hooks/use-dialog'
import { validateRequired } from '@/lib/admin-rules'
import { formatDateTime } from '@/lib/format'
import { adminService } from '@/services/admin'
import type { Announcement, AnnouncementInput } from '@/types'
import { ContentList } from './ContentList'

function AnnouncementModal({ announcement, ...dialog }: DialogProps & { announcement?: Announcement }) {
  const form = useAdminForm<AnnouncementInput>({
    initial: { title: announcement?.title ?? '', content: announcement?.content ?? '', isPopup: announcement?.isPopup ?? false },
    validate: ({ title, content }) => ({ title: validateRequired(title, 'tiêu đề'), content: validateRequired(content, 'nội dung') }),
    send: (values) => adminService.saveAnnouncement(announcement?.id ?? null, values),
    message: announcement ? 'Đã lưu thông báo' : 'Đã đăng thông báo',
    onSaved: dialog.onClose,
  })
  return (
    <FormModal
      {...dialog}
      size="lg"
      title={announcement ? 'Sửa thông báo' : 'Thêm thông báo'}
      icon={MegaphoneIcon}
      submitLabel={announcement ? 'Lưu' : 'Đăng'}
      form={form}
    >
      <TextField label="Tiêu đề" maxLength={120} {...form.field('title')} />
      <TextareaField
        label="Nội dung"
        hint="Chữ đậm viết **như thế này**, link tự bấm được."
        rows={7}
        maxLength={3000}
        {...form.field('content')}
      />
      <SwitchField
        label="Hiện thành cửa sổ khi khách mở trang chủ"
        hint="Chỉ thông báo mới nhất có bật mục này được hiện, mỗi khách thấy một lần."
        {...form.field('isPopup')}
      />
    </FormModal>
  )
}

export function AnnouncementsPanel() {
  return (
    <ContentList
      query={useAnnouncements()}
      unit="thông báo"
      hint="Hiện ở trang chủ, mới nhất đứng trên."
      titleOf={({ title }) => title}
      remove={adminService.deleteAnnouncement}
      renderForm={(announcement, props) => <AnnouncementModal announcement={announcement} {...props} />}
      renderItem={({ title, content, author, isPopup, createdAt }) => (
        <>
          <h2 className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-ink">
            {title}
            {isPopup && <Badge tone="info">Cửa sổ</Badge>}
          </h2>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed font-normal text-ink-2">
            <RichText text={content} />
          </p>
          <p className="mt-1.5 text-[13px] font-normal text-ink-3">
            {author}, {formatDateTime(createdAt)}
          </p>
        </>
      )}
    />
  )
}
