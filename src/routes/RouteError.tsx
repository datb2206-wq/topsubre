import { Button } from '@/components/ui/Button'

/** Hiện khi một trang bị lỗi, hoặc khi web vừa cập nhật mà trình duyệt còn giữ bản cũ. */
export function RouteError() {
  return (
    <div className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <h1 className="text-xl font-bold text-ink">Trang gặp sự cố</h1>
        <p className="mt-2 mb-5 text-ink-3">Vui lòng tải lại trang. Nếu vẫn lỗi, hãy liên hệ hỗ trợ.</p>
        <Button onClick={() => window.location.reload()}>Tải lại trang</Button>
      </div>
    </div>
  )
}
