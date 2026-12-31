import type { ContentSection } from '@/types'
import { LinkedText } from './LinkedText'

/** Nội dung nhiều đoạn có tiêu đề, dùng cho bài viết và điều khoản. */
export function ContentSections({ sections, heading: Heading = 'h3' }: { sections: ContentSection[]; heading?: 'h2' | 'h3' }) {
  return (
    <div className="max-w-[860px] space-y-6">
      {sections.map((section) => (
        <section key={section.title}>
          <Heading className="text-base font-semibold text-ink">{section.title}</Heading>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed marker:text-primary">
            {section.paragraphs.map((paragraph) => (
              <li key={paragraph}>
                <LinkedText text={paragraph} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
