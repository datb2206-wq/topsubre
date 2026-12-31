import type { OrderFormType, ServerStatus, ServiceNote } from '@/types'

export interface ServerSeed {
  id: number
  name: string
  /** VNĐ cho 1.000 đơn vị. */
  rate: number
  min: number
  max: number
  speed: string
  warrantyDays: number
  isRefundable: boolean
  description: string
  status: ServerStatus
  tags: string[]
}

export interface CategorySeed {
  id: number
  slug: string
  name: string
  /** Phần đầu mã ngắn của server, ví dụ "like" thành like1, like2. */
  codePrefix: string
  formType?: OrderFormType
  linkPlaceholder: string
  /** Lưu ý riêng, hiển thị sau phần lưu ý chung. */
  notes?: ServiceNote[]
  servers: ServerSeed[]
}

export interface PlatformSeed {
  id: number
  slug: string
  name: string
  categories: CategorySeed[]
}

const NO_WARRANTY = 'Không bảo hành, số lượng có thể tụt theo thời gian.'
const REFILL = 'Tụt trong thời gian bảo hành sẽ được bù tự động.'
const VIETNAM = 'Tài khoản Việt, có ảnh đại diện.'

function server(
  id: number,
  name: string,
  rate: number,
  [min, max]: [min: number, max: number],
  speed: string,
  description: string,
  extra: Partial<Pick<ServerSeed, 'warrantyDays' | 'isRefundable' | 'status' | 'tags'>> = {},
): ServerSeed {
  return { id, name, rate, min, max, speed, description, warrantyDays: 0, isRefundable: true, status: 'active', tags: [], ...extra }
}

/** Lưu ý chung cho mọi dịch vụ. */
export const commonNotes: ServiceNote[] = [
  {
    tone: 'warning',
    text: 'Không nhận đơn cho nội dung vi phạm pháp luật, chính trị hoặc đồi trụy. Người đặt đơn tự chịu trách nhiệm về nội dung của mình.',
  },
  {
    tone: 'warning',
    text: 'Không đặt thêm đơn cho cùng một link khi đơn cũ đang chạy, kể cả ở hệ thống khác. Trường hợp này không được xử lý nếu thiếu số lượng.',
  },
  { tone: 'warning', text: 'Kiểm tra kỹ link trước khi đặt. Đơn sai link do người đặt nhập nhầm sẽ không được hoàn tiền.' },
  { tone: 'guide', text: 'Để nội dung ở chế độ công khai trong suốt thời gian chạy đơn.' },
  { tone: 'guide', text: 'Nên đặt thử số lượng nhỏ trước khi chạy số lượng lớn.' },
]

