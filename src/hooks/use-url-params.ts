import { useLocation, useNavigation, useSearchParams } from 'react-router'

/**
 * Các tham số ?a=1&b=2 trên URL, kèm hàm đổi một hay nhiều tham số cùng lúc.
 * Giá trị rỗng nghĩa là bỏ tham số đó khỏi URL.
 */
export function useUrlParams() {
  const [params, setParams] = useSearchParams()
  const { pathname } = useLocation()
  const { location: nextPage } = useNavigation()

  function change(values: Record<string, string>, { replace = true } = {}) {
    // Khách đã bấm sang trang khác, trang đó đang tải hoặc đã mở nhưng chưa vẽ xong:
    // đổi URL lúc này sẽ kéo khách về trang cũ, hoặc gắn nhầm tham số vào trang mới.
    if ((nextPage ?? window.location).pathname !== pathname) return

    // Lấy từ thanh địa chỉ chứ không từ `params`: `params` là của lần vẽ trước,
    // nên đổi hai bộ lọc liền nhau thì lần sau sẽ làm mất lần trước.
    const next = new URLSearchParams(window.location.search)
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    setParams(next, { replace, preventScrollReset: true })
  }

  return [params, change] as const
}
