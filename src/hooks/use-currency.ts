import { createContext, use, useSyncExternalStore } from 'react'
import { createEmitter } from '@/lib/emitter'
import type { Currency } from '@/lib/format'
import { savedSite } from '@/lib/site-cache'
import { storage } from '@/lib/storage'

const STORAGE_KEY = 'currency'
const { subscribe, emit } = createEmitter()
let state = {
  currency: (storage.get(STORAGE_KEY) === 'USD' ? 'USD' : 'VND') as Currency,
  /** Số VNĐ đổi 1 USD. */
  usdRate: savedSite.usdRate,
}

function setCurrency(currency: Currency) {
  storage.set(STORAGE_KEY, currency)
  state = { ...state, currency }
  emit()
}

export function setUsdRate(usdRate: number) {
  if (usdRate === state.usdRate) return
  state = { ...state, usdRate }
  emit()
}

/** Khu quản trị bật cái này để mọi số tiền luôn hiện bằng VNĐ. */
export const VndOnlyContext = createContext(false)

/** Loại tiền khách chọn để xem giá, nhớ cho lần mở sau, kèm tỉ giá đang dùng. */
export function useCurrency() {
  const { currency, usdRate } = useSyncExternalStore(subscribe, () => state)
  const isVndOnly = use(VndOnlyContext)
  return { currency: isVndOnly ? 'VND' : currency, usdRate, setCurrency }
}
