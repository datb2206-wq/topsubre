import { BellRingingIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { RichText } from '@/components/shared/RichText'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Dialog'
import { useAnnouncements } from '@/hooks/use-content'
import { cn } from '@/lib/cn'
import { storage } from '@/lib/storage'

const DISMISSED_KEY = 'dismissed-popup-id'

/** Mỗi đoạn trong thông báo mang một màu, lần lượt theo thứ tự này. */
const paragraphColors = ['text-[#236fa1] dark:text-sky-300', 'text-[#843fa1] dark:text-fuchsia-300']

/** Popup thông báo khi mở trang. Đã đóng thì chỉ hiện lại khi có thông báo mới hơn. */
export function AnnouncementPopup() {
  const { data: announcements } = useAnnouncements()
  const [dismissedId, setDismissedId] = useState(() => Number(storage.get(DISMISSED_KEY)) || 0)
  const popup = announcements?.find((item) => item.isPopup)
  if (!popup) return null

  function dismiss(id: number) {
    storage.set(DISMISSED_KEY, String(id))
    setDismissedId(id)
  }

  return (
    <Modal
      isOpen={popup.id > dismissedId}
      onClose={() => dismiss(popup.id)}
      title="Thông báo"
      icon={BellRingingIcon}
      iconClassName="origin-top animate-wiggle"
      footer={
        <Button pill size="popup" onClick={() => dismiss(popup.id)}>
          Đã hiểu
        </Button>
      }
    >
      <h3 className="mb-4 text-base font-bold text-ink">{popup.title}</h3>
      <div className="space-y-5 text-lg leading-7 font-bold italic max-sm:text-base">
        {popup.content.split(/\n{2,}/).map((paragraph, index) => (
          <p key={index} className={cn('whitespace-pre-line', paragraphColors[index % paragraphColors.length])}>
            <RichText text={paragraph} />
          </p>
        ))}
      </div>
    </Modal>
  )
}
