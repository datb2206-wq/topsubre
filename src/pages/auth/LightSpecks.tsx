import type { CSSProperties } from 'react'

const COUNT = 18

/** Rải bằng công thức thay vì số ngẫu nhiên, để lần nào mở trang cũng phủ đều. */
const specks = Array.from({ length: COUNT }, (_, index) => ({
  left: `${(index * 37 + 6) % 100}%`,
  top: `${48 + ((index * 23) % 50)}%`,
  size: 14 + (index % 4) * 6,
  /** Lệch sang trái hay phải trong lúc bay lên. */
  sway: `${((index % 5) * 14 + 20) * (index % 2 === 0 ? 1 : -1)}px`,
  /** Ba đợt nối nhau. Số âm để vừa mở trang đã có đốm sáng ở khắp nơi. */
  delay: `${(index % 3) * -4.5}s`,
}))

/** Đốm sáng lơ lửng bay lên trên nền trang đăng nhập. */
export function LightSpecks() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {specks.map(({ left, top, size, sway, delay }, index) => (
        <span
          key={index}
          className="absolute animate-drift rounded-full bg-radial from-white from-15% via-yellow-200/75 via-35% to-transparent to-70% opacity-0"
          style={{ left, top, width: size, height: size, '--x': sway, animationDelay: delay } as CSSProperties}
        />
      ))}
    </div>
  )
}
