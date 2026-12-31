import { useSyncExternalStore } from 'react'
import type { Currency } from '@/lib/format'
import { storage } from '@/lib/storage'

const STORAGE_KEY = 'currency'
const listeners = new Set<() => void>()
let current: Currency = storage.get(STORAGE_KEY) === 'USD' ? 'USD' : 'VND'

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function setCurrency(currency: Currency) {
  current = currency
  storage.set(STORAGE_KEY, currency)
  for (const listener of listeners) listener()
}

/** Loại tiền khách chọn để xem giá, nhớ cho lần mở sau. */
export function useCurrency() {
  return { currency: useSyncExternalStore(subscribe, () => current), setCurrency }
}
