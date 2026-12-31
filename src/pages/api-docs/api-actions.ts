export interface ApiParam {
  name: string
  description: string
  isOptional?: boolean
}

export interface ApiAction {
  title: string
  params: ApiParam[]
  response: unknown
}

const keyParam: ApiParam = { name: 'key', description: 'API key của bạn' }

/** Tài liệu theo chuẩn chung của các SMM panel. Backend giai đoạn 2 cần trả về đúng các mẫu này. */
export const apiActions: ApiAction[] = [
  {
    title: 'Danh sách dịch vụ',
    params: [keyParam, { name: 'action', description: 'services' }],
    response: [
      {
        service: 101,
        name: 'Like bài viết, tốc độ nhanh',
        type: 'Default',
        category: 'Facebook - Like bài viết',
        rate: '1900',
        min: '50',
        max: '100000',
      },
    ],
  },
  {
    title: 'Tạo đơn',
    params: [
      keyParam,
      { name: 'action', description: 'add' },
      { name: 'service', description: 'Mã server, lấy từ danh sách dịch vụ' },
      { name: 'link', description: 'Link hoặc ID cần tăng tương tác' },
      { name: 'quantity', description: 'Số lượng, bỏ qua khi có comments' },
      { name: 'comments', description: 'Nội dung bình luận, mỗi dòng một bình luận', isOptional: true },
      { name: 'reaction', description: 'Cảm xúc: like, love, care, haha, wow, sad, angry', isOptional: true },
      { name: 'minutes', description: 'Số phút xem livestream', isOptional: true },
    ],
    response: { order: 100042 },
  },
  {
    title: 'Trạng thái đơn',
    params: [
      keyParam,
      { name: 'action', description: 'status' },
      { name: 'order', description: 'Mã đơn nhận được khi tạo đơn' },
    ],
    response: { charge: '1900', start_count: '120', status: 'In progress', remains: '400', currency: 'VND' },
  },
  {
    title: 'Số dư',
    params: [keyParam, { name: 'action', description: 'balance' }],
    response: { balance: '1250000', currency: 'VND' },
  },
]
