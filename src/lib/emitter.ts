/** Danh sách nơi cần báo khi một giá trị dùng chung thay đổi, để ghép với useSyncExternalStore. */
export function createEmitter() {
  const listeners = new Set<() => void>()
  return {
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    emit() {
      for (const listener of listeners) listener()
    },
  }
}
