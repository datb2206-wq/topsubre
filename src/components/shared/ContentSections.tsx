import { cn } from '@/lib/cn'
import type { ContentSection } from '@/types'
import { RichText } from './RichText'

interface ContentSectionsProps {
  sections: ContentSection[]
  headingClassName: string
}

/** Nội dung nhiều đoạn có tiêu đề, dùng cho bài viết và điều khoản. */
export function ContentSections({ sections, headingClassName }: ContentSectionsProps) {
  return (
    <div className="space-y-7">
      {sections.map((section) => (
        <section key={section.title}>
          <h2 className={cn('font-bold text-ink', headingClassName)}>{section.title}</h2>
          <ul className="mt-[13px] list-disc space-y-1.5 pl-6 text-base leading-7 font-normal max-sm:pl-5 max-sm:text-[15px]">
            {section.paragraphs.map((paragraph) => (
              <li key={paragraph}>
                <RichText text={paragraph} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
