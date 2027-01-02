import { ArticleIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { ImageField } from '@/components/form/ImageField'
import { TextareaField, TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { PostCover } from '@/components/shared/PostCover'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/ui/States'
import { paths } from '@/config/paths'
import { useAdminForm } from '@/hooks/use-admin-form'
import { usePost, usePosts } from '@/hooks/use-content'
import type { DialogProps } from '@/hooks/use-dialog'
import { toSlug, validateRequired, validateSlug } from '@/lib/admin-rules'
import { formatDate } from '@/lib/format'
import { sectionsToText, textToSections, validateSections } from '@/lib/sections'
import { adminService } from '@/services/admin'
import type { PostInput, PostSummary } from '@/types'
import { ContentList } from './ContentList'
import { SectionsField } from './SectionsField'

interface FormValues extends Pick<PostInput, 'title' | 'slug' | 'excerpt'> {
  imageUrl: string
  /** null là chưa sửa, khi đó dùng nội dung đã lưu. */
  text: string | null
}

/** Form thêm hoặc sửa bài viết. Danh sách chỉ có phần tóm tắt, nên phần nội dung của bài cũ được tải thêm lúc mở form. */
function PostModal({ post, ...dialog }: DialogProps & { post?: PostSummary }) {
  const { data: saved, isError, refetch } = usePost(post?.slug ?? '', { isEnabled: post !== undefined && dialog.isOpen })
  const savedText = saved ? sectionsToText(saved.sections) : ''
  const textOf = (values: FormValues) => values.text ?? savedText
  const form = useAdminForm<FormValues>({
    initial: { title: post?.title ?? '', slug: post?.slug ?? '', excerpt: post?.excerpt ?? '', imageUrl: post?.imageUrl ?? '', text: null },
    validate: (values) => ({
      title: validateRequired(values.title, 'tiêu đề'),
      slug: validateSlug(values.slug),
      excerpt: validateRequired(values.excerpt, 'tóm tắt'),
      text: validateSections(textOf(values)),
    }),
    send: ({ title, slug, excerpt, imageUrl, ...values }) =>
      adminService.savePost(post?.id ?? null, {
        title,
        slug,
        excerpt,
        imageUrl: imageUrl || null,
        sections: textToSections(textOf({ title, slug, excerpt, imageUrl, ...values })),
      }),
    message: post ? 'Đã lưu bài viết' : 'Đã đăng bài viết',
    onSaved: dialog.onClose,
  })
  const { title, slug } = form.values

  function renderTextField() {
    if (post && !saved) return isError ? <ErrorState onRetry={() => void refetch()} /> : <Skeleton className="h-80" />
    return <SectionsField {...form.field('text')} value={textOf(form.values)} />
  }

  return (
    <FormModal {...dialog} size="lg" title={post ? 'Sửa bài viết' : 'Thêm bài viết'} icon={ArticleIcon} submitLabel={post ? 'Lưu' : 'Đăng'} form={form}>
      <TextField
        label="Tiêu đề"
        maxLength={120}
        {...form.field('title')}
        onChange={(next) => form.change({ title: next, ...(!post && slug === toSlug(title) && { slug: toSlug(next) }) })}
      />
      <TextField
        label="Đường dẫn"
        hint={post && 'Đổi đường dẫn thì link cũ đã chia sẻ sẽ hỏng.'}
        maxLength={120}
        spellCheck={false}
        {...form.field('slug')}
      />
      <TextareaField label="Tóm tắt" hint="Hiện trên thẻ bài viết và đầu bài." rows={2} maxLength={300} {...form.field('excerpt')} />
      <div className="max-w-sm">
        <ImageField label="Ảnh bìa" hint="Tỉ lệ 16:9, ví dụ 1280 x 720. Có thể bỏ trống." frameClassName="aspect-video" isOptional {...form.field('imageUrl')} />
      </div>
      {renderTextField()}
    </FormModal>
  )
}

export function PostsPanel() {
  return (
    <ContentList
      query={usePosts()}
      unit="bài viết"
      hint="Hiện ở trang Blog & kiến thức, mới nhất đứng trên."
      titleOf={({ title }) => title}
      remove={adminService.deletePost}
      renderForm={(post, props) => <PostModal post={post} {...props} />}
      renderItem={({ slug, title, excerpt, imageUrl, createdAt }) => (
        <div className="flex gap-4">
          <PostCover imageUrl={imageUrl} className="max-w-36 shrink-0 self-start rounded-lg max-sm:hidden" />
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-ink">
              <Link to={paths.post(slug)} className="hover:text-primary-ink hover:underline">
                {title}
              </Link>
            </h2>
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed font-normal text-ink-2">{excerpt}</p>
            <p className="mt-1.5 text-[13px] font-normal text-ink-3">{formatDate(createdAt)}</p>
          </div>
        </div>
      )}
    />
  )
}
