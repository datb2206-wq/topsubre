import { useNavigation } from 'react-router'

/** Vạch chạy trên cùng khi trang mới đang tải. Mạng nhanh thì trang hiện ra trước khi vạch kịp xuất hiện. */
export function PageProgress() {
  const { state } = useNavigation()
  if (state === 'idle') return null
  return (
    <div role="progressbar" aria-label="Đang tải trang" className="fixed inset-x-0 top-0 z-50 h-[3px]">
      <div className="h-full origin-left animate-page-progress bg-primary" />
    </div>
  )
}