const facebook: CategorySeed[] = [
  {
    id: 1,
    slug: 'tang-like-bai-viet',
    name: 'Tăng Like Bài Viết',
    codePrefix: 'like',
    formType: 'reaction',
    linkPlaceholder: 'https://www.facebook.com/tentrang/posts/...',
    notes: [
      { tone: 'guide', text: 'Với ảnh đại diện và ảnh bìa, hãy mở trực tiếp ảnh rồi sao chép link dạng photo.' },
      { tone: 'guide', text: 'Video và Reels có thể thiếu nhiều hơn bài viết thường.' },
    ],
    servers: [
      server(101, 'Like bài viết tốc độ nhanh', 1900, [50, 10_000], '5.000 - 10.000 / ngày', `Cảm xúc Thương thương đang tạm chưa nhận đơn, các cảm xúc khác dùng bình thường.\n${NO_WARRANTY}`, { tags: ['Độc quyền'] }),
      server(102, 'Like bài viết giá rẻ 1', 2600, [50, 100_000], '10.000 - 20.000 / ngày', `Lên nhanh trong vòng 5 phút.\n${NO_WARRANTY}`),
      server(103, 'Like bài viết giá rẻ 2', 2200, [50, 100_000], '5.000 / ngày', `Giờ cao điểm có thể lên chậm.\n${NO_WARRANTY}`),
      server(104, 'Like bài viết ổn định', 4000, [100, 100_000], '20.000 / ngày', REFILL, { warrantyDays: 7 }),
      server(105, 'Like Việt cơ bản', 17_400, [50, 20_000], '2.000 / ngày', `${VIETNAM}\n${REFILL}`, { warrantyDays: 15, tags: ['Hot'] }),
      server(106, 'Like Việt chất lượng cao', 22_900, [50, 20_000], '3.000 / ngày', `${VIETNAM} Có bài đăng và bạn bè.\n${REFILL}`, { warrantyDays: 30, tags: ['Hot'] }),
      server(107, 'Like Việt cảm xúc ngẫu nhiên', 30_800, [50, 10_000], '1.500 / ngày', `Trộn ngẫu nhiên Like, Yêu thích, Haha và Wow.\n${REFILL}`, { warrantyDays: 30 }),
      server(108, 'Like bài viết dự phòng', 4700, [100, 50_000], '5.000 / ngày', 'Đang nâng cấp nguồn, sẽ mở lại sớm.', { status: 'maintenance' }),
      server(109, 'Like bài viết đời cũ', 4500, [100, 100_000], '5.000 / ngày', 'Đã ngừng nhận đơn.', { status: 'disabled' }),
    ],
  },
  {
    id: 2,
    slug: 'tang-like-binh-luan',
    name: 'Tăng Like Bình Luận',
    codePrefix: 'likecmt',
    formType: 'reaction',
    linkPlaceholder: 'https://www.facebook.com/.../posts/...?comment_id=...',
    notes: [{ tone: 'guide', text: 'Bấm vào thời gian của bình luận để lấy đúng link có comment_id.' }],
    servers: [
      server(201, 'Like bình luận nhanh', 6500, [20, 5000], '2.000 / ngày', NO_WARRANTY),
      server(202, 'Like bình luận Việt', 24_000, [20, 3000], '1.000 / ngày', `${VIETNAM}\n${REFILL}`, { warrantyDays: 7, tags: ['Hot'] }),
    ],
  },
  {
    id: 3,
    slug: 'tang-binh-luan',
    name: 'Tăng Bình Luận',
    codePrefix: 'cmt',
    formType: 'comment',
    linkPlaceholder: 'https://www.facebook.com/tentrang/posts/...',
    servers: [
      server(301, 'Bình luận Việt', 320_000, [5, 1000], '500 / ngày', `${VIETNAM}\nBình luận chạy theo thứ tự các dòng bạn nhập.`),
      server(302, 'Bình luận Việt tài khoản lâu năm', 480_000, [5, 500], '200 / ngày', `${VIETNAM} Tài khoản hoạt động trên 1 năm.\n${REFILL}`, { warrantyDays: 7 }),
    ],
  },
  {
    id: 4,
    slug: 'tang-theo-doi',
    name: 'Tăng Theo Dõi Cá Nhân, Fanpage',
    codePrefix: 'sub',
    linkPlaceholder: 'https://www.facebook.com/tentrang',
    notes: [{ tone: 'guide', text: 'Trang cá nhân cần bật nút Theo dõi và cho phép mọi người theo dõi.' }],
    servers: [
      server(401, 'Theo dõi giá rẻ', 9500, [100, 200_000], '10.000 / ngày', NO_WARRANTY),
      server(402, 'Theo dõi ổn định', 18_500, [100, 500_000], '20.000 / ngày', REFILL, { warrantyDays: 30, tags: ['Hot'] }),
      server(403, 'Theo dõi tài khoản Việt', 46_000, [100, 50_000], '3.000 / ngày', `${VIETNAM}\n${REFILL}`, { warrantyDays: 30 }),
      server(404, 'Theo dõi tốc độ chậm', 14_000, [500, 100_000], '1.000 / ngày', 'Lên đều mỗi ngày, phù hợp trang mới lập.', { status: 'maintenance' }),
    ],
  },
  {
    id: 5,
    slug: 'tang-thanh-vien-nhom',
    name: 'Tăng Thành Viên Nhóm',
    codePrefix: 'group',
    linkPlaceholder: 'https://www.facebook.com/groups/...',
    notes: [{ tone: 'guide', text: 'Tắt duyệt thành viên và tắt câu hỏi khi xin vào nhóm.' }],
    servers: [
      server(501, 'Thành viên nhóm giá rẻ', 12_500, [500, 100_000], '10.000 / ngày', NO_WARRANTY),
      server(502, 'Thành viên nhóm Việt', 39_000, [200, 30_000], '2.000 / ngày', `${VIETNAM}\n${REFILL}`, { warrantyDays: 15 }),
    ],
  },
  {
    id: 6,
    slug: 'tang-chia-se',
    name: 'Tăng Chia Sẻ Bài Viết',
    codePrefix: 'share',
    linkPlaceholder: 'https://www.facebook.com/tentrang/posts/...',
    servers: [
      server(601, 'Chia sẻ ảo', 1200, [100, 100_000], '50.000 / ngày', `Chỉ tăng số đếm, không hiện danh sách người chia sẻ.\n${NO_WARRANTY}`),
      server(602, 'Chia sẻ Việt lên tường', 58_000, [20, 2000], '500 / ngày', `${VIETNAM}\nCó hiện trong danh sách người chia sẻ.`),
    ],
  },
  {
    id: 7,
    slug: 'tang-mat-livestream',
    name: 'Tăng Mắt Livestream',
    codePrefix: 'live',
    formType: 'livestream',
    linkPlaceholder: 'https://www.facebook.com/tentrang/videos/...',
    notes: [{ tone: 'guide', text: 'Đặt đơn khi phiên live đã bắt đầu. Mắt lên sau 1 đến 5 phút.' }],
    servers: [
      server(701, 'Mắt livestream cơ bản', 900, [50, 5000], 'Lên trong 5 phút', 'Dao động khoảng 10% so với số lượng đặt.'),
      server(702, 'Mắt livestream ổn định', 1500, [50, 10_000], 'Lên trong 2 phút', 'Giữ đều suốt phiên. Nếu live bị ngắt, đơn tiếp tục khi mở lại cùng link.', { tags: ['Hot'] }),
    ],
  },
  {
    id: 8,
    slug: 'tang-view-video',
    name: 'Tăng View Video, Reels',
    codePrefix: 'view',
    linkPlaceholder: 'https://www.facebook.com/reel/...',
    servers: [
      server(801, 'View video 3 giây', 350, [500, 5_000_000], '200.000 / ngày', NO_WARRANTY),
      server(802, 'View Reels', 600, [500, 2_000_000], '100.000 / ngày', NO_WARRANTY),
      server(803, 'View video 1 phút', 7200, [500, 500_000], '20.000 / ngày', 'Video phải dài hơn 1 phút.'),
    ],
  },
  {
    id: 9,
    slug: 'tang-view-story',
    name: 'Tăng View Story',
    codePrefix: 'story',
    linkPlaceholder: 'https://www.facebook.com/stories/...',
    servers: [server(901, 'View story', 8800, [50, 20_000], '5.000 / ngày', 'Story phải còn hạn trên 6 giờ.')],
  },
]

