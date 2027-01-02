import { useSyncExternalStore } from 'react'
import { createEmitter } from '@/lib/emitter'
import { isMotionOn } from '@/lib/motion'
import { storage } from '@/lib/storage'

const { subscribe, emit } = createEmitter()

function toggleMotion() {
  const isOff = document.documentElement.classList.toggle('no-motion')
  // Khóa này được đọc lại trong index.html khi tải trang.
  storage.set('motion', isOff ? 'off' : 'on')
  emit()
}

/** Khách bật hay tắt hiệu ứng chuyển động. */
export function useMotion() {
  return { isMotionOn: useSyncExternalStore(subscribe, isMotionOn), toggleMotion }
}
