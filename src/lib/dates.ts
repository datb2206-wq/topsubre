export type Period = 'hom-nay' | 'hom-qua' | '7-ngay' | '30-ngay' | 'thang-nay' | 'thang-truoc'

/** Mốc bắt đầu và kết thúc của một khoảng thời gian, theo giờ trên máy của khách. */
export function periodRange(period: Period, now = new Date()): { from: string; to?: string } {
  const day = (offset: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset).toISOString()
  const month = (offset: number) => new Date(now.getFullYear(), now.getMonth() + offset, 1).toISOString()
  switch (period) {
    case 'hom-nay':
      return { from: day(0) }
    case 'hom-qua':
      return { from: day(-1), to: day(0) }
    case '7-ngay':
      return { from: day(-6) }
    case '30-ngay':
      return { from: day(-29) }
    case 'thang-nay':
      return { from: month(0) }
    case 'thang-truoc':
      return { from: month(-1), to: month(0) }
  }
}

export interface DayGroup<T> {
  /** Thời gian của dòng đầu tiên trong ngày. */
  date: string
  items: T[]
}

/** Gom các dòng liền nhau có cùng ngày. Danh sách phải xếp theo thời gian từ trước. */
export function groupByDay<T extends { createdAt: string }>(items: T[]): DayGroup<T>[] {
  const groups: DayGroup<T>[] = []
  for (const item of items) {
    const last = groups.at(-1)
    if (last && new Date(last.date).toDateString() === new Date(item.createdAt).toDateString()) last.items.push(item)
    else groups.push({ date: item.createdAt, items: [item] })
  }
  return groups
}
