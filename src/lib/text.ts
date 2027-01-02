/** Mỗi dòng có nội dung là một mục. */
export function splitLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
}

/** Bỏ dấu tiếng Việt và viết thường, để gõ "like viet" vẫn tìm ra "Like Việt". */
export function removeAccents(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
}
