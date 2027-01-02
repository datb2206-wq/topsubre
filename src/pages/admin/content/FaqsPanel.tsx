import { QuestionIcon } from '@phosphor-icons/react'
import { TextareaField, TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { RichText } from '@/components/shared/RichText'
import { useAdminForm } from '@/hooks/use-admin-form'
import { useFaqs } from '@/hooks/use-content'
import type { DialogProps } from '@/hooks/use-dialog'
import { validateRequired } from '@/lib/admin-rules'
import { adminService } from '@/services/admin'
import type { Faq, FaqInput } from '@/types'
import { ContentList } from './ContentList'

function FaqModal({ faq, ...dialog }: DialogProps & { faq?: Faq }) {
  const form = useAdminForm<FaqInput>({
    initial: { question: faq?.question ?? '', answer: faq?.answer ?? '' },
    validate: ({ question, answer }) => ({ question: validateRequired(question, 'câu hỏi'), answer: validateRequired(answer, 'câu trả lời') }),
    send: (values) => adminService.saveFaq(faq?.id ?? null, values),
    message: faq ? 'Đã lưu câu hỏi' : 'Đã thêm câu hỏi',
    onSaved: dialog.onClose,
  })
  return (
    <FormModal {...dialog} title={faq ? 'Sửa câu hỏi' : 'Thêm câu hỏi'} icon={QuestionIcon} form={form}>
      <TextField label="Câu hỏi" maxLength={160} {...form.field('question')} />
      <TextareaField label="Trả lời" rows={6} maxLength={1000} {...form.field('answer')} />
    </FormModal>
  )
}

export function FaqsPanel() {
  return (
    <ContentList
      query={useFaqs()}
      unit="câu hỏi"
      hint="Hiện ở cột phải trang chủ."
      titleOf={({ question }) => question}
      remove={adminService.deleteFaq}
      renderForm={(faq, props) => <FaqModal faq={faq} {...props} />}
      renderItem={({ question, answer }) => (
        <>
          <h2 className="text-[15px] font-semibold text-ink">{question}</h2>
          <p className="mt-1 text-sm leading-relaxed font-normal whitespace-pre-line text-ink-2">
            <RichText text={answer} />
          </p>
        </>
      )}
    />
  )
}
