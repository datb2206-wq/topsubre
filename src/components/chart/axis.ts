const TICKS = 4

/** Các mốc tròn số trên trục đứng, từ 0 tới mốc đầu tiên không nhỏ hơn `max`. */
export function axisTicks(max: number): number[] {
  if (max <= 0) return [0]
  const rough = max / TICKS
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const step = ([1, 2, 2.5, 5].find((factor) => factor * magnitude >= rough) ?? 10) * magnitude
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, index) => index * step)
}
