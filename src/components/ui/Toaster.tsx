import { CheckCircleIcon, WarningCircleIcon, XIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { toast, toastStore } from '@/lib/toast'

export function Toaster() {
  const items = useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot)
  const ref = useRef<HTMLDivElement>(null)

  // Popover mở sau cùng thì nằm trên cùng, nên mở lại để thông báo không bị hộp thoại che.
  useEffect(() => {
    ref.current?.hidePopover?.()
    ref.current?.showPopover?.()
  }, [items])

  return (
    <div
      ref={ref}
      popover="manual"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-3 top-3 bottom-auto z-[60] flex w-auto flex-col items-center gap-2 overflow-visible bg-transparent sm:left-auto sm:right-5 sm:top-5 sm:items-end"
    >
      {items.map((item) => (
        <div
          key={item.id}
          className="pointer-events-auto flex w-full max-w-sm animate-rise items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink shadow-xl"
        >
          {item.tone === 'success' ? (
            <CheckCircleIcon size={22} weight="fill" aria-hidden className="shrink-0 text-emerald-500" />
          ) : (
            <WarningCircleIcon size={22} weight="fill" aria-hidden className="shrink-0 text-red-500" />
          )}
          <span className="flex-1">{item.message}</span>
          <button
            type="button"
            onClick={() => toast.dismiss(item.id)}
            aria-label="Đóng thông báo"
            className="cursor-pointer text-ink-3 hover:text-ink"
          >
            <XIcon size={16} weight="bold" aria-hidden />
          </button>
        </div>
      ))}
    </div>
  )
}
