import type { Announcement, Banner, Faq, Post, Terms } from '@/types'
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

export const terms: Terms = {
  sections: [
    {
      title: 'Quy định về VNĐ và USD',
      paragraphs: [
        'Số dư trong tài khoản là đơn vị quy ước của hệ thống, chỉ dùng để thanh toán các dịch vụ trên web này.',
        'Số dư được tính và trừ bằng VNĐ. USD chỉ là số quy đổi để tiện theo dõi, theo tỉ giá hiện trên web.',
        'Bạn nạp tiền qua những cách có trong trang Nạp tiền. Tiền đã nạp không rút lại hay đổi ngược thành tiền mặt được.',
      ],
    },
    {
      title: 'Quy định sử dụng dịch vụ',
      paragraphs: [
        'Số dư dùng được cho mọi dịch vụ đang mở trên hệ thống.',
        'Mỗi server có giá, giới hạn số lượng và lưu ý riêng. Bạn cần đọc phần mô tả trước khi đặt đơn.',
        'Giá, trạng thái dịch vụ và các quy định có thể thay đổi. Thay đổi quan trọng được đăng ở mục thông báo, đơn đã đặt giữ nguyên giá lúc đặt.',
      ],
    },
    {
      title: 'Trách nhiệm của người dùng',
      paragraphs: [
        '**Nghiêm cấm** đặt đơn cho nội dung vi phạm pháp luật, chính trị, đồi trụy, lừa đảo hoặc spam. Người cố tình vi phạm tự chịu trách nhiệm trước pháp luật và bị xử lý theo mục Xử lý vi phạm bên dưới.',
        'Bạn nhập link, ID và số lượng chính xác trước khi đặt. Hệ thống không chịu trách nhiệm với đơn lỗi do thông tin sai.',
        'Bạn tự bảo quản mật khẩu và API key. Mọi đơn đặt từ tài khoản của bạn được tính là do bạn thực hiện.',
        'Gặp vấn đề với đơn hàng, hãy nhắn bộ phận hỗ trợ kèm ID đơn để được xử lý sớm.',
      ],
    },
    {
      title: 'Bản chất pháp lý của dịch vụ',
      paragraphs: [
        'Hệ thống chỉ cung cấp công cụ xử lý tự động. Link, ID, nội dung bình luận và mục đích sử dụng do bạn tự nhập và tự quyết định.',
        'Chúng tôi không tạo, không sửa và không kiểm duyệt nội dung trên trang hoặc bài viết mà bạn đặt đơn, cũng không xác minh bạn có phải chủ của trang đó hay không.',
        'Người đăng nội dung lên mạng xã hội là bạn hoặc bên thứ ba do bạn chọn, và người đó chịu trách nhiệm về nội dung.',
        'Việc nhận và chạy một đơn hàng không có nghĩa là chúng tôi xác nhận hay đồng tình với nội dung được đặt.',
      ],
    },
    {
      title: 'Xử lý vi phạm',
      paragraphs: [
        'Khi phát hiện hoặc có lý do hợp lý để nghi ngờ vi phạm, chúng tôi có thể áp dụng ngay một hoặc nhiều biện pháp dưới đây mà không cần báo trước.',
        'Từ chối, tạm dừng hoặc hủy đơn đang chạy.',
        'Khóa tài khoản tạm thời hoặc vĩnh viễn, tạm giữ số dư.',
        'Lưu nhật ký đơn hàng, địa chỉ IP và lịch sử giao dịch để làm việc với cơ quan chức năng.',
        'Cung cấp thông tin cho cơ quan có thẩm quyền khi được yêu cầu.',
        'Ngừng phục vụ vĩnh viễn.',
      ],
    },
    {
      title: 'Trách nhiệm của hệ thống',
      paragraphs: [
        'Cung cấp dịch vụ đúng với mô tả, tốc độ và bảo hành ghi ở từng server.',
        'Tiếp nhận khiếu nại, báo lỗi và trả lời công bằng, rõ ràng.',
        'Có quyền từ chối đơn vi phạm điều khoản hoặc không làm theo hướng dẫn.',
      ],
    },
    {
      title: 'Chính sách hoàn tiền',
      paragraphs: [
        'Tiền đã nạp vào tài khoản không được hoàn lại dưới mọi hình thức.',
        'Đơn đã hoàn thành, hoặc đơn sai link do nhập nhầm, không được hoàn tiền.',
        'Đơn bị lỗi hoặc bị hủy được hoàn phần chưa chạy vào số dư. Lỗi kỹ thuật từ phía hệ thống được xem xét bù thêm hoặc hoàn tiền tương ứng.',
      ],
    },
    {
      title: 'Chính sách bảo mật thông tin',
      paragraphs: [
        'Hệ thống lưu những thông tin cần cho việc phục vụ: email, số điện thoại, thông tin thanh toán, địa chỉ IP và lịch sử đơn hàng.',
        'Thông tin của bạn được giữ kín và không chia sẻ cho bên thứ ba, trừ khi cơ quan pháp luật có thẩm quyền yêu cầu.',
      ],
    },
  ],
  note: 'Khi sử dụng dịch vụ, bạn xác nhận đã đọc, hiểu và đồng ý với toàn bộ điều khoản trên. Nếu không đồng ý, vui lòng ngừng sử dụng.',
}
