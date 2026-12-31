import { useSyncExternalStore } from 'react'
import { storage } from '@/lib/storage'

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const isDarkNow = () => document.documentElement.classList.contains('dark')

function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark')
  // Khóa này được đọc lại trong index.html để không bị nháy màu khi tải trang.
  storage.set('theme', isDark ? 'dark' : 'light')
  for (const listener of listeners) listener()
}

export function useTheme() {
  return { isDark: useSyncExternalStore(subscribe, isDarkNow), toggleTheme }
}
