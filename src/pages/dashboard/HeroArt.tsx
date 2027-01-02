import chat from '@/assets/hero/chat.webp'
import coin from '@/assets/hero/coin.webp'
import heart from '@/assets/hero/heart.webp'
import megaphone from '@/assets/hero/megaphone.webp'
import phone from '@/assets/hero/phone.webp'
import runner from '@/assets/hero/runner.webp'
import sparkles from '@/assets/hero/sparkles.webp'
import thumb from '@/assets/hero/thumb.webp'
import { Sparkles, type Star } from '@/components/shared/Sparkles'
import { cn } from '@/lib/cn'

/** Các hình trong khung chào, hình sau nằm đè lên hình trước. Vị trí và bề rộng tính bằng phần trăm của khung. */
const pieces = [
  { image: phone, left: 5.39, top: 42.66, width: 28.53, motion: 'animate-float [--sway:2.5deg]' },
  { image: heart, left: 3.82, top: 29.37, width: 12.84, motion: 'animate-heartbeat' },
  { image: megaphone, left: 18.43, top: 6.43, width: 22.25, motion: 'animate-wiggle [--wiggle:7deg]' },
  { image: runner, left: 29.61, top: 15.8, width: 47.75, motion: 'animate-bob' },
  { image: chat, left: 69.22, top: 8.53, width: 28.14, motion: 'animate-float [--float:5%]' },
  { image: thumb, left: 84.12, top: 47.13, width: 13.63, motion: 'animate-wiggle [animation-delay:-3s] [--wiggle:-16deg]' },
  { image: coin, left: 67.45, top: 72.59, width: 15.69, motion: 'animate-flip' },
  { image: sparkles, left: 38.33, top: 6.15, width: 6.96, motion: 'animate-glimmer' },
  { image: sparkles, left: 91.18, top: 74.97, width: 6.47, motion: 'animate-glimmer' },
]

const stars: Star[] = [
  { x: 5, y: 18, size: 30, className: 'text-primary' },
  { x: 63, y: 9, size: 34 },
  { x: 36, y: 55, size: 26, className: 'text-pink-400' },
  { x: 98, y: 6, size: 36 },
  { x: 78, y: 48, size: 28, className: 'text-primary' },
  { x: 60, y: 93, size: 34 },
  { x: 33, y: 97, size: 24, className: 'text-primary' },
]

/** Hình minh họa bên phải khung chào, mỗi vật chuyển động một nhịp riêng. */
export function HeroArt({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('relative aspect-[1020/715]', className)}>
      {pieces.map(({ image, left, top, width, motion }, index) => (
        <img
          key={index}
          src={image}
          alt=""
          className={cn('absolute h-auto max-w-none', motion)}
          style={{ left: `${left}%`, top: `${top}%`, width: `${width}%` }}
        />
      ))}
      <Sparkles stars={stars} />
    </div>
  )
}
