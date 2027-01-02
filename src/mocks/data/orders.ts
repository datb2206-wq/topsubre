import type { OrderSource, OrderStatus, Reaction } from '@/types'

/** Số tiền và mã đơn do db.ts tự tính từ bảng giá, nên không khai báo ở đây. */
export interface OrderSeed {
  serverId: number
  link: string
  quantity: number
  startCount: number
  status: OrderStatus
  hoursAgo: number
  /** Mặc định là đặt trên web. */
  source?: OrderSource
  /** Mặc định: bằng quantity nếu đã hoàn thành, bằng 0 nếu chưa. */
  delivered?: number
  minutes?: number
  reaction?: Reaction
  comments?: string[]
  note?: string
  errorMessage?: string
  /** Đơn hủy và đơn lỗi mặc định đã được hoàn phần chưa chạy. */
  isRefunded?: boolean
}

const FB = 'https://www.facebook.com'
const TT = 'https://www.tiktok.com/@vidu.channel'
const IG = 'https://www.instagram.com'
const YT = 'https://www.youtube.com'
const TG = 'https://t.me/vidu_channel'

/** Sắp xếp từ mới đến cũ. */
export const orderSeeds: OrderSeed[] = [
  { serverId: 101, link: `${FB}/vidu.shop/posts/122100000000046`, quantity: 1000, startCount: 128, delivered: 340, status: 'running', reaction: 'love', hoursAgo: 0.3 },
  { serverId: 702, link: `${FB}/vidu.shop/videos/1000000000000045`, quantity: 200, minutes: 120, startCount: 12, delivered: 200, status: 'running', hoursAgo: 1.2 },
  { serverId: 1302, link: TT, quantity: 2000, startCount: 5310, delivered: 1280, status: 'running', hoursAgo: 2 },
  { serverId: 2202, link: `${IG}/vidu.studio/`, quantity: 1000, startCount: 842, delivered: 615, status: 'running', hoursAgo: 9, note: 'Chạy đều trong ngày' },
  { serverId: 1101, link: `${TT}/video/7400000000000000044`, quantity: 100_000, startCount: 1520, status: 'completed', hoursAgo: 14, source: 'api' },
  { serverId: 3402, link: `${YT}/@vidu-channel`, quantity: 500, startCount: 1210, delivered: 96, status: 'running', hoursAgo: 22 },
  { serverId: 105, link: `${FB}/photo/?fbid=122100000000043`, quantity: 300, startCount: 41, status: 'completed', reaction: 'like', hoursAgo: 26 },
  { serverId: 201, link: `${FB}/vidu.shop/posts/122100000000042?comment_id=1000000000000001`, quantity: 100, startCount: 3, status: 'error', reaction: 'haha', hoursAgo: 30, errorMessage: 'Không tìm thấy bình luận theo link đã nhập. Đơn đã được hoàn tiền.' },
  { serverId: 4102, link: TG, quantity: 1000, startCount: 2204, delivered: 730, status: 'running', hoursAgo: 33 },
  { serverId: 802, link: `${FB}/reel/1000000000000041`, quantity: 50_000, startCount: 904, status: 'completed', hoursAgo: 41, source: 'api' },
  { serverId: 1202, link: `${TT}/video/7400000000000000040`, quantity: 1000, startCount: 88, status: 'completed', hoursAgo: 49, source: 'api' },
  { serverId: 301, link: `${FB}/vidu.shop/posts/122100000000039`, quantity: 5, startCount: 2, status: 'completed', hoursAgo: 52, comments: ['Bình luận mẫu 1', 'Bình luận mẫu 2', 'Bình luận mẫu 3', 'Bình luận mẫu 4', 'Bình luận mẫu 5'] },
  { serverId: 402, link: `${FB}/vidu.shop`, quantity: 3000, startCount: 1450, status: 'completed', hoursAgo: 60 },
  { serverId: 2101, link: `${IG}/p/VIDU0000037/`, quantity: 1000, startCount: 64, status: 'completed', hoursAgo: 74 },
  { serverId: 3101, link: `${YT}/watch?v=VIDU0000036`, quantity: 2000, startCount: 310, delivered: 800, status: 'cancelled', hoursAgo: 81, note: 'Khách đổi video khác' },
  { serverId: 1101, link: `${TT}/video/7400000000000000035`, quantity: 50_000, startCount: 780, status: 'completed', hoursAgo: 96, source: 'api' },
  { serverId: 502, link: `${FB}/groups/1000000000000034`, quantity: 500, startCount: 1180, status: 'completed', hoursAgo: 105 },
  { serverId: 4201, link: `${TG}/133`, quantity: 5000, startCount: 210, status: 'completed', hoursAgo: 118, source: 'api' },
  { serverId: 103, link: `${FB}/vidu.shop/posts/122100000000032`, quantity: 2000, startCount: 19, status: 'completed', reaction: 'love', hoursAgo: 131 },
  { serverId: 5201, link: 'https://x.com/vidu_account', quantity: 200, startCount: 57, status: 'error', hoursAgo: 140, errorMessage: 'Tài khoản đang ở chế độ riêng tư. Đơn đã được hoàn tiền.' },
  { serverId: 1601, link: `${TT}/live`, quantity: 300, minutes: 60, startCount: 21, status: 'completed', hoursAgo: 152 },
  { serverId: 6101, link: 'https://www.threads.net/@vidu.studio/post/VIDU0000029', quantity: 200, startCount: 8, status: 'completed', hoursAgo: 170 },
  { serverId: 2401, link: `${IG}/reel/VIDU0000028/`, quantity: 20_000, startCount: 450, status: 'completed', hoursAgo: 188, source: 'api' },
  { serverId: 104, link: `${FB}/vidu.shop/posts/122100000000027`, quantity: 1000, startCount: 77, status: 'completed', reaction: 'like', hoursAgo: 200 },
  { serverId: 3301, link: `${YT}/watch?v=VIDU0000026`, quantity: 500, startCount: 42, status: 'completed', hoursAgo: 231 },
  { serverId: 7101, link: 'https://soundcloud.com/vidu-music/ban-thu-25', quantity: 100_000, startCount: 1930, status: 'completed', hoursAgo: 262, source: 'api' },
  { serverId: 1301, link: TT, quantity: 1000, startCount: 4280, status: 'completed', hoursAgo: 290 },
  { serverId: 401, link: `${FB}/vidu.canhan`, quantity: 1000, startCount: 390, status: 'cancelled', hoursAgo: 315 },
  { serverId: 2201, link: `${IG}/vidu.studio/`, quantity: 500, startCount: 330, status: 'completed', hoursAgo: 340 },
  { serverId: 1203, link: `${TT}/video/7400000000000000021`, quantity: 200, startCount: 15, status: 'completed', hoursAgo: 372 },
  { serverId: 801, link: `${FB}/watch/?v=1000000000000020`, quantity: 100_000, startCount: 2100, status: 'completed', hoursAgo: 410 },
  { serverId: 106, link: `${FB}/vidu.shop/posts/122100000000019`, quantity: 200, startCount: 34, status: 'completed', reaction: 'wow', hoursAgo: 455 },
  { serverId: 4101, link: TG, quantity: 1000, startCount: 1190, status: 'completed', hoursAgo: 500 },
  { serverId: 1501, link: `${TT}/video/7400000000000000017`, quantity: 5000, startCount: 12, status: 'completed', hoursAgo: 560 },
  { serverId: 3201, link: `${YT}/shorts/VIDU0000016`, quantity: 1000, startCount: 96, status: 'error', hoursAgo: 610, delivered: 250, errorMessage: 'Video bị xóa khi đơn đang chạy. Phần chưa chạy đã được hoàn tiền.' },
  { serverId: 602, link: `${FB}/vidu.shop/posts/122100000000015`, quantity: 50, startCount: 4, status: 'completed', hoursAgo: 680 },
  { serverId: 102, link: `${FB}/vidu.shop/posts/122100000000014`, quantity: 3000, startCount: 52, status: 'completed', reaction: 'like', hoursAgo: 760 },
  { serverId: 1102, link: `${TT}/video/7400000000000000013`, quantity: 20_000, startCount: 640, status: 'completed', hoursAgo: 850 },
  { serverId: 2102, link: `${IG}/p/VIDU0000012/`, quantity: 500, startCount: 71, status: 'completed', hoursAgo: 940 },
  { serverId: 901, link: `${FB}/stories/1000000000000011`, quantity: 300, startCount: 0, status: 'cancelled', hoursAgo: 1050 },
  { serverId: 403, link: `${FB}/vidu.canhan`, quantity: 500, startCount: 210, status: 'completed', hoursAgo: 1180 },
  { serverId: 101, link: `${FB}/vidu.shop/posts/122100000000009`, quantity: 1000, startCount: 23, status: 'completed', reaction: 'like', hoursAgo: 1330 },
  { serverId: 1201, link: `${TT}/video/7400000000000000008`, quantity: 1000, startCount: 30, status: 'completed', hoursAgo: 1480 },
  { serverId: 501, link: `${FB}/groups/1000000000000034`, quantity: 1000, startCount: 160, status: 'completed', hoursAgo: 1640 },
  { serverId: 7301, link: 'https://soundcloud.com/vidu-music', quantity: 100, startCount: 45, status: 'completed', hoursAgo: 1800 },
  { serverId: 101, link: `${FB}/vidu.shop/posts/122100000000005`, quantity: 200, startCount: 6, status: 'completed', reaction: 'like', hoursAgo: 1950, note: 'Đơn chạy thử' },
]
