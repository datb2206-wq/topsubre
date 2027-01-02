import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import type { DepositQuery, ListQuery, OrderQuery } from '@/types'
import { ApiError } from './http'

export const queryKeys = {
  me: ['me'],
  site: ['site'],
  dashboard: ['dashboard'],
  catalog: ['catalog'],
  priceList: ['price-list'],
  category: (platform: string, category: string) => ['category', platform, category],
  orders: ['orders'],
  orderList: (query: OrderQuery) => ['orders', query],
  transactions: ['transactions'],
  transactionList: (query: ListQuery) => ['transactions', query],
  depositInfo: ['deposit-info'],
  deposits: ['deposits'],
  depositList: (query: DepositQuery) => ['deposits', query],
  invoice: (code: string) => ['deposits', code],
  announcements: ['announcements'],
  faqs: ['faqs'],
  banners: ['banners'],
  posts: ['posts'],
  post: (slug: string) => ['posts', slug],
  terms: ['terms'],
  apiKey: ['api-key'],
  telegram: ['telegram'],
  /** Dữ liệu của khu quản trị, mỗi loại một tên. */
  admin: (name: string, query?: object) => (query ? ['admin', name, query] : ['admin', name]),
}

/** Phiên hết hạn giữa chừng: đưa giao diện về trạng thái khách. */
function handleAuthError(error: unknown) {
  if (error instanceof ApiError && error.status === 401) queryClient.setQueryData(queryKeys.me, null)
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleAuthError }),
  mutationCache: new MutationCache({ onError: handleAuthError }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (count, error) => {
        const isClientError = error instanceof ApiError && error.status >= 400 && error.status < 500
        return !isClientError && count < 2
      },
    },
  },
})
