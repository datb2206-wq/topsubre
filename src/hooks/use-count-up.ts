import { useEffect, useRef, useState } from 'react'
import { useMotion } from './use-motion'

const DURATION_MS = 900

/** Số chạy dần tới `target` mỗi khi `target` đổi. `start` là số lúc mới hiện ra, bỏ trống thì hiện luôn `target`. */
export function useCountUp(target: number, start = target): number {
  const { isMotionOn } = useMotion()
  const [shown, setShown] = useState(start)
  const shownRef = useRef(start)

  useEffect(() => {
    const from = shownRef.current
    if (from === target) return
    const startedAt = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      const progress = Math.min(1, Math.max(0, now - startedAt) / DURATION_MS)
      shownRef.current = Math.round(target - (target - from) * (1 - progress) ** 4)
      setShown(shownRef.current)
      if (progress < 1) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [target])

  return isMotionOn ? shown : target
}
