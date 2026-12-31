import { useSearchParams } from 'react-router'
import type { OrderStatus } from '@/types'

const STATUSES: OrderStatus[] = ['running', 'completed', 'cancelled', 'error']

/** Bộ lọc nằm trên URL (?trang-thai=running&tim=...), để tải lại hoặc gửi link vẫn giữ nguyên. */
export function useOrderFilters() {
  const [params, setParams] = useSearchParams()

  function setFilter(key: string, value: string) {
    setParams(
      (current) => {
        if (value) current.set(key, value)
        else current.delete(key)
        current.delete('trang')
        return current
      },
      { replace: true, preventScrollReset: true },
    )
  }

  return {
    status: STATUSES.find((status) => status === params.get('trang-thai')),
    search: params.get('tim') ?? '',
    setStatus: (status: OrderStatus | undefined) => setFilter('trang-thai', status ?? ''),
    setSearch: (search: string) => setFilter('tim', search),
  }
}
