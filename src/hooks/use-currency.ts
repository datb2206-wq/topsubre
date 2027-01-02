import { useSyncExternalStore } from 'react'
import { createEmitter } from '@/lib/emitter'
import type { Currency } from '@/lib/format'
import { storage } from '@/lib/storage'

const STORAGE_KEY = 'currency'
const { subscribe, emit } = createEmitter()
let current: Currency = storage.get(STORAGE_KEY) === 'USD' ? 'USD' : 'VND'

function setCurrency(currency: Currency) {
  current = currency
  storage.set(STORAGE_KEY, currency)
  emit()
}

/** Loại tiền khách chọn để xem giá, nhớ cho lần mở sau. */
export function useCurrency() {
  return { currency: useSyncExternalStore(subscribe, () => current), setCurrency }
}
