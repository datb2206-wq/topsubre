import type { Announcement, Banner, ContentSection, Faq, Post } from '@/types'
import bannerDepositMobile from '../assets/banner-deposit-mobile.webp'
import bannerDeposit from '../assets/banner-deposit.webp'
import bannerServicesMobile from '../assets/banner-services-mobile.webp'
import bannerServices from '../assets/banner-services.webp'
import postLink from '../assets/post-link.webp'
import postServer from '../assets/post-server.webp'
import postStatus from '../assets/post-status.webp'

export type AnnouncementSeed = Omit<Announcement, 'createdAt'> & { hoursAgo: number }
export type PostSeed = Omit<Post, 'createdAt'> & { hoursAgo: number }

export const announcementSeeds: AnnouncementSeed[] = [
  {
    id: 4,
    title: 'Chào mừng bạn đến với hệ thống',
    content:
      '▶ Giá và trạng thái dịch vụ được cập nhật mỗi ngày trong mục Danh sách dịch vụ.\n\n💎 Hãy đọc kỹ lưu ý của từng server, và đặt thử số lượng nhỏ với server bạn chưa dùng.\n\n➤ Cần hỗ trợ, vui lòng nhắn kèm mã đơn để được xử lý nhanh hơn.',
    author: 'Quản trị viên',
    isPopup: true,
    hoursAgo: 3,
  },
  {
    id: 3,
    title: 'Giảm giá nhóm Like bài viết Facebook',
    content: 'Server 101 còn 1,9 VNĐ/1 và server 103 còn 2,2 VNĐ/1. Giá mới áp dụng cho các đơn đặt từ hôm nay.',
    author: 'Quản trị viên',
    isPopup: false,
    hoursAgo: 27,
  },
  {
    id: 2,
    title: 'Bảo trì server 108 và 1602',
    content:
      'Hai server đang được nâng cấp nguồn nên tạm ngừng nhận đơn mới. Các đơn đang chạy vẫn tiếp tục bình thường. Trong thời gian này bạn có thể dùng server 104 và 1601 để thay thế.',
    author: 'Hỗ trợ kỹ thuật',
    isPopup: false,
    hoursAgo: 76,
  },
  {
    id: 1,
    title: 'Mở thêm nhóm dịch vụ Telegram',
    content: 'Đã có tăng thành viên kênh, view bài viết và cảm xúc cho Telegram. Server 4102 hỗ trợ cả link mời riêng tư.',
    author: 'Quản trị viên',
    isPopup: false,
    hoursAgo: 190,
  },
]

export const banners: Banner[] = [
  {
    id: 1,
    title: 'Tăng tương tác đa nền tảng, xem bảng giá',
    imageUrl: bannerServices,
    mobileImageUrl: bannerServicesMobile,
    linkUrl: '/dich-vu',
  },
  {
    id: 2,
    title: 'Nạp tiền bằng cách quét mã QR',
    imageUrl: bannerDeposit,
    mobileImageUrl: bannerDepositMobile,
    linkUrl: '/nap-tien',
  },
]

export const faqs: Faq[] = [
  {
    id: 1,
    question: 'Tiền nạp vào hệ thống có rút lại được không?',
    answer: 'Không. Số dư chỉ dùng để mua dịch vụ trên hệ thống, vì vậy bạn nên nạp vừa đủ nhu cầu.',
  },
  {
    id: 2,
    question: 'Tại sao đơn hàng của tôi chưa chạy?',
    answer:
      'Đa số đơn bắt đầu chạy sau vài phút, giờ cao điểm có thể lâu hơn. Hãy kiểm tra link có đang công khai không. Nếu quá thời gian ghi trong mô tả server, hãy gửi mã đơn cho hỗ trợ.',
  },
  {
    id: 3,
    question: 'Đơn bị lỗi hoặc bị hủy thì có được hoàn tiền không?',
    answer: 'Phần chưa chạy được hoàn vào số dư. Bạn xem khoản hoàn trong mục Lịch sử tài khoản.',
  },
  {
    id: 4,
    question: 'Tôi có cần cung cấp mật khẩu mạng xã hội không?',
    answer: 'Không. Hệ thống chỉ cần link công khai. Không đưa mật khẩu mạng xã hội cho bất kỳ ai, kể cả người tự nhận là hỗ trợ viên.',
  },
]

