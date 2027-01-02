import { ImageSquareIcon } from '@phosphor-icons/react'
import { ImageField } from '@/components/form/ImageField'
import { TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { useAdminForm } from '@/hooks/use-admin-form'
import { useBanners } from '@/hooks/use-content'
import type { DialogProps } from '@/hooks/use-dialog'
import { validateLinkTarget, validateRequired } from '@/lib/admin-rules'
import { adminService } from '@/services/admin'
import type { Banner, BannerInput } from '@/types'
import { ContentList } from './ContentList'

function BannerModal({ banner, ...dialog }: DialogProps & { banner?: Banner }) {
  const form = useAdminForm<BannerInput>({
    initial: {
      title: banner?.title ?? '',
      imageUrl: banner?.imageUrl ?? '',
      mobileImageUrl: banner?.mobileImageUrl ?? '',
      linkUrl: banner?.linkUrl ?? '',
    },
    validate: ({ title, imageUrl, mobileImageUrl, linkUrl }) => ({
      imageUrl: imageUrl ? null : 'Vui lòng chọn ảnh',
      mobileImageUrl: mobileImageUrl ? null : 'Vui lòng chọn ảnh',
      title: validateRequired(title, 'mô tả'),
      linkUrl: validateLinkTarget(linkUrl),
    }),
    send: (values) => adminService.saveBanner(banner?.id ?? null, values),
    message: banner ? 'Đã lưu banner' : 'Đã thêm banner',
    onSaved: dialog.onClose,
  })
  return (
    <FormModal {...dialog} size="lg" title={banner ? 'Sửa banner' : 'Thêm banner'} icon={ImageSquareIcon} form={form}>
      <ImageField label="Ảnh trên máy tính" hint="Cỡ 1200 x 160, khác tỉ lệ thì bị cắt bớt." frameClassName="aspect-[1200/160]" {...form.field('imageUrl')} />
      <div className="max-w-sm">
        <ImageField label="Ảnh trên điện thoại" hint="Cỡ 800 x 300." frameClassName="aspect-[800/300]" {...form.field('mobileImageUrl')} />
      </div>
      <TextField label="Mô tả" hint="Hiện khi ảnh không tải được, và cho người dùng trình đọc màn hình." maxLength={120} {...form.field('title')} />
      <TextField label="Bấm vào thì mở" placeholder="/nap-tien hoặc https://..." spellCheck={false} {...form.field('linkUrl')} />
    </FormModal>
  )
}

export function BannersPanel() {
  return (
    <ContentList
      query={useBanners()}
      unit="banner"
      hint="Hiện ở đầu trang chủ. Có nhiều banner thì tự chuyển."
      titleOf={({ title }) => title}
      remove={adminService.deleteBanner}
      renderForm={(banner, props) => <BannerModal banner={banner} {...props} />}
      renderItem={({ title, imageUrl, mobileImageUrl, linkUrl }) => (
        <>
          <picture>
            <source media="(max-width: 767px)" srcSet={mobileImageUrl} />
            <img src={imageUrl} alt="" className="aspect-[800/300] w-full rounded-lg object-cover md:aspect-[1200/160]" />
          </picture>
          <h2 className="mt-3 text-[15px] font-semibold text-ink">{title}</h2>
          <p className="mt-0.5 text-[13px] font-normal break-all text-ink-3">Mở {linkUrl}</p>
        </>
      )}
    />
  )
}
