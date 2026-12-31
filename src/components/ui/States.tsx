import { type Icon, TrayIcon, WarningCircleIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Button } from './Button'

interface EmptyStateProps {
  icon?: Icon
  title: string
  children?: ReactNode
}

export function EmptyState({ icon: StateIcon = TrayIcon, title, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-primary/10 text-primary-ink">
        <StateIcon size={28} weight="duotone" aria-hidden />
      </span>
      <p className="font-semibold text-ink">{title}</p>
      {children}
    </div>
  )
}

interface ErrorStateProps {
  message?: string
  onRetry: () => void
}

export function ErrorState({ message = 'Không tải được dữ liệu', onRetry }: ErrorStateProps) {
  return (
    <EmptyState icon={WarningCircleIcon} title={message}>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Thử lại
      </Button>
    </EmptyState>
  )
}
