import { ArticleIcon, ImageSquareIcon, MegaphoneIcon, QuestionIcon, ScrollIcon } from '@phosphor-icons/react'
import type { ComponentType } from 'react'
import { useSearchParams } from 'react-router'
import { AdminHeader } from '@/components/layout/AdminHeader'
import { type TabItem, TabNav } from '@/components/ui/TabNav'
import { AnnouncementsPanel } from './AnnouncementsPanel'
import { BannersPanel } from './BannersPanel'
import { FaqsPanel } from './FaqsPanel'
import { PostsPanel } from './PostsPanel'
import { TermsPanel } from './TermsPanel'

const tabs: Array<TabItem & { Panel: ComponentType }> = [
  { slug: '', label: 'Thông báo', icon: MegaphoneIcon, Panel: AnnouncementsPanel },
  { slug: 'bai-viet', label: 'Bài viết', icon: ArticleIcon, Panel: PostsPanel },
  { slug: 'cau-hoi', label: 'Câu hỏi thường gặp', icon: QuestionIcon, Panel: FaqsPanel },
  { slug: 'banner', label: 'Banner', icon: ImageSquareIcon, Panel: BannersPanel },
  { slug: 'dieu-khoan', label: 'Điều khoản', icon: ScrollIcon, Panel: TermsPanel },
]

export function ContentPage() {
  const [params] = useSearchParams()
  const current = tabs.find((tab) => tab.slug === params.get('muc')) ?? tabs[0]
  if (!current) return null
  return (
    <>
      <AdminHeader title="Nội dung web" />
      <TabNav label="Nội dung web" param="muc" tabs={tabs} current={current} className="mb-5" />
      <current.Panel key={current.slug} />
    </>
  )
}
