/** localStorage có thể ném lỗi khi trình duyệt chặn lưu trữ, nên luôn đi qua đây. */
export const storage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key: string, value: string): void {
    try {
      localStorage.setItem(key, value)
    } catch {
      // Không lưu được thì bỏ qua, giao diện vẫn chạy.
    }
  },
}
