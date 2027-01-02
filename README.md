# SubPanel

Web bán dịch vụ tăng tương tác mạng xã hội (SMM panel), gồm trang cho khách và khu quản trị.

Hiện mới có phần giao diện, chạy bằng dữ liệu mẫu. Chưa có backend nên web chưa nhận tiền và chưa chạy đơn thật.

## Chạy thử

Cần Node.js 22.22 trở lên. Chép file `.env.example` thành `.env`, rồi chạy:

```bash
npm install
npm run dev
```

Mở http://localhost:5173. Web đã đăng nhập sẵn bằng tài khoản mẫu `demo` / `demo1234`. Khu quản trị nằm ở http://localhost:5173/admin, đăng nhập bằng `admin` / `admin1234`.

Dữ liệu mẫu nằm trong bộ nhớ. Tải lại trang là về ban đầu, kể cả những gì vừa sửa trong khu quản trị.

| Lệnh | Việc |
|---|---|
| `npm run build` | Kiểm tra kiểu dữ liệu rồi tạo bản phát hành trong `dist/` |
| `npm run preview` | Mở thử bản trong `dist/` |
| `npm test` | Kiểm thử công thức giá, khuyến mãi, kiểm tra đầu vào, lọc theo ngày, file Excel và mã VietQR |
| `npm run lint` | Soát lỗi code |

## Cấu trúc

```
src/
  config/       Tên web ban đầu, đường dẫn, menu, nhãn trạng thái
  types/        Kiểu dữ liệu, dùng làm khung khi thiết kế database
  routes/       Khai báo route, chặn trang theo đăng nhập và theo quyền
  pages/        Mỗi trang một thư mục, khu quản trị nằm trong admin
  components/   ui (nút, ô nhập, hộp thoại), list (bộ lọc, dòng, bảng), shared (tiền, icon nền tảng, API key), layout (khung trang),
                order và payment (dòng và chi tiết của đơn hàng, tiền nạp), form (form quản trị), chart (biểu đồ)
  hooks/        Lấy và gửi dữ liệu bằng TanStack Query
  services/     Mỗi nhóm API một file
  lib/          Gọi HTTP, công thức giá, định dạng, VietQR, xuất Excel, quy tắc kiểm tra đầu vào
  mocks/        API giả lập và dữ liệu mẫu, phần quản trị nằm trong admin
  styles/       Bảng màu và hiệu ứng
```

Dữ liệu đi theo một đường: trang → `hooks` → `services` → `lib/http.ts` → API giả lập hoặc API thật. Đổi sang API thật không phải sửa trang nào.

## Nối API thật

