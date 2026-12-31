import {
  FacebookLogoIcon,
  GlobeIcon,
  type Icon,
  InstagramLogoIcon,
  ShoppingCartSimpleIcon,
  SoundcloudLogoIcon,
  StorefrontIcon,
  TelegramLogoIcon,
  ThreadsLogoIcon,
  TiktokLogoIcon,
  VideoCameraIcon,
  XLogoIcon,
  YoutubeLogoIcon,
} from '@phosphor-icons/react'

export interface PlatformStyle {
  icon: Icon
  background: string
}

/** Icon và màu theo slug của nền tảng. */
const platformStyles: Record<string, PlatformStyle> = {
  facebook: { icon: FacebookLogoIcon, background: '#1877f2' },
  tiktok: { icon: TiktokLogoIcon, background: '#121212' },
  instagram: { icon: InstagramLogoIcon, background: 'linear-gradient(45deg, #feda75, #fa7e1e 25%, #d62976 55%, #962fbf 80%, #4f5bd5)' },
  youtube: { icon: YoutubeLogoIcon, background: '#ff0033' },
  telegram: { icon: TelegramLogoIcon, background: '#26a5e4' },
  twitter: { icon: XLogoIcon, background: '#121212' },
  shopee: { icon: StorefrontIcon, background: '#ee4d2d' },
  lazada: { icon: ShoppingCartSimpleIcon, background: 'linear-gradient(135deg, #1a1aa8, #f5228d)' },
  threads: { icon: ThreadsLogoIcon, background: '#121212' },
  'traffic-web': { icon: GlobeIcon, background: '#0891b2' },
  kwai: { icon: VideoCameraIcon, background: '#ff7300' },
  soundcloud: { icon: SoundcloudLogoIcon, background: '#ff5500' },
}

/** Nền tảng mới thêm từ admin mà chưa khai báo ở trên vẫn hiện icon mặc định. */
const fallbackStyle: PlatformStyle = { icon: GlobeIcon, background: '#8481ff' }

export function getPlatformStyle(slug: string): PlatformStyle {
  return platformStyles[slug] ?? fallbackStyle
}
