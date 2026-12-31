import { WalletIcon, WarningIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useLocation } from 'react-router'
import { LinkedText } from '@/components/shared/LinkedText'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Dialog'

const noteClass = 'flex gap-1.5 text-base leading-6 font-bold text-ink-2'

function NoteList({ notes, className }: { notes: string[]; className: string }) {
  return (
    <ul className={className}>
      {notes.map((note) => (
        <li key={note} className={noteClass}>
          <span aria-hidden>✦</span>
          <span>
            <LinkedText text={note} />
          </span>
        </li>
      ))}
    </ul>
  )
}

/** Khung lưu ý ở đầu trang nạp tiền. */
export function DepositNotes({ notes }: { notes: string[] }) {
  return (
    <section className="rounded-md border border-primary/20 bg-primary/20 px-4 py-4 sm:pb-9 dark:border-primary/30 dark:bg-primary/15">
      <h2 className="flex items-center gap-2.5 text-lg leading-6 font-bold text-ink">
        <WarningIcon size={19} aria-hidden />
        Lưu ý:
      </h2>
      <NoteList notes={notes} className="mt-[18px] space-y-3 sm:space-y-6" />
    </section>
  )
}

/** Đã đóng popup thì không hiện lại cho tới khi tải lại trang. */
let isDismissed = false

/** Popup nhắc lưu ý khi mở trang nạp tiền. Vào từ link xem lịch sử nạp thì không hiện. */
export function DepositNoticePopup({ notes }: { notes: string[] }) {
  const { hash } = useLocation()
  const [isOpen, setIsOpen] = useState(!isDismissed && hash === '')

  function close() {
    isDismissed = true
    setIsOpen(false)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      title="Thông báo nạp tiền"
      icon={WalletIcon}
      footer={
        <Button pill size="popup" onClick={close}>
          Đã hiểu
        </Button>
      }
    >
      <NoteList notes={notes} className="space-y-6" />
    </Modal>
  )
}
