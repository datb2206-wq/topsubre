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
| `npm test` | Kiểm thử công thức giá, kiểm tra đầu vào, lọc theo ngày, file Excel và mã VietQR |
| `npm run lint` | Soát lỗi code |

## Cấu trúc

```
src/
  config/       Tên web, đường dẫn, menu, nhãn trạng thái
  types/        Kiểu dữ liệu, dùng làm khung khi thiết kế database
  routes/       Khai báo route, chặn trang theo đăng nhập và theo quyền
  pages/        Mỗi trang một thư mục
  components/   ui (nút, ô nhập, hộp thoại), list (bộ lọc, dòng, bảng), shared (tiền, icon nền tảng, API key), layout (khung trang)
  hooks/        Lấy và gửi dữ liệu bằng TanStack Query
  services/     Mỗi nhóm API một file
  lib/          Gọi HTTP, công thức giá, định dạng, VietQR, xuất Excel, quy tắc kiểm tra đầu vào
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
| `POST /auth/login` | `LoginInput` | `User`. Thiếu hoặc sai mã 2 lớp thì trả 422 kèm `fieldErrors.code` |
| `POST /auth/register` | `RegisterInput` | `User` |
| `POST /auth/logout` | | `null` |
| `POST /auth/forgot-password` | `ForgotPasswordInput` | `null`, kể cả khi email không tồn tại |
| `POST /account/profile` | `UpdateProfileInput` | `User` |
| `POST /account/password` | `ChangePasswordInput` | `null`. API key cũng được thay bằng khóa mới. Lỗi mã 2 lớp trả như lúc đăng nhập |
| `GET /account/api-key` | | `ApiKey` |
| `POST /account/api-key` | `RenewApiKeyInput` | `ApiKey` mới, khóa cũ hết hiệu lực. Lỗi mã 2 lớp trả như lúc đăng nhập |
| `GET /account/telegram` | | `TelegramStatus` |
| `POST /account/telegram/connect` | | `TelegramConnect`, link mở bot dùng một lần |
| `POST /account/telegram/unlink` | | `TelegramStatus` |
| `POST /account/two-factor/setup` | | `TwoFactorSetup`, chưa bật cho tới khi gọi `enable` |
| `POST /account/two-factor/enable` | `TwoFactorCodeInput` | `User` |
| `POST /account/two-factor/disable` | `TwoFactorCodeInput` | `User` |
| `GET /dashboard` | | `DashboardSummary` |
| `GET /announcements` | | `Announcement[]`, mới nhất trước |
| `GET /banners` | | `Banner[]`, ảnh 1200 x 160 và 800 x 300 |
| `GET /faqs` | | `Faq[]` |
| `GET /posts` | | `PostSummary[]`, mới nhất trước |
| `GET /posts/:slug` | | `Post`, hoặc 404 |
| `GET /terms` | | `Terms`, các mục điều khoản và ghi chú cuối trang |
| `GET /catalog` | | `CatalogPlatform[]`, dùng cho menu |
| `GET /services` | | `PriceListGroup[]`, bảng giá đầy đủ |
| `GET /services/:platform/:category` | | `CategoryDetail`, hoặc 404 |
| `GET /orders` | `OrderQuery` trên URL | `Paginated<Order>` |
| `POST /orders` | `CreateOrderInput` | `Order` |
| `GET /deposits/info` | | `DepositInfo`, các cách nạp và lưu ý |
| `GET /deposits` | `DepositQuery` trên URL | `Paginated<Deposit>` |
| `POST /deposits` | `CreateDepositInput` | `DepositInvoice`, hóa đơn kèm nơi nhận tiền |
| `GET /deposits/:code` | | `DepositInvoice`, hoặc 404 |
| `GET /transactions` | `ListQuery` trên URL | `Paginated<Transaction>` |

Các tham số lọc của danh sách (`ListQuery`) có chú thích trong `src/types/api.ts`. Nút Excel gọi lại đúng endpoint danh sách, mỗi lần 100 dòng, tối đa 10.000 dòng.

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
- Thông báo, bài viết và điều khoản là chữ thường. Giao diện tự biến địa chỉ web thành link, `**chữ**` thành chữ đậm và chữ trong dấu nháy ngược thành mã.

Những phần giao diện đã có nhưng còn chờ backend:

- **Tự cộng tiền nạp:** backend theo dõi tài khoản ngân hàng hoặc Binance, tìm mã hóa đơn trong nội dung chuyển khoản rồi đổi hóa đơn sang `success`. Trang hóa đơn tự hỏi lại vài giây một lần nên không phải làm gì thêm. Quá giờ trong `expiresAt` thì đổi sang `expired`.
- **Tiến độ đơn hàng:** backend cập nhật `delivered` và `status` của đơn theo nơi cấp dịch vụ. Khi trên trang còn đơn đang chạy, lịch sử đơn tự gọi lại `GET /orders` 15 giây một lần. Ở bản dùng thử, đơn đang chạy tự tăng dần để xem trước.
- **Thông báo Telegram:** backend chạy bot, nhận mã trong link `TelegramConnect` khi khách bấm Start và lưu lại tài khoản Telegram đó.
- **Bảo mật 2 lớp:** backend tạo khóa TOTP và kiểm tra mã 6 số lúc bật và lúc tắt. Tài khoản đã bật thì đăng nhập, đổi mật khẩu và đổi API key cũng phải có mã đúng.
- **Quên mật khẩu:** backend gửi email và làm trang đặt mật khẩu mới.
- **API cho khách kết nối:** backend làm sáu địa chỉ của API V1 và địa chỉ `/api/v2` với bốn `action` (`balance`, `services`, `add`, `status`) theo đúng tài liệu trên trang Kết nối API. Nội dung tài liệu nằm ở `src/pages/api-docs/api-reference.ts`. Hai bản này xác thực bằng API key, không dùng cookie. V1 trả tiền bằng VNĐ, V2 trả bằng USD theo `usdRate`. Tài liệu hướng dẫn gửi V2 bằng JSON, nhưng backend nên nhận cả form data vì nhiều phần mềm SMM có sẵn gửi kiểu đó.

Những việc backend phải tự làm, không tin dữ liệu từ trình duyệt:

- Tính lại tổng tiền: `rate × số lượng × số phút / 1000`, làm tròn lên. `rate` là giá cho 1.000 đơn vị, số phút chỉ dùng cho mắt livestream. Công thức mẫu ở `src/lib/pricing.ts`.
- Kiểm tra lại link, min, max, trạng thái server và số dư.
- Trừ tiền và tạo đơn trong cùng một transaction, có khóa dòng số dư, để hai yêu cầu gửi cùng lúc không trừ sai tiền.
- Mỗi giao dịch ngân hàng chỉ cộng tiền một lần, và cộng theo số tiền thực nhận chứ không theo số ghi trên hóa đơn.
- Giới hạn số lần nhập sai mật khẩu và mã 2 lớp.

## Giai đoạn 2: trang quản trị

- Panel viết bằng React: chép vào `src/pages/admin`, rồi thêm nhánh `/admin` trong `src/routes/index.tsx` với `<RequireAuth roles={['admin']} />`. Vị trí thêm đã có ghi chú trong file.
- Panel viết bằng công nghệ khác, ví dụ PHP: để chạy riêng và dùng chung database với API.

| Phần quản lý | Kiểu dữ liệu |
|---|---|
| Người dùng, phân quyền, khóa tài khoản | `User` (`role`, `status`) |
| Số dư, nạp tiền | `Deposit`, `Transaction` |
| Cách nạp, tài khoản nhận tiền, lưu ý nạp tiền | `DepositMethod`, `BankAccount`, `BinanceAccount`, `DepositInfo` |
| Đơn hàng | `Order` |
| Dịch vụ, server, giá | `Platform`, `ServiceCategory`, `ServiceServer` |
| Thông báo, câu hỏi thường gặp | `Announcement`, `Faq` |
| Banner, bài viết, điều khoản | `Banner`, `Post`, `Terms` |
| Cấu hình chung | Hiện nằm trong `src/config/site.ts`, cần chuyển thành API |

Nền tảng mới thêm từ admin sẽ hiện icon mặc định, cho tới khi vẽ icon riêng trong `src/components/shared/PlatformIcon.tsx`.

## Đổi thương hiệu

| Cần đổi | Ở đâu |
|---|---|
| Tên web, link nhóm, link hỗ trợ, địa chỉ API cho khách, tỉ giá USD | `src/config/site.ts` |
| Tiêu đề và mô tả hiện trên Google | `index.html` |
| Logo | `public/favicon.svg` |
| Màu | Phần đầu `src/styles/index.css` |
| Hình ở khung chào trên trang chủ | Từng hình trong `src/assets/hero/`, vị trí và cách chuyển động trong `src/pages/dashboard/HeroArt.tsx` |
| Nền trang đăng nhập | `src/assets/auth-background.webp` |
| Dịch vụ, ngân hàng, thông báo, bài viết, điều khoản mẫu | `src/mocks/data/` |
| Ảnh banner và ảnh bìa bài viết mẫu | `src/mocks/assets/` |
| Hiệu ứng chuyển động, lấp lánh | Phần "Chuyển động" trong `src/styles/index.css` |

Khách tắt được hiệu ứng ở công tắc "Hiệu ứng động" trong menu tài khoản. Khi khách chưa chọn, web theo cài đặt giảm chuyển động của thiết bị.

Hình ở khung chào, banner và ảnh bìa bài viết mẫu ghép từ bộ icon Fluent Emoji của Microsoft (giấy phép MIT, dùng thương mại được, cần giữ file `public/licenses.txt`). Nền trang đăng nhập vẽ lại từ ảnh CC0 của Poly Haven, dùng tự do.

## Đưa lên hosting

Đặt `VITE_USE_MOCK=false`, chạy `npm run build`, rồi tải nội dung thư mục `dist/` lên. Bản build với `VITE_USE_MOCK=true` chỉ để xem thử.

Vercel: vào https://vercel.com/new, chọn repo này rồi bấm Deploy, không phải chỉnh gì. Từ đó mỗi lần đẩy code lên nhánh `main` là web tự cập nhật. File `vercel.json` đang để web chạy bằng dữ liệu mẫu. Khi có backend, thêm biến môi trường `VITE_USE_MOCK=false` và `VITE_API_URL` trong phần cài đặt của dự án trên Vercel rồi deploy lại.

Hosting khác phải trả về `index.html` cho mọi đường dẫn không phải là file. Thiếu bước này, khách tải lại ở trang con sẽ gặp lỗi 404.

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
