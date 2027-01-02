import { createEmitter } from './emitter'

export interface ToastItem {
  id: number
  tone: 'success' | 'error'
  message: string
}

const DURATION = 4000

const { subscribe, emit } = createEmitter()
let items: ToastItem[] = []
let nextId = 1

function update(next: ToastItem[]) {
  items = next
  emit()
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

export const toastStore = { subscribe, getSnapshot: () => items }
