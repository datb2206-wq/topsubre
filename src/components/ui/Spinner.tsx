import { CircleNotchIcon } from '@phosphor-icons/react'

export function Spinner({ size = 18 }: { size?: number }) {
  return <CircleNotchIcon size={size} weight="bold" className="animate-spin" aria-hidden />
}

export function PageLoader() {
  return (
    <div role="status" className="grid min-h-60 place-items-center text-primary">
      <Spinner size={32} />
      <span className="sr-only">Đang tải</span>
    </div>
  )
}
