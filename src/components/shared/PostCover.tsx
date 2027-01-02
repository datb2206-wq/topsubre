import { NewspaperIcon } from '@phosphor-icons/react'
import { cn } from '@/lib/cn'

/** Ảnh bìa 16:9 của bài viết. Bài chưa có ảnh thì hiện khung màu có icon. */
export function PostCover({ imageUrl, className }: { imageUrl: string | null; className?: string }) {
  return imageUrl ? (
    <img src={imageUrl} alt="" width={800} height={450} className={cn('aspect-video w-full object-cover', className)} />
  ) : (
    <div aria-hidden className={cn('grid aspect-video w-full place-items-center bg-linear-135 from-primary to-accent text-white', className)}>
      <NewspaperIcon weight="duotone" className="size-1/3" />
    </div>
  )
}
