# SubPanel

Giao diện người dùng cho web bán dịch vụ tăng tương tác mạng xã hội (SMM panel).

Đây là giai đoạn 1: chỉ có frontend, chạy bằng dữ liệu mẫu. Backend và trang quản trị thuộc giai đoạn 2.

## Chạy thử

Cần Node.js 22.22 trở lên. Chép file `.env.example` thành `.env`, rồi chạy:

```bash
npm install
npm run dev
```

Mở http://localhost:5173. Web đã đăng nhập sẵn bằng tài khoản mẫu `demo` / `demo1234`. Dữ liệu mẫu nằm trong bộ nhớ, tải lại trang là về ban đầu.

| Lệnh | Việc |
|---|---|
| `npm run build` | Kiểm tra kiểu dữ liệu rồi tạo bản phát hành trong `dist/` |
| `npm run preview` | Mở thử bản trong `dist/` |
| `npm test` | Kiểm thử công thức giá, kiểm tra đầu vào và mã VietQR |
| `npm run lint` | Soát lỗi code |

## Cấu trúc

```
src/
  config/       Tên web, đường dẫn, menu, nhãn trạng thái, icon nền tảng
  types/        Kiểu dữ liệu, dùng làm khung khi thiết kế database
  routes/       Khai báo route, chặn trang theo đăng nhập và theo quyền
  pages/        Mỗi trang một thư mục
  components/   ui (nút, ô nhập, hộp thoại), shared (bảng, icon), layout (khung trang)
  hooks/        Lấy và gửi dữ liệu bằng TanStack Query
  services/     Mỗi nhóm API một file
  lib/          Gọi HTTP, công thức giá, định dạng, VietQR, quy tắc kiểm tra đầu vào
  mocks/        API giả lập và dữ liệu mẫu
  styles/       Bảng màu và hiệu ứng
```

Dữ liệu đi theo một đường: trang → `hooks` → `services` → `lib/http.ts` → API giả lập hoặc API thật. Đổi sang API thật không phải sửa trang nào.

## Nối API thật

1. Viết các endpoint trong bảng bên dưới. `src/mocks/server.ts` là bản mẫu chạy được của từng endpoint.
2. Trong `.env`, đặt `VITE_USE_MOCK=false` và cho `VITE_API_URL` trỏ tới API.
3. Chạy lại `npm run dev` hoặc `npm run build`. Bản build lúc này không chứa dữ liệu mẫu.

| Endpoint | Gửi lên | Trả về |
|---|---|---|
| `GET /auth/me` | | `User`, hoặc 401 nếu chưa đăng nhập |
| `POST /auth/login` | `LoginInput` | `User` |
| `POST /auth/register` | `RegisterInput` | `User` |
| `POST /auth/logout` | | `null` |
| `POST /auth/forgot-password` | `ForgotPasswordInput` | `null`, kể cả khi email không tồn tại |
| `POST /account/profile` | `UpdateProfileInput` | `User` |
| `POST /account/password` | `ChangePasswordInput` | `null` |
| `GET /account/api-key` | | `ApiKey` |
| `POST /account/api-key` | | `ApiKey` mới, khóa cũ hết hiệu lực |
| `GET /dashboard` | | `DashboardSummary` |
| `GET /announcements` | | `Announcement[]`, mới nhất trước |
| `GET /banners` | | `Banner[]`, ảnh 1200 x 160 và 800 x 300 |
| `GET /faqs` | | `Faq[]` |
| `GET /posts` | | `PostSummary[]`, mới nhất trước |
| `GET /posts/:slug` | | `Post`, hoặc 404 |
| `GET /terms` | | `ContentSection[]` |
| `GET /catalog` | | `CatalogPlatform[]`, dùng cho menu |
| `GET /services` | | `PriceListGroup[]`, bảng giá đầy đủ |
| `GET /services/:platform/:category` | | `CategoryDetail`, hoặc 404 |
| `GET /orders` | `OrderQuery` trên URL | `OrderList` |
| `POST /orders` | `CreateOrderInput` | `Order` |
| `GET /deposits` | `PageQuery` trên URL | `Paginated<Deposit>` |
| `GET /deposits/info` | | `DepositInfo` |
| `GET /transactions` | `PageQuery` trên URL | `Paginated<Transaction>` |

Mọi phản hồi, kể cả lỗi, là JSON theo một trong hai dạng:

```json
{ "success": true, "data": {} }
{ "success": false, "message": "Số dư không đủ", "fieldErrors": { "quantity": "Tối thiểu 50" } }
```

