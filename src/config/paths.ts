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
