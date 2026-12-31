import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useEffect, useEffectEvent, useState } from 'react'
import { cn } from '@/lib/cn'
import { Input } from './Input'

const DEBOUNCE_MS = 300

interface SearchInputProps {
  value: string
  /** Được gọi sau khi người dùng ngừng gõ một lúc. */
  onSearch: (value: string) => void
  placeholder: string
  className?: string
}

export function SearchInput({ value, onSearch, placeholder, className }: SearchInputProps) {
  const [text, setText] = useState(value)
  const [lastSent, setLastSent] = useState(value)
  const [lastValue, setLastValue] = useState(value)

  // Giá trị đổi từ bên ngoài (nút xóa lọc, nút quay lại) thì cập nhật ô nhập theo.
  if (value !== lastValue) {
    setLastValue(value)
    if (value !== lastSent) {
      setText(value)
      setLastSent(value)
    }
  }

  const sendText = useEffectEvent(() => {
    setLastSent(text)
    onSearch(text)
  })

  // Rời trang khi chưa kịp gửi thì hẹn giờ cũng bị hủy.
  useEffect(() => {
    if (text === lastSent) return
    const timer = setTimeout(() => sendText(), DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [text, lastSent])

  return (
    <div className={cn('relative', className)}>
      <MagnifyingGlassIcon size={18} aria-hidden className="absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-3" />
      <Input
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="pl-10"
      />
    </div>
  )
}
