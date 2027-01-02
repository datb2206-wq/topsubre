import { validateSlug } from '@/lib/admin-rules'
import type { Announcement, AnnouncementInput, Banner, BannerInput, Faq, FaqInput, Post, PostInput, Terms, UploadInput, UploadResult } from '@/types'
import { fieldError, type MockRequest, type Route } from '../core'
import { announcements, banners, config, faqs, posts } from '../db'
import { currentAccount } from '../session'
import { findById, logAdmin, nextId, removeItem } from './helpers'

// --- Thông báo ---

function createAnnouncement({ body }: MockRequest): Announcement {
  const announcement: Announcement = {
    ...(body as AnnouncementInput),
    id: nextId(announcements),
    author: currentAccount()?.user.fullName ?? 'Quản trị viên',
    createdAt: new Date().toISOString(),
  }
  announcements.unshift(announcement)
  logAdmin(`Đăng thông báo "${announcement.title}"`)
  return announcement
}

function updateAnnouncement(request: MockRequest): Announcement {
  const announcement = findById(announcements, request, 'thông báo')
  Object.assign(announcement, request.body as AnnouncementInput)
  logAdmin(`Sửa thông báo "${announcement.title}"`)
  return announcement
}

// --- Bài viết ---

function checkPost(input: PostInput, id?: number) {
  const slugError = validateSlug(input.slug)
  if (slugError) throw fieldError('slug', slugError)
  if (posts.some((post) => post.slug === input.slug && post.id !== id)) throw fieldError('slug', 'Đường dẫn này đã có bài viết khác dùng')
}

function createPost({ body }: MockRequest): Post {
  const input = body as PostInput
  checkPost(input)
  const post: Post = { ...input, id: nextId(posts), createdAt: new Date().toISOString() }
  posts.unshift(post)
  logAdmin(`Đăng bài viết "${post.title}"`)
  return post
}

function updatePost(request: MockRequest): Post {
  const post = findById(posts, request, 'bài viết')
  const input = request.body as PostInput
  checkPost(input, post.id)
  Object.assign(post, input)
  logAdmin(`Sửa bài viết "${post.title}"`)
  return post
}

// --- Câu hỏi thường gặp, banner, điều khoản ---

function createFaq({ body }: MockRequest): Faq {
  const faq = { ...(body as FaqInput), id: nextId(faqs) }
  faqs.push(faq)
  logAdmin(`Thêm câu hỏi "${faq.question}"`)
  return faq
}

function updateFaq(request: MockRequest): Faq {
  const faq = Object.assign(findById(faqs, request, 'câu hỏi'), request.body as FaqInput)
  logAdmin(`Sửa câu hỏi "${faq.question}"`)
  return faq
}

function createBanner({ body }: MockRequest): Banner {
  const banner = { ...(body as BannerInput), id: nextId(banners) }
  banners.push(banner)
  logAdmin(`Thêm banner "${banner.title}"`)
  return banner
}

function updateBanner(request: MockRequest): Banner {
  const banner = Object.assign(findById(banners, request, 'banner'), request.body as BannerInput)
  logAdmin(`Sửa banner "${banner.title}"`)
  return banner
}

function updateTerms({ body }: MockRequest) {
  config.terms = body as Terms
  logAdmin('Sửa điều khoản sử dụng')
  return null
}

/** Cách xóa giống nhau cho mọi loại nội dung. */
function deleteFrom<T extends { id: number }>(items: T[], name: string, titleOf: (item: T) => string) {
  return (request: MockRequest) => {
    const item = findById(items, request, name)
    removeItem(items, item)
    logAdmin(`Xóa ${name} "${titleOf(item)}"`)
    return null
  }
}

/** Backend thật lưu ảnh rồi trả về địa chỉ. Bản dùng thử giữ luôn ảnh trong bộ nhớ. */
const upload = ({ body }: MockRequest): UploadResult => ({ url: (body as UploadInput).dataUrl })

export const contentRoutes: Route[] = [
  ['POST', '/announcements', createAnnouncement],
  ['POST', '/announcements/:id', updateAnnouncement],
  ['POST', '/announcements/:id/delete', deleteFrom(announcements, 'thông báo', ({ title }) => title)],
  ['POST', '/posts', createPost],
  ['POST', '/posts/:id', updatePost],
  ['POST', '/posts/:id/delete', deleteFrom(posts, 'bài viết', ({ title }) => title)],
  ['POST', '/faqs', createFaq],
  ['POST', '/faqs/:id', updateFaq],
  ['POST', '/faqs/:id/delete', deleteFrom(faqs, 'câu hỏi', ({ question }) => question)],
  ['POST', '/banners', createBanner],
  ['POST', '/banners/:id', updateBanner],
  ['POST', '/banners/:id/delete', deleteFrom(banners, 'banner', ({ title }) => title)],
  ['POST', '/terms', updateTerms],
  ['POST', '/uploads', upload],
]
