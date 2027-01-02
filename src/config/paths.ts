/** Mọi đường dẫn của web. Chỉ sửa ở đây, không viết thẳng đường dẫn trong component. */
export const paths = {
  home: '/',
  services: '/dich-vu',
  order: (platform: string, category: string) => `/dich-vu/${platform}/${category}`,
  deposit: '/nap-tien',
  invoice: (code: string) => `/nap-tien/${code}`,
  orderHistory: '/lich-su/don-hang',
  accountHistory: '/lich-su/tai-khoan',
  account: '/tai-khoan',
  posts: '/bai-viet',
  post: (slug: string) => `/bai-viet/${slug}`,
  terms: '/dieu-khoan',
  apiDocs: '/ket-noi-api',
  apiReference: '/ket-noi-api/tai-lieu',
  login: '/dang-nhap',
  register: '/dang-ky',
  forgotPassword: '/quen-mat-khau',
}

/** Khu quản trị. */
export const adminPaths = {
  overview: '/admin',
  orders: '/admin/don-hang',
  users: '/admin/thanh-vien',
  user: (id: number | string) => `/admin/thanh-vien/${id}`,
  deposits: '/admin/nap-tien',
  transactions: '/admin/bien-dong',
  services: '/admin/dich-vu',
  categories: '/admin/danh-muc',
  suppliers: '/admin/nguon-api',
  payment: '/admin/cach-nap',
  content: '/admin/noi-dung',
  security: '/admin/bao-mat',
  logs: '/admin/nhat-ky',
  settings: '/admin/cai-dat',
}
