export interface ToastItem {
  id: number
  tone: 'success' | 'error'
  message: string
}

const DURATION = 4000

let items: ToastItem[] = []
let nextId = 1
const listeners = new Set<() => void>()

function update(next: ToastItem[]) {
  items = next
  for (const listener of listeners) listener()
}

function dismiss(id: number) {
  update(items.filter((item) => item.id !== id))
}

function show(tone: ToastItem['tone'], message: string) {
  const id = nextId++
  update([...items, { id, tone, message }])
  setTimeout(() => dismiss(id), DURATION)
}

export const toast = {
  success: (message: string) => show('success', message),
  error: (message: string) => show('error', message),
  dismiss,
}

export const toastStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  getSnapshot: () => items,
}