const tiktok: CategorySeed[] = [
  {
    id: 11,
    slug: 'tang-view-video',
    name: 'Tăng View Video',
    codePrefix: 'ttview',
    linkPlaceholder: 'https://www.tiktok.com/@tenkenh/video/...',
    servers: [
      server(1101, 'View TikTok siêu nhanh', 80, [1000, 10_000_000], '1.000.000 / ngày', NO_WARRANTY, { tags: ['Hot'] }),
      server(1102, 'View TikTok ổn định', 150, [500, 5_000_000], '300.000 / ngày', REFILL, { warrantyDays: 7 }),
    ],
  },
  {
    id: 12,
    slug: 'tang-tim-video',
    name: 'Tăng Tim Video',
    codePrefix: 'tttim',
    linkPlaceholder: 'https://www.tiktok.com/@tenkenh/video/...',
    servers: [
      server(1201, 'Tim giá rẻ', 5400, [50, 100_000], '10.000 / ngày', NO_WARRANTY),
      server(1202, 'Tim ổn định', 8900, [50, 100_000], '20.000 / ngày', REFILL, { warrantyDays: 30 }),
      server(1203, 'Tim tài khoản Việt', 27_000, [20, 10_000], '2.000 / ngày', `${VIETNAM}\n${REFILL}`, { warrantyDays: 15, tags: ['Hot'] }),
    ],
  },
  {
    id: 13,
    slug: 'tang-theo-doi',
    name: 'Tăng Theo Dõi',
    codePrefix: 'ttsub',
    linkPlaceholder: 'https://www.tiktok.com/@tenkenh',
    servers: [
      server(1301, 'Theo dõi giá rẻ', 21_000, [50, 100_000], '5.000 / ngày', NO_WARRANTY),
      server(1302, 'Theo dõi ổn định', 34_000, [50, 200_000], '10.000 / ngày', REFILL, { warrantyDays: 30, tags: ['Hot'] }),
      server(1303, 'Theo dõi tài khoản Việt', 72_000, [50, 20_000], '1.000 / ngày', `${VIETNAM}\n${REFILL}`, { warrantyDays: 30 }),
    ],
  },
  {
    id: 14,
    slug: 'tang-binh-luan',
    name: 'Tăng Bình Luận',
    codePrefix: 'ttcmt',
    formType: 'comment',
    linkPlaceholder: 'https://www.tiktok.com/@tenkenh/video/...',
    servers: [server(1401, 'Bình luận theo nội dung', 290_000, [5, 1000], '300 / ngày', 'Bình luận chạy theo thứ tự các dòng bạn nhập.')],
  },
  {
    id: 15,
    slug: 'tang-chia-se',
    name: 'Tăng Chia Sẻ, Lưu Video',
    codePrefix: 'ttshare',
    linkPlaceholder: 'https://www.tiktok.com/@tenkenh/video/...',
    servers: [
      server(1501, 'Chia sẻ video', 900, [100, 500_000], '100.000 / ngày', NO_WARRANTY),
      server(1502, 'Lưu video vào yêu thích', 3200, [100, 200_000], '30.000 / ngày', NO_WARRANTY),
    ],
  },
  {
    id: 16,
    slug: 'tang-mat-live',
    name: 'Tăng Mắt Live',
    codePrefix: 'ttlive',
    formType: 'livestream',
    linkPlaceholder: 'https://www.tiktok.com/@tenkenh/live',
    notes: [{ tone: 'guide', text: 'Đặt đơn khi phiên live đã bắt đầu. Mắt lên sau 1 đến 5 phút.' }],
    servers: [
      server(1601, 'Mắt live TikTok', 1100, [50, 10_000], 'Lên trong 5 phút', 'Dao động khoảng 10% so với số lượng đặt.'),
      server(1602, 'Mắt live TikTok ổn định', 1900, [50, 10_000], 'Lên trong 2 phút', 'Giữ đều suốt phiên live.', { status: 'maintenance' }),
    ],
  },
]

