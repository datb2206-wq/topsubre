import { Fragment, type ReactNode, useState } from 'react'

export interface DialogProps {
  isOpen: boolean
  onClose: () => void
}

/**
 * Hộp thoại mở cho một mục, ví dụ form sửa của một server. Trả về hàm mở và phần cần đặt vào trang.
 * Mỗi lần mở là một form mới. Lúc đóng vẫn giữ mục cũ, để hộp thoại không bị trống trong lúc mờ dần.
 */
export function useDialog<T = void>(render: (item: T, props: DialogProps) => ReactNode): [open: (item: T) => void, dialog: ReactNode] {
  const [state, setState] = useState<{ item: T; isOpen: boolean; count: number } | null>(null)
  const onClose = () => setState((current) => current && { ...current, isOpen: false })
  return [
    (item) => setState((current) => ({ item, isOpen: true, count: (current?.count ?? 0) + 1 })),
    state && <Fragment key={state.count}>{render(state.item, { isOpen: state.isOpen, onClose })}</Fragment>,
  ]
}