1. Viết các endpoint trong bảng bên dưới và trong phần [Khu quản trị](#khu-quản-trị). `src/mocks/server.ts` là bản mẫu chạy được của từng endpoint.
2. Trong `.env`, đặt `VITE_USE_MOCK=false` và cho `VITE_API_URL` trỏ tới API.
3. Chạy lại `npm run dev` hoặc `npm run build`. Bản build lúc này không chứa dữ liệu mẫu.

| Endpoint | Gửi lên | Trả về |
|---|---|---|
| `GET /settings` | | `SiteSettings`, tên web, link liên hệ, tỉ giá, trạng thái bảo trì |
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
| `GET /deposits/info` | | `DepositInfo`, các cách nạp đang bật, khuyến mãi và lưu ý |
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
- Mọi số tiền là số nguyên VNĐ. Nút đổi sang USD chỉ quy đổi khi hiển thị, theo `usdRate` trong `GET /settings`.
- Mọi thời gian là chuỗi ISO 8601.
- Thông báo, bài viết và điều khoản là chữ thường. Giao diện tự biến địa chỉ web thành link, `**chữ**` thành chữ đậm và chữ trong dấu nháy ngược thành mã.

Những phần giao diện đã có nhưng còn chờ backend:

- **Tự cộng tiền nạp:** backend theo dõi tài khoản ngân hàng hoặc Binance, tìm mã hóa đơn trong nội dung chuyển khoản rồi đổi hóa đơn sang `success`. Trang hóa đơn tự hỏi lại vài giây một lần nên không phải làm gì thêm. Quá giờ trong `expiresAt` thì đổi sang `expired`. Khoản tiền không tìm ra hóa đơn thì đưa vào `GET /admin/transfers` với trạng thái `unmatched`, để quản trị viên cộng tay.
- **Nguồn API:** backend gửi đơn sang nguồn của server theo chuẩn API v2 (`add`, `status`, `services`, `balance`), lưu mã đơn bên nguồn vào `supplierOrderId`, và định kỳ cập nhật số dư của nguồn.
- **Tiến độ đơn hàng:** backend cập nhật `delivered` và `status` của đơn theo nơi cấp dịch vụ. Khi trên trang còn đơn đang chạy, lịch sử đơn tự gọi lại `GET /orders` 15 giây một lần. Ở bản dùng thử, đơn đang chạy tự tăng dần để xem trước.
- **Thông báo Telegram:** backend chạy bot, nhận mã trong link `TelegramConnect` khi khách bấm Start và lưu lại tài khoản Telegram đó. Bot báo cho quản trị viên dùng token và những việc đã chọn trong mục Cài đặt.
- **Bảo mật 2 lớp:** backend tạo khóa TOTP và kiểm tra mã 6 số lúc bật và lúc tắt. Tài khoản đã bật thì đăng nhập, đổi mật khẩu và đổi API key cũng phải có mã đúng.
- **Quên mật khẩu:** backend gửi email và làm trang đặt mật khẩu mới.
- **API cho khách kết nối:** backend làm sáu địa chỉ của API V1 và địa chỉ `/api/v2` với bốn `action` (`balance`, `services`, `add`, `status`) theo đúng tài liệu trên trang Kết nối API. Nội dung tài liệu nằm ở `src/pages/api-docs/api-reference.ts`. Hai bản này xác thực bằng API key, không dùng cookie. V1 trả tiền bằng VNĐ, V2 trả bằng USD theo `usdRate`. Tài liệu hướng dẫn gửi V2 bằng JSON, nhưng backend nên nhận cả form data vì nhiều phần mềm SMM có sẵn gửi kiểu đó.

Những việc backend phải tự làm, không tin dữ liệu từ trình duyệt:

- Tính lại tổng tiền: `rate × số lượng × số phút / 1000`, làm tròn lên. `rate` là giá cho 1.000 đơn vị, số phút chỉ dùng cho mắt livestream. Công thức mẫu ở `src/lib/pricing.ts`.
- Kiểm tra lại link, min, max, trạng thái server và số dư.
- Trừ tiền và tạo đơn trong cùng một transaction, có khóa dòng số dư, để hai yêu cầu gửi cùng lúc không trừ sai tiền.
- Mỗi giao dịch ngân hàng chỉ cộng tiền một lần, và cộng theo số tiền thực nhận chứ không theo số ghi trên hóa đơn.
- Tính lại tiền khuyến mãi theo số tiền thực nhận. Công thức mẫu ở `src/lib/deposit-rules.ts`.
- Giới hạn số lần nhập sai mật khẩu và mã 2 lớp, chặn IP theo cài đặt trong mục Bảo mật.
- Khi đang bảo trì hoặc ngừng nhận đăng ký, từ chối cả yêu cầu gửi thẳng tới API.

## Khu quản trị

Nằm ở `/admin`, chỉ tài khoản có `role` là `admin` mới vào được. Trình duyệt của khách không tải phần code này.

| Nhóm | Làm được gì |
|---|---|
| Tổng quan | Xem doanh thu, lợi nhuận, việc cần xử lý, biểu đồ theo ngày, dịch vụ bán chạy, khách mua nhiều |
| Đơn hàng | Lọc, sửa trạng thái và số đã chạy, hoàn tiền một phần hoặc toàn bộ, xuất Excel |
| Thành viên | Thêm, sửa, cộng trừ tiền, chiết khấu riêng, khóa, đặt lại mật khẩu, đổi API key, tắt bảo mật 2 lớp |
| Tiền nạp | Duyệt hoặc hủy hóa đơn, cộng tay khoản tiền chưa rõ của ai |
| Biến động số dư | Xem mọi lần cộng trừ tiền của mọi khách |
| Server và giá | Thêm, sửa, sắp xếp, xem lãi, chỉnh giá hàng loạt |
| Nền tảng, danh mục | Thêm, sửa, ẩn, sắp xếp menu dịch vụ |
| Nguồn API | Nối với panel khác theo chuẩn API v2, lấy dịch vụ về, xem số dư của nguồn |
| Cách nạp tiền | Ngân hàng, Binance, mốc khuyến mãi, lưu ý khi nạp |
| Nội dung web | Thông báo, bài viết, câu hỏi thường gặp, banner, điều khoản |
| Bảo mật | Giới hạn đăng nhập, chặn IP, xem địa chỉ nhập sai mật khẩu |
| Nhật ký | Xem đăng nhập, đặt đơn, nạp tiền và việc quản trị viên đã làm |
| Cài đặt | Tên web, link liên hệ, tỉ giá USD, bật tắt đăng ký, bảo trì, thông báo Telegram |

Các endpoint dưới đây đều bắt đầu bằng `/admin`. Dòng không ghi GET hay POST là nhóm thêm, sửa, xóa theo cùng một kiểu: `POST /ten` để thêm, `POST /ten/:id` để sửa, `POST /ten/:id/delete` để xóa và trả về `null`.

| Endpoint | Gửi lên | Trả về |
|---|---|---|
| `GET /overview` | | `AdminOverview` |
| `GET /reports` | `from`, `to` trên URL | `AdminReport` |
| `GET /orders` | `AdminOrderQuery` trên URL | `Paginated<AdminOrder>` |
| `POST /orders/:id` | `UpdateOrderInput` | `AdminOrder` |
| `POST /orders/:id/refund` | `RefundOrderInput` | `AdminOrder` |
| `GET /users` | `AdminUserQuery` trên URL | `Paginated<AdminUser>` |
| `GET /users/:id` | | `AdminUser`, hoặc 404 |
| `POST /users` | `CreateUserInput` | `AdminUser` |
| `POST /users/:id` | `UpdateUserInput` | `AdminUser` |
| `POST /users/:id/balance` | `AdjustBalanceInput` | `AdminUser` |
| `POST /users/:id/lock` | `LockUserInput` | `AdminUser` |
| `POST /users/:id/unlock` | | `AdminUser` |
| `POST /users/:id/password` | `{ password }` | `null`. API key của khách cũng được thay |
| `POST /users/:id/api-key` | | `null` |
| `POST /users/:id/two-factor/disable` | | `AdminUser` |
| `GET /deposits` | `AdminDepositQuery` trên URL | `Paginated<AdminDeposit>` |
| `POST /deposits/:id/approve` | `ApproveDepositInput` | `AdminDeposit` |
| `POST /deposits/:id/cancel` | | `AdminDeposit` |
| `GET /transfers` | `TransferQuery` trên URL | `Paginated<BankTransfer>`, tiền vào ngân hàng |
| `POST /transfers/:id/assign` | `AssignTransferInput` | `BankTransfer` |
| `POST /transfers/:id/ignore` | | `BankTransfer` |
| `GET /transactions` | `AdminTransactionQuery` trên URL | `Paginated<AdminTransaction>` |
| `GET /catalog` | | `AdminCatalog` |
| `/platforms`, `/categories`, `/servers` | `PlatformInput`, `CategoryInput`, `ServerInput` | Mục vừa lưu |
| `POST /platforms/:id/move`, tương tự với `/categories`, `/servers` | `MoveInput` | `null` |
| `POST /servers/prices` | `BulkPriceInput` | `{ count }`, số server đã đổi giá |
| `POST /service-notes` | `ServiceNote[]` | `null` |
| `GET /suppliers` | | `Supplier[]` |
| `/suppliers` | `SupplierInput` | `Supplier` |
| `POST /suppliers/:id/check` | | `Supplier` với số dư và lỗi vừa kiểm tra |
| `GET /suppliers/:id/services` | | `SupplierService[]` |
| `GET /payment-config` | | `PaymentConfig` |
| `/deposit-methods` | `DepositMethodInput` | `AdminDepositMethod` |
| `POST /promotions` | `DepositPromotion[]` | `null` |
| `POST /deposit-notes` | `string[]` | `null` |
| `/announcements`, `/posts`, `/faqs`, `/banners` | `AnnouncementInput`, `PostInput`, `FaqInput`, `BannerInput` | Mục vừa lưu |
| `POST /terms` | `Terms` | `null` |
| `POST /uploads` | `UploadInput` | `UploadResult`, địa chỉ của ảnh |
| `GET /logs` | `ActivityLogQuery` trên URL | `Paginated<ActivityLog>` |
| `GET /security` | | `SecurityOverview` |
| `POST /security/settings` | `SecuritySettings` | `null` |
| `/security/blocked-ips`, không có phần sửa | `BlockIpInput` | `BlockedIp` |
| `GET /settings` | | `AdminSettings` |
| `POST /settings/site` | `SiteSettings` | `SiteSettings` |
| `POST /settings/telegram` | `TelegramSettingsInput` | `TelegramSettings` |

Backend của khu quản trị phải tự làm:

- Kiểm tra quyền ở từng endpoint `/admin`, sai quyền thì trả 403. Giao diện ẩn menu không bảo vệ được dữ liệu.
- Chỉ trả giá vốn, tên nguồn và ghi chú nội bộ trong các endpoint `/admin`.
- Giữ token của bot Telegram và API key của nguồn ở máy chủ. Giao diện chỉ cần `hasBotToken` và `apiKeyHint`.
- Ghi nhật ký mọi việc quản trị viên làm, kèm địa chỉ IP.
- Không hoàn quá số tiền khách đã trả, không trừ quá số dư, mỗi hóa đơn và mỗi khoản tiền vào chỉ cộng một lần.
- Khóa thành viên thì hủy phiên đăng nhập và chặn API key của người đó ngay.
- Không cho quản trị viên tự khóa, tự đổi vai trò của mình, hay chặn địa chỉ IP mình đang dùng.
- Không xóa nền tảng, danh mục, nguồn hay cách nạp khi còn mục khác đang dùng.
- Kiểm tra lại loại và dung lượng ảnh tải lên, giao diện chỉ nhận ảnh tới 3 MB.

Phân quyền chi tiết cho nhân viên, sao lưu database và gửi email chưa có, vì cần backend trước.

Nền tảng mới thêm từ admin sẽ hiện icon mặc định, cho tới khi vẽ icon riêng trong `src/components/shared/PlatformIcon.tsx`.

## Đổi thương hiệu

| Cần đổi | Ở đâu |
|---|---|
| Tên web, link nhóm, link hỗ trợ, tỉ giá USD | Mục Cài đặt trong khu quản trị. Giá trị ban đầu nằm ở `src/config/site.ts` |
| Địa chỉ API cho khách | `publicApiUrl` trong `src/config/site.ts` |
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

Vercel: vào https://vercel.com/new, chọn repo này rồi bấm Deploy, không phải chỉnh gì. Từ đó mỗi lần đẩy code lên nhánh `main` là web tự cập nhật. File `vercel.json` đang để web chạy bằng dữ liệu mẫu, nên ai cũng xem được khu quản trị bằng tài khoản mẫu, nhưng chỉ sửa được dữ liệu trong trình duyệt của họ. Khi có backend, thêm biến môi trường `VITE_USE_MOCK=false` và `VITE_API_URL` trong phần cài đặt của dự án trên Vercel rồi deploy lại.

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
