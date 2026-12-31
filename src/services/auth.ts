import { ApiError, http } from '@/lib/http'
import type { ForgotPasswordInput, LoginInput, RegisterInput, User } from '@/types'

export const authService = {
  /** Trả về null khi chưa đăng nhập. */
  async me(): Promise<User | null> {
    try {
      return await http.get<User>('/auth/me')
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null
      throw error
    }
  },
  login: (input: LoginInput) => http.post<User>('/auth/login', input),
  register: (input: RegisterInput) => http.post<User>('/auth/register', input),
  logout: () => http.post<null>('/auth/logout'),
  forgotPassword: (input: ForgotPasswordInput) => http.post<null>('/auth/forgot-password', input),
}
