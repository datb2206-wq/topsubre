import { CheckCircleIcon, type Icon, InfoIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { RichText } from '@/components/shared/RichText'
import { plainCardClass } from '@/components/ui/card-styles'
import { cn } from '@/lib/cn'

const rule = { icon: CheckCircleIcon, color: 'text-emerald-600 dark:text-emerald-400' }
const hint = { icon: InfoIcon, color: 'text-blue-600 dark:text-blue-400' }

const notes: Array<{ icon: Icon; color: string; text: string }> = [
  { ...rule, text: 'API key là mã bí mật, không gửi cho bất kỳ ai. Đổi ngay nếu bị lộ.' },
  { ...rule, text: 'API key tự đổi khi bạn đổi mật khẩu.' },
  { ...hint, text: 'Giá `rate` của API V2 là USD cho 1.000 lượt, không phải cho 1 lượt.' },
  { ...hint, text: 'Máy chủ của bạn bị chặn khi kết nối thì nhắn hỗ trợ kèm địa chỉ IP để được mở.' },
]

export function ApiNotes() {
  return (
    <section className={cn(plainCardClass, 'px-4 py-5 sm:px-6')}>
      <h2 className="flex items-center gap-2 text-[15px] leading-[18px] font-bold text-ink">
        <WarningCircleIcon size={15} weight="duotone" aria-hidden className="shrink-0 text-amber-500" />
        Lưu ý quan trọng
      </h2>
      <ul className="mt-[15px] text-sm leading-5 font-normal max-sm:space-y-1.5">
        {notes.map(({ icon: NoteIcon, color, text }) => (
          <li key={text} className="flex gap-2">
            <NoteIcon size={15} weight="bold" aria-hidden className={cn('mt-[2.5px] shrink-0', color)} />
            <span>
              <RichText text={text} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