const instagram: CategorySeed[] = [
  {
    id: 21,
    slug: 'tang-like',
    name: 'Tăng Lượt Thích',
    codePrefix: 'iglike',
    linkPlaceholder: 'https://www.instagram.com/p/...',
    servers: [
      server(2101, 'Like Instagram giá rẻ', 1800, [50, 200_000], '50.000 / ngày', NO_WARRANTY),
      server(2102, 'Like Instagram ổn định', 4200, [50, 100_000], '20.000 / ngày', REFILL, { warrantyDays: 30 }),
    ],
  },
  {
    id: 22,
    slug: 'tang-theo-doi',
    name: 'Tăng Theo Dõi',
    codePrefix: 'igsub',
    linkPlaceholder: 'https://www.instagram.com/tentaikhoan/',
    notes: [{ tone: 'guide', text: 'Tắt chế độ tài khoản riêng tư trước khi đặt đơn.' }],
    servers: [
      server(2201, 'Theo dõi giá rẻ', 12_800, [50, 500_000], '30.000 / ngày', NO_WARRANTY),
      server(2202, 'Theo dõi bảo hành dài hạn', 26_500, [50, 300_000], '10.000 / ngày', REFILL, { warrantyDays: 90, tags: ['Hot'] }),
      server(2203, 'Theo dõi tài khoản Việt', 64_000, [50, 10_000], '1.000 / ngày', `${VIETNAM}\n${REFILL}`, { warrantyDays: 30 }),
    ],
  },
  {
    id: 23,
    slug: 'tang-binh-luan',
    name: 'Tăng Bình Luận',
    codePrefix: 'igcmt',
    formType: 'comment',
    linkPlaceholder: 'https://www.instagram.com/p/...',
    servers: [server(2301, 'Bình luận theo nội dung', 260_000, [5, 1000], '300 / ngày', 'Bình luận chạy theo thứ tự các dòng bạn nhập.')],
  },
  {
    id: 24,
    slug: 'tang-view',
    name: 'Tăng View Reels, Story',
    codePrefix: 'igview',
    linkPlaceholder: 'https://www.instagram.com/reel/...',
    servers: [
      server(2401, 'View Reels', 120, [500, 5_000_000], '500.000 / ngày', NO_WARRANTY),
      server(2402, 'View story', 1600, [100, 50_000], '20.000 / ngày', 'Story phải còn hạn trên 6 giờ.'),
    ],
  },
]

