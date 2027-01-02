import { SquaresFourIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router'
import { PlatformIcon } from '@/components/shared/PlatformIcon'
import { Sparkles, type Star } from '@/components/shared/Sparkles'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Dialog'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/ui/States'
import { paths } from '@/config/paths'
import { useCatalog } from '@/hooks/use-catalog'
import type { CatalogPlatform } from '@/types'

/** Hiện quanh icon khi rê chuột vào một nền tảng. */
const hoverStars: Star[] = [
  { x: 24, y: 20, size: 24 },
  { x: 78, y: 17, size: 28, className: 'text-primary' },
  { x: 75, y: 52, size: 20 },
]

export function PlatformGrid() {
  const { data: platforms, isError, refetch } = useCatalog()
  // Giữ lại nền tảng vừa chọn khi đóng, để hộp thoại không bị trống trong lúc mờ dần.
  const [selected, setSelected] = useState<CatalogPlatform | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const close = () => setIsOpen(false)

  return (
    <Card
      title="Danh mục dịch vụ"
      icon={SquaresFourIcon}
      extra={platforms && <span className="text-xs text-ink-3">{platforms.length} danh mục</span>}
    >
      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {platforms
            ? platforms.map((platform, index) => (
                <button
                  key={platform.id}
                  type="button"
                  onClick={() => {
                    setSelected(platform)
                    setIsOpen(true)
                  }}
                  style={{ animationDelay: `${index * 40}ms` }}
                  className="group relative animate-rise cursor-pointer rounded-2xl border border-line/50 bg-linear-to-br from-surface to-surface-2 px-2 py-4 text-center transition duration-300 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
                >
                  <span className="mx-auto mb-3 grid size-14 place-items-center transition-transform duration-300 group-hover:scale-125 group-hover:rotate-6">
                    <PlatformIcon slug={platform.slug} size={24} />
                  </span>
                  <span className="mb-1 block text-sm font-semibold text-ink transition-colors group-hover:text-primary-ink">
                    {platform.name}
                  </span>
                  <span className="block text-xs text-ink-3">{platform.categories.length} dịch vụ</span>
                  <Sparkles isOnHover stars={hoverStars} />
                </button>
              ))
            : Array.from({ length: 10 }, (_, index) => <Skeleton key={index} className="h-[142px] rounded-2xl" />)}
        </div>
      )}

      <Modal
        isOpen={isOpen}
        onClose={close}
        title={`Dịch vụ ${selected?.name ?? ''}`}
        size="lg"
        footer={
          <Button pill onClick={close} className="h-[42px] px-5 text-base">
            Đóng
          </Button>
        }
      >
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {selected?.categories.map((category) => (
            <li key={category.id}>
              <Link
                to={paths.order(selected.slug, category.slug)}
                className="group flex h-full flex-col items-center gap-2.5 rounded-2xl border border-line/70 px-3 py-5 text-center transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/15"
              >
                <span className="grid size-12 place-items-center rounded-xl bg-primary/12 transition-transform duration-300 group-hover:scale-105">
                  <PlatformIcon slug={selected.slug} size={28} />
                </span>
                <span className="text-[13px] leading-snug font-semibold text-ink-2 group-hover:text-primary-ink">{category.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Modal>
    </Card>
  )
}
