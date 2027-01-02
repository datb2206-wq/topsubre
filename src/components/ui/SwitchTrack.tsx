import { cn } from '@/lib/cn'

/** Hình công tắc. Nút bọc ngoài lo phần bấm và role="switch". */
export function SwitchTrack({ isOn }: { isOn: boolean }) {
  return (
    <span aria-hidden className={cn('h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors', isOn ? 'bg-strong' : 'bg-ink-3/35')}>
      <span className={cn('block size-4 rounded-full bg-white transition-transform', isOn && 'translate-x-4')} />
    </span>
  )
}
