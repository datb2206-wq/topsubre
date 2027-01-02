import { NoteIcon } from '@phosphor-icons/react'
import { TextareaField } from '@/components/form/fields'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useAdminForm } from '@/hooks/use-admin-form'
import { splitLines } from '@/lib/text'
import { adminService } from '@/services/admin'

/** Lưu ý ở đầu trang nạp tiền. */
export function DepositNotesForm({ notes }: { notes: string[] }) {
  const form = useAdminForm({
    initial: { text: notes.join('\n') },
    send: ({ text }) => adminService.updateDepositNotes(splitLines(text)),
    message: 'Đã lưu lưu ý',
  })
  return (
    <Card title="Lưu ý ở trang nạp tiền" icon={NoteIcon} bodyClassName="p-4 sm:p-6">
      <form onSubmit={form.handleSubmit} noValidate className="space-y-4 text-sm">
        <TextareaField
          label="Nội dung"
          hint="Mỗi dòng một lưu ý. Đổi khuyến mãi thì nhớ sửa cả dòng nói về khuyến mãi ở đây."
          rows={7}
          maxLength={2000}
          {...form.field('text')}
        />
        <Button type="submit" variant="strong" isLoading={form.isPending}>
          Lưu lưu ý
        </Button>
      </form>
    </Card>
  )
}
