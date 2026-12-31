import { CaretDownIcon } from '@phosphor-icons/react'
import { type ReactNode, useId, useState } from 'react'
import { cn } from '@/lib/cn'
import { RowLayout, type RowContent } from './RowLayout'

interface ExpandButtonProps {
  /** Tên của dòng, ví dụ "đơn #100046". */
  label: string
  isOpen: boolean
  detailId: string
  onToggle: () => void
  className?: string
}

export function ExpandButton({ label, isOpen, detailId, onToggle, className }: ExpandButtonProps) {
  return (
    <button
      type="button"
      aria-label={`Chi tiết ${label}`}
      aria-expanded={isOpen}
      aria-controls={isOpen ? detailId : undefined}
      onClick={onToggle}
      className={cn('shrink-0 cursor-pointer text-ink-3 outline-none', className)}
    >
      <CaretDownIcon size={16} aria-hidden className={cn('transition-transform duration-200', isOpen && 'rotate-180')} />
    </button>
  )
}

/** Lớp phủ của nút trải kín cả dòng, nên bấm vào đâu cũng mở được chi tiết. Link và nút khác nằm trên lớp phủ này. */
const coverRowClass =
  'after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary'

const raiseControlsClass = '[&_:is(a,label)]:relative [&_:is(a,label)]:z-1 [&_button:not([aria-expanded])]:relative [&_button:not([aria-expanded])]:z-1'

interface RecordRowProps {
  content: RowContent
  label: string
  renderDetail: () => ReactNode
}

/** Một dòng trong danh sách, bấm vào để xem chi tiết ngay bên dưới. */
export function RecordRow({ content, label, renderDetail }: RecordRowProps) {
  const [isOpen, setIsOpen] = useState(false)
  const detailId = useId()
  return (
    <li className="border-line not-first:border-t">
      <div className={cn('relative transition-colors hover:bg-primary/3', raiseControlsClass)}>
        <RowLayout {...content}>
          <ExpandButton
            label={label}
            isOpen={isOpen}
            detailId={detailId}
            onToggle={() => setIsOpen(!isOpen)}
            className={cn('mt-1 @4xl/rows:mt-0 @4xl/rows:mr-1 @4xl/rows:ml-2', coverRowClass)}
          />
        </RowLayout>
      </div>
      {isOpen && (
        <div id={detailId} className="border-t border-dashed border-line bg-surface-2 px-4 py-4 @4xl/rows:px-5 @4xl/rows:pl-[82px]">
          {renderDetail()}
        </div>
      )}
    </li>
  )
}
