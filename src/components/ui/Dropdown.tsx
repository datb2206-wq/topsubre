import { type ReactNode, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

interface DropdownProps {
  /** Tên của nút mở, cho trình đọc màn hình. */
  label: string
  trigger: ReactNode
  triggerClassName: string
  panelClassName?: string
  children: (close: () => void) => ReactNode
}

export function Dropdown({ label, trigger, triggerClassName, panelClassName, children }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const close = () => setIsOpen(false)

  useEffect(() => {
    if (!isOpen) return
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setIsOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={cn('cursor-pointer', triggerClassName)}
      >
        {trigger}
      </button>
      {isOpen && (
        <div
          className={cn(
            'absolute top-[calc(100%+10px)] right-0 z-50 animate-rise rounded-xl border border-line bg-surface shadow-xl',
            panelClassName,
          )}
        >
          {children(close)}
        </div>
      )}
    </div>
  )
}
