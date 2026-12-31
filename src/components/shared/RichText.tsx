const FORMAT_PATTERN = /(https?:\/\/[^\s]*[^\s.,;:!?)]|\*\*.+?\*\*|`.+?`)/g

/** Hiện địa chỉ web thành link, **chữ này** thành chữ đậm và `chữ này` thành mã. Nội dung nhập từ admin chỉ cần là chữ thường. */
export function RichText({ text }: { text: string }) {
  return text.split(FORMAT_PATTERN).map((part, index) => {
    if (index % 2 === 0) return part
    if (part.startsWith('**')) {
      return (
        <strong key={index} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('`')) {
      return (
        <code key={index} className="rounded-[5px] bg-fill box-decoration-clone px-1.5 py-0.5 font-mono text-[13px] break-words text-primary-ink">
          {part.slice(1, -1)}
        </code>
      )
    }
    return (
      <a key={index} href={part} target="_blank" rel="noreferrer" className="break-all underline underline-offset-2">
        {part}
      </a>
    )
  })
}