const youtube: CategorySeed[] = [
  {
    id: 31,
    slug: 'tang-view-video',
    name: 'Tăng View Video',
    codePrefix: 'ytview',
    linkPlaceholder: 'https://www.youtube.com/watch?v=...',
    servers: [
      server(3101, 'View YouTube bảo hành', 28_000, [500, 1_000_000], '5.000 / ngày', REFILL, { warrantyDays: 30, tags: ['Hot'] }),
      server(3102, 'View YouTube giữ chân 1 phút', 39_500, [500, 500_000], '3.000 / ngày', `Video phải dài hơn 1 phút.\n${REFILL}`, { warrantyDays: 30 }),
    ],
  },
  {
    id: 32,
    slug: 'tang-view-shorts',
    name: 'Tăng View Shorts',
    codePrefix: 'ytshort',
    linkPlaceholder: 'https://www.youtube.com/shorts/...',
    servers: [server(3201, 'View Shorts', 22_000, [500, 1_000_000], '20.000 / ngày', NO_WARRANTY)],
  },
  {
    id: 33,
    slug: 'tang-like',
    name: 'Tăng Like Video, Shorts',
    codePrefix: 'ytlike',
    linkPlaceholder: 'https://www.youtube.com/watch?v=...',
    servers: [
      server(3301, 'Like video', 13_500, [50, 100_000], '10.000 / ngày', NO_WARRANTY),
      server(3302, 'Like video bảo hành', 21_000, [50, 50_000], '5.000 / ngày', REFILL, { warrantyDays: 30 }),
    ],
  },
  {
    id: 34,
    slug: 'tang-dang-ky-kenh',
    name: 'Tăng Đăng Ký Kênh',
    codePrefix: 'ytsub',
    linkPlaceholder: 'https://www.youtube.com/@tenkenh',
    notes: [{ tone: 'guide', text: 'Để công khai số người đăng ký để hệ thống đếm được số ban đầu.' }],
    servers: [
      server(3401, 'Đăng ký kênh giá rẻ', 68_000, [100, 50_000], '500 / ngày', NO_WARRANTY),
      server(3402, 'Đăng ký kênh bảo hành', 145_000, [100, 20_000], '300 / ngày', REFILL, { warrantyDays: 60, tags: ['Hot'] }),
    ],
  },
  {
    id: 35,
    slug: 'tang-binh-luan',
    name: 'Tăng Bình Luận',
    codePrefix: 'ytcmt',
    formType: 'comment',
    linkPlaceholder: 'https://www.youtube.com/watch?v=...',
    servers: [server(3501, 'Bình luận theo nội dung', 350_000, [5, 500], '200 / ngày', 'Bình luận chạy theo thứ tự các dòng bạn nhập.')],
  },
  {
    id: 36,
    slug: 'tang-mat-live',
    name: 'Tăng Mắt Live',
    codePrefix: 'ytlive',
    formType: 'livestream',
    linkPlaceholder: 'https://www.youtube.com/live/...',
    servers: [server(3601, 'Mắt live YouTube', 1300, [100, 20_000], 'Lên trong 5 phút', 'Dao động khoảng 10% so với số lượng đặt.')],
  },
]

