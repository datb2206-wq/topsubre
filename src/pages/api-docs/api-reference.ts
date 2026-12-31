import { type Icon, LightningIcon, RocketIcon } from '@phosphor-icons/react'
import { site } from '@/config/site'

/** Địa chỉ gốc mà khách ghép với đường dẫn của từng endpoint. */
export const apiBaseUrl = site.apiUrl || window.location.origin

export interface ApiParam {
  name: string
  description: string
  /** Giá trị trong lệnh mẫu. Tham số không bắt buộc thì bỏ trống và không nằm trong lệnh mẫu. */
  example?: string
}

export interface ApiEndpoint {
  /** Neo trên trang tài liệu đầy đủ. */
  id: string
  title: string
  path: string
  /** Phần khác nhau giữa các endpoint chung một địa chỉ, ví dụ action=add. */
  action?: string
  /** Gửi JSON thay cho form data. */
  isJson?: boolean
  params: ApiParam[]
  response: unknown
  /** Giải thích thêm về kết quả. */
  note?: string
}

export interface ApiVersion {
  /** Giá trị trên URL (?tab=...), rỗng là mục mặc định. */
  slug: string
  name: string
  label: string
  icon: Icon
  intro: string
  endpoints: ApiEndpoint[]
}

const EXAMPLE_KEY = 'API_KEY_CUA_BAN'
const EXAMPLE_LINK = 'https://www.facebook.com/tentrang/posts/123456789'

const keyV1: ApiParam = { name: 'apikey', example: EXAMPLE_KEY, description: 'API key của bạn.' }

/** Các tham số chỉ cần cho một số loại dịch vụ, giống nhau ở cả hai bản. */
const extraOrderParams: ApiParam[] = [
  {
    name: 'comments',
    description: 'Dành cho dịch vụ bình luận, mỗi dòng một bình luận. Số lượng được tính theo số dòng nên không cần `quantity`.',
  },
  { name: 'reaction', description: 'Dành cho dịch vụ like bài viết: `like`, `love`, `care`, `haha`, `wow`, `sad`, `angry`.' },
  { name: 'minutes', description: 'Dành cho dịch vụ mắt livestream, là số phút xem.' },
]

const version1: ApiVersion = {
  slug: '',
  name: 'API V1',
  label: 'Form data',
  icon: RocketIcon,
  intro:
    'Sử dụng `POST form-data` cho mỗi endpoint. Tham số `apikey` bắt buộc. Khi có lỗi, kết quả là `{ "success": false, "message": "nội dung lỗi" }`.',
  endpoints: [
    {
      id: 'v1-dich-vu',
      title: 'Danh sách dịch vụ',
      path: '/api/service/list',
      params: [keyV1],
      response: {
        success: true,
        data: [
          {
            server_id: 101,
            name: 'Like bài viết tốc độ nhanh',
            platform: 'Facebook',
            category: 'Tăng Like Bài Viết',
            rate: 1900,
            min: 50,
            max: 10000,
            status: 'active',
          },
        ],
      },
      note: '`rate` là giá VNĐ cho 1.000 lượt. `status` gồm `active` đang nhận đơn, `maintenance` bảo trì, `disabled` ngừng nhận đơn.',
    },
    {
      id: 'v1-tao-don',
      title: 'Tạo đơn hàng',
      path: '/api/create/service',
      params: [
        keyV1,
        { name: 'server_id', example: '101', description: 'ID server, lấy từ danh sách dịch vụ.' },
        { name: 'link', example: EXAMPLE_LINK, description: 'Link hoặc ID cần tăng tương tác.' },
        { name: 'quantity', example: '1000', description: 'Số lượng, nằm trong khoảng `min` đến `max` của server.' },
        ...extraOrderParams,
      ],
      response: { success: true, data: { order_id: 100042, total: 1900, balance: 1248100 } },
      note: '`total` là số tiền đã trừ, `balance` là số dư còn lại, tính bằng VNĐ.',
    },
    {
      id: 'v1-trang-thai',
      title: 'Trạng thái đơn hàng',
      path: '/api/service/view_order',
      params: [
        keyV1,
        { name: 'order_id', example: '100042', description: 'ID đơn hàng. Xem nhiều đơn một lần thì cách nhau bằng dấu phẩy, tối đa 100 đơn.' },
      ],
      response: {
        success: true,
        data: [
          { order_id: 100042, status: 'running', quantity: 1000, start_count: 120, delivered: 600, total: 1900, refunded: 0 },
        ],
      },
      note: '`status` gồm `running` đang chạy, `completed` hoàn thành, `cancelled` đã hủy, `error` lỗi.',
    },
    {
      id: 'v1-huy-don',
      title: 'Hủy/hoàn đơn hàng',
      path: '/api/update/service',
      params: [keyV1, { name: 'order_id', example: '100042', description: 'ID đơn hàng đang chạy cần hủy.' }],
      response: { success: true, data: { order_id: 100042, status: 'cancelled', refunded: 760 } },
      note: 'Phần chưa chạy được hoàn vào số dư, `refunded` là số tiền hoàn. Chỉ hủy được đơn của server có ghi Hoàn tiền.',
    },
    {
      id: 'v1-tai-khoan',
      title: 'Thông tin tài khoản',
      path: '/api/profile',
      params: [keyV1],
      response: { success: true, data: { username: 'demo', balance: 1250000, total_deposit: 5000000, total_spent: 3750000 } },
    },
    {
      id: 'v1-uid',
      title: 'Lấy UID Facebook',
      path: '/api/get_uid',
      isJson: true,
      params: [
        keyV1,
        { name: 'link', example: 'https://www.facebook.com/tentrang', description: 'Link trang cá nhân, fanpage, nhóm hoặc bài viết.' },
      ],
      response: { success: true, data: { uid: '100012345678901' } },
    },
  ],
}

