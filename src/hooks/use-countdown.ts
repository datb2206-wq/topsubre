import { useEffect, useState } from 'react'

const secondsUntil = (iso: string) => Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 1000))

/** Số giây còn lại tới một mốc thời gian, về 0 thì dừng. */
export function useCountdown(until: string): number {
  const [seconds, setSeconds] = useState(() => secondsUntil(until))

  useEffect(() => {
    const timer = setInterval(() => {
      const left = secondsUntil(until)
      setSeconds(left)
      if (left === 0) clearInterval(timer)
    }, 1000)
    return () => clearInterval(timer)
  }, [until])

  return seconds
}