const telegram: CategorySeed[] = [
  {
    id: 41,
    slug: 'tang-thanh-vien',
    name: 'Tăng Thành Viên Kênh, Nhóm',
    codePrefix: 'tgsub',
    linkPlaceholder: 'https://t.me/tenkenh',
    notes: [{ tone: 'guide', text: 'Kênh hoặc nhóm phải công khai. Link mời riêng tư chỉ dùng được với server có ghi chú hỗ trợ.' }],
    servers: [
      server(4101, 'Thành viên giá rẻ', 11_000, [100, 200_000], '50.000 / ngày', NO_WARRANTY),
      server(4102, 'Thành viên bảo hành', 24_000, [100, 100_000], '20.000 / ngày', `Hỗ trợ cả link mời riêng tư.\n${REFILL}`, { warrantyDays: 60, tags: ['Hot'] }),
      server(4103, 'Thành viên Việt', 85_000, [50, 10_000], '1.000 / ngày', `${VIETNAM}\n${REFILL}`, { warrantyDays: 30 }),
    ],
  },
  {
    id: 42,
    slug: 'tang-view-bai-viet',
    name: 'Tăng View Bài Viết',
    codePrefix: 'tgview',
    linkPlaceholder: 'https://t.me/tenkenh/123',
    servers: [
      server(4201, 'View 1 bài viết', 100, [100, 1_000_000], '500.000 / ngày', NO_WARRANTY),
      server(4202, 'View 5 bài mới nhất', 450, [100, 500_000], '200.000 / ngày', 'Nhập link kênh, hệ thống tự chạy cho 5 bài gần nhất.'),
    ],
  },
  {
    id: 43,
    slug: 'tang-cam-xuc',
    name: 'Tăng Cảm Xúc Bài Viết',
    codePrefix: 'tgreact',
    linkPlaceholder: 'https://t.me/tenkenh/123',
    servers: [server(4301, 'Cảm xúc tích cực ngẫu nhiên', 1700, [20, 100_000], '50.000 / ngày', 'Kênh phải bật tính năng cảm xúc.')],
  },
]

const twitter: CategorySeed[] = [
  {
    id: 51,
    slug: 'tang-like',
    name: 'Tăng Lượt Thích',
    codePrefix: 'xlike',
    linkPlaceholder: 'https://x.com/tentaikhoan/status/...',
    servers: [server(5101, 'Like bài đăng', 38_000, [50, 20_000], '2.000 / ngày', NO_WARRANTY)],
  },
  {
    id: 52,
    slug: 'tang-theo-doi',
    name: 'Tăng Theo Dõi',
    codePrefix: 'xsub',
    linkPlaceholder: 'https://x.com/tentaikhoan',
    servers: [
      server(5201, 'Theo dõi giá rẻ', 59_000, [50, 50_000], '1.000 / ngày', NO_WARRANTY),
      server(5202, 'Theo dõi bảo hành', 112_000, [50, 20_000], '500 / ngày', REFILL, { warrantyDays: 30 }),
    ],
  },
  {
    id: 53,
    slug: 'tang-view',
    name: 'Tăng View, Đăng Lại',
    codePrefix: 'xview',
    linkPlaceholder: 'https://x.com/tentaikhoan/status/...',
    servers: [
      server(5301, 'View bài đăng', 160, [1000, 5_000_000], '1.000.000 / ngày', NO_WARRANTY),
      server(5302, 'Đăng lại', 74_000, [20, 10_000], '500 / ngày', NO_WARRANTY),
    ],
  },
]

