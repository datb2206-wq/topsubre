import type { ReactNode } from 'react'
import { useSite } from '@/hooks/use-site'

/** Link mở kênh hỗ trợ khách hàng, đứng lẫn trong câu. */
export function SupportLink({ children }: { children: ReactNode }) {
  const { supportUrl } = useSite()
  return (
    <a href={supportUrl} target="_blank" rel="noreferrer" className="font-semibold text-primary-ink underline underline-offset-2">
      {children}
    </a>
  )
}
