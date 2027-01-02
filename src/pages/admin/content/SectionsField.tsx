import { TextareaField } from '@/components/form/fields'
import type { FieldBinding } from '@/hooks/use-admin-form'

/** Ô nhập nội dung chia thành nhiều phần có tiêu đề, dùng cho bài viết và điều khoản. */
export function SectionsField(props: FieldBinding<string>) {
  return (
    <TextareaField
      label="Nội dung"
      hint="Dòng bắt đầu bằng ## là tiêu đề của một phần, mỗi dòng còn lại là một ý. Chữ đậm viết **như thế này**, link tự bấm được."
      placeholder={'## Tiêu đề phần\nÝ thứ nhất\nÝ thứ hai'}
      rows={14}
      maxLength={20_000}
      {...props}
    />
  )
}
