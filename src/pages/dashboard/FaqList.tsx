import { CaretDownIcon, QuestionIcon } from '@phosphor-icons/react'
import { RichText } from '@/components/shared/RichText'
import { Card } from '@/components/ui/Card'
import { useFaqs } from '@/hooks/use-content'

export function FaqList() {
  const { data: faqs } = useFaqs()
  if (!faqs || faqs.length === 0) return null
  return (
    <Card title="Câu hỏi thường gặp" icon={QuestionIcon} bodyClassName="space-y-2 p-3">
      {faqs.map((faq) => (
        <details key={faq.id} name="faq" className="group smooth-details rounded-xl bg-ink-3/4 transition-colors open:bg-primary/8">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-xl p-2.5 text-xs leading-relaxed text-ink-2 transition-colors group-open:text-primary-ink hover:bg-primary/5 [&::-webkit-details-marker]:hidden">
            {faq.question}
            <CaretDownIcon size={12} weight="bold" aria-hidden className="shrink-0 text-ink-3 transition-transform group-open:rotate-180" />
          </summary>
          <p className="px-2.5 pb-3 text-xs leading-relaxed whitespace-pre-line text-ink-3">
            <RichText text={faq.answer} />
          </p>
        </details>
      ))}
    </Card>
  )
}