const v2Params = (action: string): ApiParam[] => [
  { name: 'key', example: EXAMPLE_KEY, description: 'API key của bạn.' },
  { name: 'action', example: action, description: `Luôn là \`${action}\`.` },
]

/** Chuẩn chung của các SMM panel, nên khách dùng lại được thư viện và phần mềm có sẵn. */
const version2: ApiVersion = {
  slug: 'v2',
  name: 'API V2',
  label: 'Chuẩn SMM',
  icon: LightningIcon,
  intro:
    'Theo chuẩn chung của các SMM panel: mọi yêu cầu gửi `POST` tới cùng một địa chỉ, tham số `key` và `action` bắt buộc. Khi có lỗi, kết quả là `{ "error": "nội dung lỗi" }`.',
  endpoints: [
    {
      id: 'v2-dich-vu',
      title: 'Danh sách dịch vụ',
      path: '/api/v2',
      action: 'action=services',
      params: v2Params('services'),
      response: [
        {
          service: 101,
          name: 'Like bài viết tốc độ nhanh',
          type: 'Default',
          category: 'Facebook - Tăng Like Bài Viết',
          rate: '0.0731',
          min: '50',
          max: '10000',
          refill: false,
          cancel: true,
        },
      ],
      note: '`rate` là giá USD cho 1.000 lượt.',
    },
    {
      id: 'v2-tao-don',
      title: 'Tạo đơn hàng',
      path: '/api/v2',
      action: 'action=add',
      params: [
        ...v2Params('add'),
        { name: 'service', example: '101', description: 'ID server, lấy từ danh sách dịch vụ.' },
        { name: 'link', example: EXAMPLE_LINK, description: 'Link hoặc ID cần tăng tương tác.' },
        { name: 'quantity', example: '1000', description: 'Số lượng, nằm trong khoảng `min` đến `max` của server.' },
        ...extraOrderParams,
      ],
      response: { order: 100042 },
    },
    {
      id: 'v2-trang-thai',
      title: 'Trạng thái đơn hàng',
      path: '/api/v2',
      action: 'action=status',
      params: [
        ...v2Params('status'),
        { name: 'order', example: '100042', description: 'ID đơn hàng.' },
        { name: 'orders', description: 'Xem nhiều đơn một lần thì dùng thay cho `order`, các ID cách nhau bằng dấu phẩy, tối đa 100 đơn.' },
      ],
      response: { charge: '0.0731', start_count: '120', status: 'In progress', remains: '400', currency: 'USD' },
      note: '`status` gồm `In progress`, `Completed`, `Partial` hủy khi đã chạy một phần, `Canceled`. `remains` là số lượng chưa chạy.',
    },
    {
      id: 'v2-huy-don',
      title: 'Hủy/hoàn đơn hàng',
      path: '/api/v2',
      action: 'action=cancel',
      params: [
        ...v2Params('cancel'),
        { name: 'orders', example: '100042', description: 'ID các đơn cần hủy, cách nhau bằng dấu phẩy, tối đa 100 đơn.' },
      ],
      response: [{ order: 100042, cancel: 1 }],
      note: 'Phần chưa chạy được hoàn vào số dư. Chỉ hủy được đơn của dịch vụ có `cancel` là `true`.',
    },
    {
      id: 'v2-so-du',
      title: 'Số dư',
      path: '/api/v2',
      action: 'action=balance',
      params: v2Params('balance'),
      response: { balance: '48.0769', currency: 'USD' },
    },
  ],
}

export const apiVersions = [version1, version2]

/** Lệnh mẫu để dán vào terminal, chỉ gồm các tham số bắt buộc. */
export function buildCurl({ path, params, isJson }: ApiEndpoint): string {
  const sent = params.filter((param) => param.example !== undefined)
  const body = isJson
    ? [
        "-H 'Content-Type: application/json'",
        `-d '${JSON.stringify(Object.fromEntries(sent.map(({ name, example }) => [name, example])))}'`,
      ]
    : sent.map(({ name, example }) => `-F '${name}=${example}'`)
  return [`curl -X POST '${apiBaseUrl}${path}'`, ...body].join(' \\\n  ')
}
