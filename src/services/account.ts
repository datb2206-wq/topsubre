import { http } from '@/lib/http'
import type { ApiKey, ChangePasswordInput, UpdateProfileInput, User } from '@/types'

export const accountService = {
  updateProfile: (input: UpdateProfileInput) => http.post<User>('/account/profile', input),
  changePassword: (input: ChangePasswordInput) => http.post<null>('/account/password', input),
  apiKey: () => http.get<ApiKey>('/account/api-key'),
  /** Tạo khóa mới, khóa cũ hết hiệu lực ngay. */
  renewApiKey: () => http.post<ApiKey>('/account/api-key'),
}
