import { XIcon, type Icon } from '@phosphor-icons/react'
import { type ReactNode, useId, useLayoutEffect, useRef } from 'react'
import { cn } from '@/lib/cn'

interface DialogProps {
  isOpen: boolean
  onClose: () => void
  labelledBy?: string
  label?: string
  className: string
  children: ReactNode
}

/** Bọc thẻ <dialog> gốc của trình duyệt: có sẵn bẫy focus, phím Esc và lớp phủ. */
function Dialog({ isOpen, onClose, labelledBy, label, className, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  // Không giới hạn phụ thuộc: trình duyệt có lúc tự đóng dialog, nên lần dựng nào cũng đối chiếu lại với isOpen.
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  })

  return (
    // Phím Esc và focus do trình duyệt tự xử lý cho thẻ dialog.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      aria-label={label}
      onCancel={(event) => {
        // Phím Esc: để isOpen quyết định việc đóng, giống như bấm nút Đóng.
        event.preventDefault()
        onClose()
      }}
      onClose={(event) => {
        // Bấm Esc hai lần liền thì trình duyệt đóng thẳng, không qua onCancel.
        if (isOpen && !event.currentTarget.open) onClose()
      }}
      onClick={(event) => {
        // Bấm vào lớp phủ thì target chính là thẻ dialog.
        if (event.target === event.currentTarget) onClose()
      }}
      className={cn('dialog p-0 text-ink-2', className)}
    >
      {children}
    </dialog>
  )
}

const modalWidths = { md: 'max-w-[500px]', lg: 'max-w-[800px]' }

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  icon?: Icon
  iconClassName?: string
  size?: keyof typeof modalWidths
  footer?: ReactNode
  children: ReactNode
}

export function Modal({ isOpen, onClose, title, icon: TitleIcon, iconClassName, size = 'md', footer, children }: ModalProps) {
  const titleId = useId()
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy={titleId}
      className={cn('m-auto w-[calc(100%-1.5rem)] rounded-[20px] bg-surface shadow-2xl', modalWidths[size])}
    >
      {/* Nhận focus khi mở, để nút Đóng không bị viền sáng ngay từ đầu. */}
      <div tabIndex={-1} className="flex max-h-[85dvh] flex-col outline-none">
        <header className="flex items-center justify-between gap-3 border-b border-primary/10 bg-primary/20 p-5">
          <h2 id={titleId} className="flex items-center gap-2 text-lg font-semibold text-ink">
            {TitleIcon && <TitleIcon size={24} weight="duotone" aria-hidden className={cn('shrink-0 text-primary', iconClassName)} />}
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-ink-3 transition-colors hover:bg-primary/15 hover:text-ink"
          >
            <XIcon size={18} weight="bold" aria-hidden />
          </button>
        </header>
        <div className="overflow-y-auto p-5 sm:p-6">{children}</div>
        {footer && (
          <footer className="flex flex-wrap justify-end gap-2.5 border-t border-line/70 bg-surface-2 px-5 py-4 sm:px-6">{footer}</footer>
        )}
      </div>
    </Dialog>
  )
}

interface DrawerProps {
  isOpen: boolean
  onClose: () => void
  label: string
  children: ReactNode
}

/** Ngăn kéo từ cạnh trái, dùng cho menu trên điện thoại. */
export function Drawer({ isOpen, onClose, label, children }: DrawerProps) {
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      label={label}
      className="dialog-drawer m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-chrome shadow-2xl"
    >
      <div tabIndex={-1} className="flex h-full flex-col outline-none">
        {children}
      </div>
    </Dialog>
  )
}
