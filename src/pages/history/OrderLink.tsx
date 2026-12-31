/** Link của đơn. Đơn đặt bằng ID, hoặc link không phải http, chỉ hiện dạng chữ. */
export function OrderLink({ link }: { link: string }) {
  const text = link.replace(/^https?:\/\/(www\.)?/i, '')
  if (!/^https?:\/\//i.test(link)) return <span className="block truncate text-[13px]">{text}</span>
  return (
    <a
      href={link}
      target="_blank"
      rel="noreferrer"
      title={link}
      className="block truncate text-[13px] text-primary-ink hover:underline"
    >
      {text}
    </a>
  )
}