- `message` hiện thẳng cho khách. `fieldErrors` không bắt buộc.
- HTTP 401 chỉ dành cho chưa đăng nhập hoặc hết phiên, vì giao diện sẽ chuyển sang trạng thái khách. Nhập sai mật khẩu thì trả 422.
- Phiên đăng nhập đang dùng cookie httpOnly. Nếu backend dùng Bearer token, thêm header trong hàm `sendRequest` của `src/lib/http.ts`.
- API khác tên miền với web thì backend phải bật CORS kèm credentials.
- Biến `VITE_*` nằm trong file JS gửi cho khách, không đặt khóa bí mật ở đó.
- Mọi số tiền là số nguyên VNĐ. Nút đổi sang USD chỉ quy đổi khi hiển thị, theo `usdRate` trong `src/config/site.ts`.
- Mọi thời gian là chuỗi ISO 8601.

Hai phần giao diện đã có nhưng còn chờ backend:

- **Quên mật khẩu:** backend gửi email và làm trang đặt mật khẩu mới.
- **API cho khách kết nối:** backend làm địa chỉ `/api/v2` theo đúng tài liệu trên trang Kết nối API. Nội dung tài liệu nằm ở `src/pages/api-docs/api-actions.ts`.

Những việc backend phải tự làm, không tin dữ liệu từ trình duyệt:

- Tính lại tổng tiền: `rate × số lượng × số phút / 1000`, làm tròn lên. `rate` là giá cho 1.000 đơn vị, số phút chỉ dùng cho mắt livestream. Công thức mẫu ở `src/lib/pricing.ts`.
- Kiểm tra lại link, min, max, trạng thái server và số dư.
- Trừ tiền và tạo đơn trong cùng một transaction, có khóa dòng số dư, để hai yêu cầu gửi cùng lúc không trừ sai tiền.

## Giai đoạn 2: trang quản trị

- Panel viết bằng React: chép vào `src/pages/admin`, rồi thêm nhánh `/admin` trong `src/routes/index.tsx` với `<RequireAuth roles={['admin']} />`. Vị trí thêm đã có ghi chú trong file.
- Panel viết bằng công nghệ khác, ví dụ PHP: để chạy riêng và dùng chung database với API.

| Phần quản lý | Kiểu dữ liệu |
|---|---|
| Người dùng, phân quyền, khóa tài khoản | `User` (`role`, `status`) |
| Số dư, nạp tiền | `Deposit`, `Transaction`, `BankAccount` |
| Đơn hàng | `Order` |
| Dịch vụ, server, giá | `Platform`, `ServiceCategory`, `ServiceServer` |
| Thông báo, câu hỏi thường gặp | `Announcement`, `Faq` |
| Banner, bài viết, điều khoản | `Banner`, `Post`, `ContentSection` |
| Cấu hình chung | Hiện nằm trong `src/config/site.ts`, cần chuyển thành API |

Nền tảng mới thêm từ admin sẽ hiện icon mặc định, cho tới khi khai báo icon riêng trong `src/config/platforms.ts`.

## Đổi thương hiệu

| Cần đổi | Ở đâu |
|---|---|
| Tên web, link nhóm, link hỗ trợ, tỉ giá USD | `src/config/site.ts` |
| Tiêu đề và mô tả hiện trên Google | `index.html` |
| Logo | `public/favicon.svg` |
| Màu | Phần đầu `src/styles/index.css` |
| Hình ở khung chào trên trang chủ | `src/assets/hero.webp` |
| Nền trang đăng nhập | `src/assets/auth-background.webp` |
| Dịch vụ, ngân hàng, thông báo, bài viết mẫu | `src/mocks/data/` |
| Ảnh banner mẫu | `src/mocks/assets/` |

Hình ở khung chào và banner mẫu ghép từ bộ icon Fluent Emoji của Microsoft (giấy phép MIT, dùng thương mại được, cần giữ file `public/licenses.txt`). Nền trang đăng nhập vẽ lại từ ảnh CC0 của Poly Haven, dùng tự do.

## Đưa lên hosting

Đặt `VITE_USE_MOCK=false`, chạy `npm run build`, rồi tải nội dung thư mục `dist/` lên. Bản build với `VITE_USE_MOCK=true` chỉ để xem thử.

Hosting phải trả về `index.html` cho mọi đường dẫn không phải là file. Thiếu bước này, khách tải lại ở trang con sẽ gặp lỗi 404.

Nginx:

```nginx
location / {
  try_files $uri /index.html;
}
```

Apache hoặc LiteSpeed, đặt trong file `.htaccess` cạnh `index.html`:

```apache
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^(?!api/) /index.html [L]
```
