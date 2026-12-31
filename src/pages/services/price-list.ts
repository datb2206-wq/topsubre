import type { PriceListGroup } from '../../types/service.ts'

export interface NumberedGroup extends PriceListGroup {
  /** Số thứ tự dạng 1.2: nền tảng thứ nhất, danh mục thứ hai. */
  number: string
}

/** Đánh số trước khi lọc, để mỗi nhóm luôn giữ nguyên số của mình. Danh sách phải xếp theo nền tảng. */
export function numberGroups(groups: PriceListGroup[]): NumberedGroup[] {
  const counts = new Map<number, number>()
  return groups.map((group) => {
    const position = (counts.get(group.platform.id) ?? 0) + 1
    counts.set(group.platform.id, position)
    return { ...group, number: `${counts.size}.${position}` }
  })
}

/** Bỏ dấu tiếng Việt để gõ "like viet" vẫn tìm ra "Like Việt". */
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()

/** Tìm theo tên nhóm thì giữ cả nhóm, còn lại tìm theo tên, mã ngắn hoặc ID của từng server. */
export function filterGroups<T extends PriceListGroup>(groups: T[], platform: string, search: string): T[] {
  const keyword = normalize(search.trim())
  return groups
    .filter((group) => platform === '' || group.platform.slug === platform)
    .map((group) => {
      if (normalize(`${group.platform.name} - ${group.category.name}`).includes(keyword)) return group
      const servers = group.servers.filter(
        (server) =>
          normalize(server.name).includes(keyword) ||
          [server.code, String(server.id), `id ${server.id}`].some((text) => text.startsWith(keyword)),
      )
      return { ...group, servers }
    })
    .filter((group) => group.servers.length > 0)
}
