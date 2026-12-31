const URL_PATTERN = /(https?:\/\/[^\s]*[^\s.,;:!?)])/g

/** Biến các địa chỉ web nằm trong đoạn chữ thành link bấm được. */
export function LinkedText({ text }: { text: string }) {
  return text.split(URL_PATTERN).map((part, index) =>
    index % 2 === 1 ? (
      <a key={index} href={part} target="_blank" rel="noreferrer" className="break-all underline underline-offset-2">
        {part}
      </a>
    ) : (
      part
    ),
  )
}
