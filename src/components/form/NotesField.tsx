import { PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import type { ServiceNote } from '@/types'
import { SelectField, TextareaField } from './fields'

const toneOptions: Array<{ value: ServiceNote['tone']; label: string }> = [
  { value: 'warning', label: 'Cảnh báo (đỏ)' },
  { value: 'guide', label: 'Hướng dẫn (xanh)' },
]

interface NotesFieldProps {
  value: ServiceNote[]
  onChange: (notes: ServiceNote[]) => void
}

/** Danh sách lưu ý của dịch vụ, thêm bớt được từng dòng. */
export function NotesField({ value, onChange }: NotesFieldProps) {
  const change = (index: number, next: Partial<ServiceNote>) => onChange(value.map((note, at) => (at === index ? { ...note, ...next } : note)))
  return (
    <div className="space-y-3">
      {value.map((note, index) => (
        <div key={index} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 sm:grid-cols-[200px_minmax(0,1fr)_auto]">
          <SelectField
            label={`Loại lưu ý ${index + 1}`}
            isLabelHidden
            options={toneOptions}
            value={note.tone}
            onChange={(tone) => change(index, { tone })}
          />
          <div className="max-sm:order-last max-sm:col-span-2">
            <TextareaField
              label={`Nội dung lưu ý ${index + 1}`}
              isLabelHidden
              rows={2}
              maxLength={500}
              className="min-h-[46px]"
              value={note.text}
              onChange={(text) => change(index, { text })}
            />
          </div>
          <span className="grid h-[46px] place-items-center">
            <IconButton icon={TrashIcon} label={`Xóa lưu ý ${index + 1}`} isDanger onClick={() => onChange(value.filter((_, at) => at !== index))} />
          </span>
        </div>
      ))}
      <Button variant="soft" size="sm" onClick={() => onChange([...value, { tone: 'guide', text: '' }])}>
        <PlusIcon size={15} weight="bold" aria-hidden />
        Thêm lưu ý
      </Button>
    </div>
  )
}
