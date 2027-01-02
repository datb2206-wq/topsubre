import { http } from '@/lib/http'
import type {
  ApiKey,
  ChangePasswordInput,
  RenewApiKeyInput,
  TelegramConnect,
  TelegramStatus,
  TwoFactorCodeInput,
  TwoFactorSetup,
  UpdateProfileInput,
  User,
} from '@/types'

export const accountService = {
  updateProfile: (input: UpdateProfileInput) => http.post<User>('/account/profile', input),
  /** Đổi mật khẩu thì API key cũng được thay bằng khóa mới. */
  changePassword: (input: ChangePasswordInput) => http.post<null>('/account/password', input),
  apiKey: () => http.get<ApiKey>('/account/api-key'),
  /** Tạo khóa mới, khóa cũ hết hiệu lực ngay. */
  renewApiKey: (input: RenewApiKeyInput) => http.post<ApiKey>('/account/api-key', input),
  telegram: () => http.get<TelegramStatus>('/account/telegram'),
  connectTelegram: () => http.post<TelegramConnect>('/account/telegram/connect'),
  unlinkTelegram: () => http.post<TelegramStatus>('/account/telegram/unlink'),
  /** Tạo khóa bí mật mới. Bảo mật 2 lớp chỉ bật sau khi gọi enableTwoFactor với mã đúng. */
  setupTwoFactor: () => http.post<TwoFactorSetup>('/account/two-factor/setup'),
  enableTwoFactor: (input: TwoFactorCodeInput) => http.post<User>('/account/two-factor/enable', input),
  disableTwoFactor: (input: TwoFactorCodeInput) => http.post<User>('/account/two-factor/disable', input),
}