/** Sắp xếp từ mới đến cũ. */
export const postSeeds: PostSeed[] = [
  {
    id: 3,
    slug: 'cach-lay-link-dat-don',
    title: 'Cách lấy đúng link để đặt đơn',
    excerpt: 'Phần lớn đơn lỗi là do sai link. Bài này chỉ cách lấy link bài viết, video và trang cá nhân.',
    imageUrl: postLink,
    hoursAgo: 40,
    sections: [
      {
        title: 'Facebook',
        paragraphs: [
          'Bài viết: bấm vào thời gian đăng ở dưới tên trang, rồi sao chép địa chỉ trên trình duyệt.',
          'Bình luận: bấm vào thời gian của bình luận. Link đúng có chữ comment_id ở cuối.',
          'Trang cá nhân hoặc fanpage: mở trang rồi sao chép địa chỉ, không dùng link rút gọn.',
        ],
      },
      {
        title: 'TikTok',
        paragraphs: [
          'Video: bấm Chia sẻ, chọn Sao chép liên kết.',
          'Theo dõi: dùng link kênh có dạng tiktok.com/@tenkenh, không dùng link video.',
        ],
      },
      {
        title: 'Trước khi đặt',
        paragraphs: ['Mở thử link trong cửa sổ ẩn danh. Nếu bạn không xem được khi chưa đăng nhập thì hệ thống cũng không chạy được.'],
      },
    ],
  },
  {
    id: 2,
    slug: 'y-nghia-trang-thai-don-hang',
    title: 'Ý nghĩa các trạng thái đơn hàng',
    excerpt: 'Đang chạy, Hoàn thành, Đã hủy và Lỗi khác nhau thế nào, và khi nào bạn được hoàn tiền.',
    imageUrl: postStatus,
    hoursAgo: 130,
    sections: [
      {
        title: 'Bốn trạng thái',
        paragraphs: [
          'Đang chạy: đơn đã nhận và đang tăng số lượng. Cột Tiến độ cho biết đã chạy được bao nhiêu.',
          'Hoàn thành: đã chạy đủ số lượng đặt.',
          'Đã hủy: đơn dừng giữa chừng theo yêu cầu. Phần chưa chạy được hoàn vào số dư.',
          'Lỗi: hệ thống không chạy được, thường do link sai hoặc nội dung bị ẩn. Lý do nằm trong phần chi tiết đơn.',
        ],
      },
      {
        title: 'Xem tiền hoàn ở đâu',
        paragraphs: ['Vào Lịch sử, chọn Lịch sử tài khoản. Khoản hoàn có ghi mã đơn đi kèm.'],
      },
    ],
  },
  {
    id: 1,
    slug: 'chon-server-phu-hop',
    title: 'Chọn server nào cho phù hợp',
    excerpt: 'Giá rẻ, ổn định hay tài khoản Việt: mỗi loại hợp với một nhu cầu khác nhau.',
    imageUrl: postServer,
    hoursAgo: 260,
    sections: [
      {
        title: 'Giá rẻ',
        paragraphs: ['Lên nhanh và tiết kiệm, nhưng không bảo hành nên số lượng có thể tụt dần. Hợp với bài cần số nhanh trong thời gian ngắn.'],
      },
      {
        title: 'Ổn định, có bảo hành',
        paragraphs: ['Nếu tụt trong thời gian bảo hành thì hệ thống bù lại. Hợp với trang bán hàng và kênh làm lâu dài.'],
      },
      {
        title: 'Tài khoản Việt',
        paragraphs: ['Giá cao hơn và lên chậm hơn, tài khoản có tên và ảnh đại diện. Nên đặt thử số lượng nhỏ trước.'],
      },
    ],
  },
]

export const terms: ContentSection[] = [
  {
    title: 'Số dư và nạp tiền',
    paragraphs: [
      'Số dư trong tài khoản chỉ dùng để thanh toán dịch vụ trên hệ thống, không quy đổi ngược lại thành tiền mặt.',
      'Khi chuyển khoản, bạn cần ghi đúng nội dung được cung cấp để hệ thống tự cộng tiền.',
    ],
  },
  {
    title: 'Sử dụng dịch vụ',
    paragraphs: [
      'Mỗi server có giá, giới hạn số lượng và lưu ý riêng. Bạn cần đọc phần mô tả trước khi đặt đơn.',
      'Giá và trạng thái dịch vụ có thể thay đổi. Đơn đã đặt được giữ nguyên giá tại lúc đặt.',
    ],
  },
  {
    title: 'Trách nhiệm của người dùng',
    paragraphs: [
      'Không đặt đơn cho nội dung vi phạm pháp luật, lừa đảo, đồi trụy hoặc xâm phạm quyền của người khác.',
      'Bạn chịu trách nhiệm về link, nội dung bình luận và mục đích sử dụng do mình cung cấp.',
      'Bạn tự bảo quản mật khẩu và API key. Mọi đơn đặt từ tài khoản của bạn được tính là do bạn thực hiện.',
    ],
  },
  {
    title: 'Hủy đơn và hoàn tiền',
    paragraphs: [
      'Đơn bị lỗi hoặc bị hủy được hoàn phần chưa chạy vào số dư.',
      'Đơn đã hoàn thành, hoặc đơn sai link do nhập nhầm, không được hoàn tiền.',
    ],
  },
  {
    title: 'Xử lý vi phạm',
    paragraphs: ['Hệ thống có quyền từ chối đơn hàng hoặc khóa tài khoản khi phát hiện vi phạm các điều khoản trên.'],
  },
  {
    title: 'Bảo mật thông tin',
    paragraphs: ['Email, số điện thoại và lịch sử giao dịch chỉ dùng để vận hành dịch vụ và hỗ trợ khách hàng.'],
  },
]
