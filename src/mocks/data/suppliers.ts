import type { Supplier, SupplierService } from '@/types'

export interface SupplierSeed extends Omit<Supplier, 'apiKeyHint' | 'checkedAt' | 'serverCount'> {
  apiKey: string
  checkedMinutesAgo: number
}

/** Nguồn mẫu. Địa chỉ và khóa đều là giả. */
export const supplierSeeds: SupplierSeed[] = [
  {
    id: 1,
    name: 'Nguồn Like Việt',
    apiUrl: 'https://nguon-viet.example/api/v2',
    apiKey: 'khoa-mau-cua-nguon-viet-71c4',
    currency: 'VND',
    balance: 4_850_000,
    lowBalance: 500_000,
    markupPercent: 40,
    isActive: true,
    lastError: null,
    checkedMinutesAgo: 4,
  },
  {
    id: 2,
    name: 'Nguồn quốc tế',
    apiUrl: 'https://nguon-quoc-te.example/api/v2',
    apiKey: 'khoa-mau-cua-nguon-quoc-te-09af',
    currency: 'USD',
    balance: 318_000,
    lowBalance: 1_000_000,
    markupPercent: 50,
    isActive: true,
    lastError: null,
    checkedMinutesAgo: 4,
  },
  {
    id: 3,
    name: 'Nguồn dự phòng',
    apiUrl: 'https://nguon-du-phong.example/api/v2',
    apiKey: 'khoa-mau-cua-nguon-du-phong-5e2b',
    currency: 'USD',
    balance: 1_260_000,
    lowBalance: 300_000,
    markupPercent: 50,
    isActive: false,
    lastError: 'Nguồn không trả lời sau 10 giây',
    checkedMinutesAgo: 95,
  },
]

/** Vài dịch vụ bên nguồn chưa có trên web, để thử nút Lấy dịch vụ. */
export const extraSupplierServices: Array<Omit<SupplierService, 'serverId'>> = [
  { id: '9001', name: 'Facebook Post Likes, 30 ngày bảo hành', category: 'Facebook Likes', cost: 2800, min: 50, max: 50_000, hasRefill: true },
  { id: '9002', name: 'Facebook Page Followers, tài khoản thật', category: 'Facebook Followers', cost: 21_000, min: 100, max: 100_000, hasRefill: true },
  { id: '9003', name: 'TikTok Views, tốc độ 2 triệu mỗi ngày', category: 'TikTok Views', cost: 45, min: 1000, max: 50_000_000, hasRefill: false },
  { id: '9004', name: 'TikTok Followers, lên đều', category: 'TikTok Followers', cost: 17_500, min: 50, max: 200_000, hasRefill: true },
  { id: '9005', name: 'Instagram Reels Views', category: 'Instagram Views', cost: 120, min: 100, max: 10_000_000, hasRefill: false },
  { id: '9006', name: 'YouTube Views, giữ chân 60 giây', category: 'YouTube Views', cost: 26_000, min: 500, max: 1_000_000, hasRefill: true },
  { id: '9007', name: 'Telegram Post Views, 5 bài gần nhất', category: 'Telegram Views', cost: 310, min: 50, max: 500_000, hasRefill: false },
]
