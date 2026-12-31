import { useSearchParams } from 'react-router'

/** Số trang nằm trên URL (?trang=2), để bấm quay lại hoặc gửi link vẫn đúng trang. */
export function usePageParam(): [page: number, setPage: (page: number) => void] {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Math.floor(Number(params.get('trang'))) || 1)
  const setPage = (next: number) => {
    setParams(
      (current) => {
        if (next > 1) current.set('trang', String(next))
        else current.delete('trang')
        return current
      },
      { preventScrollReset: true },
    )
  }
  return [page, setPage]
}
