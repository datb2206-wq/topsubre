import { ScrollIcon } from '@phosphor-icons/react'
import { TextareaField } from '@/components/form/fields'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/ui/States'
import { useAdminForm } from '@/hooks/use-admin-form'
import { useTerms } from '@/hooks/use-content'
import { sectionsToText, textToSections, validateSections } from '@/lib/sections'
import { adminService } from '@/services/admin'
import type { Terms } from '@/types'
import { SectionsField } from './SectionsField'

function TermsForm({ terms }: { terms: Terms }) {
  const form = useAdminForm({
    initial: { text: sectionsToText(terms.sections), note: terms.note },
    validate: ({ text }) => ({ text: validateSections(text) }),
    send: ({ text, note }) => adminService.updateTerms({ sections: textToSections(text), note: note.trim() }),
    message: 'Đã lưu điều khoản',
  })
  return (
    <form onSubmit={form.handleSubmit} noValidate className="space-y-4 text-sm">
      <SectionsField {...form.field('text')} />
      <TextareaField label="Ghi chú cuối trang" hint="Có thể bỏ trống." rows={3} maxLength={1000} {...form.field('note')} />
      <Button type="submit" variant="strong" size="form" isLoading={form.isPending}>
        Lưu điều khoản
      </Button>
    </form>
  )
}

export function TermsPanel() {
  const { data: terms, isError, refetch } = useTerms()
  return (
    <Card title="Điều khoản sử dụng" icon={ScrollIcon} bodyClassName="p-4 sm:p-6">
      {isError ? <ErrorState onRetry={() => void refetch()} /> : terms ? <TermsForm terms={terms} /> : <Skeleton className="h-96" />}
    </Card>
  )
}