const shopee: CategorySeed[] = [
  {
    id: 81,
    slug: 'tang-view-video',
    name: 'Tăng View Video',
    codePrefix: 'spview',
    linkPlaceholder: 'https://sv.shopee.vn/share-video/...',
    servers: [server(8101, 'View Shopee Video', 450, [1000, 1_000_000], '100.000 / ngày', NO_WARRANTY)],
  },
  {
    id: 82,
    slug: 'tang-tim-san-pham',
    name: 'Tăng Tim Sản Phẩm',
    codePrefix: 'sptim',
    linkPlaceholder: 'https://shopee.vn/ten-san-pham-i.123.456',
    servers: [server(8201, 'Tim sản phẩm', 19_000, [50, 10_000], '2.000 / ngày', NO_WARRANTY)],
  },
  {
    id: 83,
    slug: 'tang-theo-doi-shop',
    name: 'Tăng Theo Dõi Shop',
    codePrefix: 'spsub',
    linkPlaceholder: 'https://shopee.vn/tenshop',
    servers: [
      server(8301, 'Theo dõi shop giá rẻ', 24_000, [50, 50_000], '3.000 / ngày', NO_WARRANTY),
      server(8302, 'Theo dõi shop tài khoản Việt', 52_000, [50, 20_000], '1.000 / ngày', `${VIETNAM}\n${REFILL}`, { warrantyDays: 30, tags: ['Hot'] }),
    ],
  },
  {
    id: 84,
    slug: 'tang-mat-live',
    name: 'Tăng Mắt Live',
    codePrefix: 'splive',
    formType: 'livestream',
    linkPlaceholder: 'https://live.shopee.vn/share?session=...',
    notes: [{ tone: 'guide', text: 'Đặt đơn khi phiên live đã bắt đầu. Mắt lên sau 1 đến 5 phút.' }],
    servers: [server(8401, 'Mắt live Shopee', 1600, [50, 5000], 'Lên trong 5 phút', 'Dao động khoảng 10% so với số lượng đặt.')],
  },
]

const lazada: CategorySeed[] = [
  {
    id: 91,
    slug: 'tang-theo-doi-shop',
    name: 'Tăng Theo Dõi Shop',
    codePrefix: 'lzsub',
    linkPlaceholder: 'https://www.lazada.vn/shop/tenshop',
    servers: [server(9101, 'Theo dõi shop Lazada', 38_000, [50, 20_000], '1.000 / ngày', REFILL, { warrantyDays: 15 })],
  },
]

const threads: CategorySeed[] = [
  {
    id: 61,
    slug: 'tang-like',
    name: 'Tăng Lượt Thích',
    codePrefix: 'thlike',
    linkPlaceholder: 'https://www.threads.net/@tentaikhoan/post/...',
    servers: [
      server(6101, 'Like Threads', 16_500, [20, 20_000], '5.000 / ngày', NO_WARRANTY),
      server(6102, 'Like Threads tài khoản Việt', 35_000, [20, 5000], '1.000 / ngày', `${VIETNAM}\n${REFILL}`, { warrantyDays: 7 }),
    ],
  },
  {
    id: 62,
    slug: 'tang-theo-doi',
    name: 'Tăng Theo Dõi',
    codePrefix: 'thsub',
    linkPlaceholder: 'https://www.threads.net/@tentaikhoan',
    servers: [server(6201, 'Theo dõi Threads', 42_000, [50, 50_000], '3.000 / ngày', REFILL, { warrantyDays: 30, tags: ['Hot'] })],
  },
  {
    id: 63,
    slug: 'tang-dang-lai',
    name: 'Tăng Đăng Lại',
    codePrefix: 'thshare',
    linkPlaceholder: 'https://www.threads.net/@tentaikhoan/post/...',
    servers: [server(6301, 'Đăng lại Threads', 48_000, [20, 5000], '500 / ngày', NO_WARRANTY)],
  },
]

const trafficWeb: CategorySeed[] = [
  {
    id: 101,
    slug: 'tang-traffic',
    name: 'Tăng Traffic Website',
    codePrefix: 'traffic',
    linkPlaceholder: 'https://tenmiencuaban.vn/',
    notes: [{ tone: 'guide', text: 'Gắn công cụ đo lượt truy cập trước khi đặt đơn để đối chiếu số liệu.' }],
    servers: [
      server(10_101, 'Lượt truy cập trực tiếp', 3500, [500, 1_000_000], '20.000 / ngày', NO_WARRANTY),
      server(10_102, 'Lượt truy cập từ Việt Nam', 12_000, [500, 200_000], '5.000 / ngày', 'Mỗi lượt ở lại trang khoảng 30 giây.', { tags: ['Hot'] }),
    ],
  },
]

