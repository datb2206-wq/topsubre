import { useSyncExternalStore } from 'react'
import { createEmitter } from '@/lib/emitter'
import { isMotionOn } from '@/lib/motion'
import { storage } from '@/lib/storage'

const REVEAL_MS = 400

const { subscribe, emit } = createEmitter()

const isDarkNow = () => document.documentElement.classList.contains('dark')

function applyToggle() {
  const isDark = document.documentElement.classList.toggle('dark')
  // Khóa này được đọc lại trong index.html để không bị nháy màu khi tải trang.
  storage.set('theme', isDark ? 'dark' : 'light')
  emit()
}

/** Trong lúc màu lan ra, trình duyệt không cho bấm vào trang. Khách bấm thì dừng hiệu ứng và chuyển cú bấm tới đúng chỗ đó. */
function forwardClicks(transition: ViewTransition) {
  const forward = (event: MouseEvent) => {
    if (event.target !== document.documentElement) return
    const { clientX, clientY } = event
    transition.skipTransition()
    void transition.finished.then(() => {
      const click = new MouseEvent('click', { bubbles: true, cancelable: true, clientX, clientY })
      document.elementFromPoint(clientX, clientY)?.dispatchEvent(click)
    })
  }
  document.addEventListener('click', forward)
  void transition.finished.finally(() => document.removeEventListener('click', forward))
}

/** Đổi giao diện sáng tối, màu mới lan ra từ giữa `source`. */
function toggleTheme(source: Element) {
  if (!isMotionOn() || !document.startViewTransition) return applyToggle()

  const box = source.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + box.height / 2
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  const reveal = () => {
    document.documentElement.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: REVEAL_MS, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
    )
  }
  const transition = document.startViewTransition(applyToggle)
  // Hiệu ứng có thể bị bỏ qua, ví dụ khi bấm hai lần liền. Màu vẫn đổi bình thường.
  transition.ready.then(reveal, () => {})
  forwardClicks(transition)
}

export function useTheme() {
  return { isDark: useSyncExternalStore(subscribe, isDarkNow), toggleTheme }
}
