import type { ContentSection } from '../types/content.ts'

const HEADING = '## '

/** Đổi nội dung nhiều đoạn thành chữ để sửa trong một ô: dòng bắt đầu bằng ## là tiêu đề, mỗi dòng còn lại là một ý. */
export function sectionsToText(sections: ContentSection[]): string {
  return sections.map(({ title, paragraphs }) => [HEADING + title, ...paragraphs].join('\n')).join('\n\n')
}

/** Ngược lại của sectionsToText. Chữ nằm trước tiêu đề đầu tiên bị bỏ, nên phải kiểm tra bằng validateSections trước. */
export function textToSections(text: string): ContentSection[] {
  const sections: ContentSection[] = []
  for (const line of text.split('\n').map((item) => item.trim())) {
    if (line.startsWith(HEADING)) sections.push({ title: line.slice(HEADING.length).trim(), paragraphs: [] })
    else if (line !== '') sections.at(-1)?.paragraphs.push(line)
  }
  return sections
}

export function validateSections(text: string): string | null {
  if (text.trim() === '') return 'Vui lòng nhập nội dung'
  if (!text.trimStart().startsWith(HEADING)) return 'Dòng đầu tiên phải là tiêu đề, bắt đầu bằng ##'
  const empty = textToSections(text).find(({ title, paragraphs }) => title === '' || paragraphs.length === 0)
  if (empty) return empty.title ? `Mục "${empty.title}" chưa có nội dung` : 'Có một tiêu đề đang để trống'
  return null
}
