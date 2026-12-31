import { http } from '@/lib/http'
import type { Announcement, Banner, DashboardSummary, Faq, Post, PostSummary, Terms } from '@/types'

export const contentService = {
  dashboard: () => http.get<DashboardSummary>('/dashboard'),
  announcements: () => http.get<Announcement[]>('/announcements'),
  banners: () => http.get<Banner[]>('/banners'),
  faqs: () => http.get<Faq[]>('/faqs'),
  posts: () => http.get<PostSummary[]>('/posts'),
  post: (slug: string) => http.get<Post>(`/posts/${encodeURIComponent(slug)}`),
  terms: () => http.get<Terms>('/terms'),
}