const googleMap: CategorySeed[] = [
  {
    id: 121,
    slug: 'tang-luot-xem-anh',
    name: 'Tăng Lượt Xem Ảnh',
    codePrefix: 'gmview',
    linkPlaceholder: 'https://maps.app.goo.gl/...',
    notes: [{ tone: 'guide', text: 'Mở ảnh trong Google Maps, bấm Chia sẻ rồi sao chép link.' }],
    servers: [server(12_101, 'Lượt xem ảnh địa điểm', 5500, [1000, 1_000_000], '50.000 / ngày', NO_WARRANTY)],
  },
  {
    id: 122,
    slug: 'tang-theo-doi',
    name: 'Tăng Theo Dõi Local Guide',
    codePrefix: 'gmsub',
    linkPlaceholder: 'https://www.google.com/maps/contrib/...',
    servers: [server(12_201, 'Theo dõi Local Guide', 52_000, [20, 5000], '300 / ngày', REFILL, { warrantyDays: 30 })],
  },
]

const kwai: CategorySeed[] = [
  {
    id: 111,
    slug: 'tang-tim-video',
    name: 'Tăng Tim Video',
    codePrefix: 'kwtim',
    linkPlaceholder: 'https://www.kwai.com/@tenkenh/video/...',
    servers: [server(11_101, 'Tim video Kwai', 11_000, [50, 50_000], '5.000 / ngày', NO_WARRANTY)],
  },
  {
    id: 112,
    slug: 'tang-theo-doi',
    name: 'Tăng Theo Dõi',
    codePrefix: 'kwsub',
    linkPlaceholder: 'https://www.kwai.com/@tenkenh',
    servers: [server(11_201, 'Theo dõi Kwai', 26_000, [50, 50_000], '3.000 / ngày', REFILL, { warrantyDays: 30 })],
  },
]

const soundcloud: CategorySeed[] = [
  {
    id: 71,
    slug: 'tang-luot-nghe',
    name: 'Tăng Lượt Nghe',
    codePrefix: 'scplay',
    linkPlaceholder: 'https://soundcloud.com/tennghesi/tenbai',
    servers: [server(7101, 'Lượt nghe', 90, [1000, 10_000_000], '500.000 / ngày', NO_WARRANTY)],
  },
  {
    id: 72,
    slug: 'tang-luot-thich',
    name: 'Tăng Lượt Thích',
    codePrefix: 'sclike',
    linkPlaceholder: 'https://soundcloud.com/tennghesi/tenbai',
    servers: [server(7201, 'Like bài hát', 21_000, [20, 20_000], '3.000 / ngày', NO_WARRANTY)],
  },
  {
    id: 73,
    slug: 'tang-theo-doi',
    name: 'Tăng Theo Dõi',
    codePrefix: 'scsub',
    linkPlaceholder: 'https://soundcloud.com/tennghesi',
    servers: [server(7301, 'Theo dõi nghệ sĩ', 29_000, [20, 20_000], '2.000 / ngày', REFILL, { warrantyDays: 30 })],
  },
]

export const platformSeeds: PlatformSeed[] = [
  { id: 1, slug: 'facebook', name: 'Facebook', categories: facebook },
  { id: 2, slug: 'tiktok', name: 'TikTok', categories: tiktok },
  { id: 3, slug: 'instagram', name: 'Instagram', categories: instagram },
  { id: 4, slug: 'youtube', name: 'YouTube', categories: youtube },
  { id: 5, slug: 'telegram', name: 'Telegram', categories: telegram },
  { id: 6, slug: 'twitter', name: 'X - Twitter', categories: twitter },
  { id: 7, slug: 'shopee', name: 'Shopee', categories: shopee },
  { id: 8, slug: 'lazada', name: 'Lazada', categories: lazada },
  { id: 9, slug: 'threads', name: 'Threads', categories: threads },
  { id: 10, slug: 'traffic-web', name: 'Traffic Web', categories: trafficWeb },
  { id: 13, slug: 'google-map', name: 'Google Map', categories: googleMap },
  { id: 11, slug: 'kwai', name: 'Kwai', categories: kwai },
  { id: 12, slug: 'soundcloud', name: 'SoundCloud', categories: soundcloud },
]
