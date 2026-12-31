/** Trả về thông báo lỗi, hoặc null nếu hợp lệ. Backend cần kiểm tra lại các quy tắc này. */

export const PASSWORD_MIN_LENGTH = 8

/** Độ dài mã của các ứng dụng xác thực như Google Authenticator. */
export const AUTHENTICATOR_CODE_LENGTH = 6

export function validateUsername(username: string): string | null {
  return /^[a-z0-9_]{4,20}$/i.test(username) ? null : 'Tên tài khoản dài 4 đến 20 ký tự, chỉ gồm chữ không dấu, số và dấu gạch dưới'
}

export function validateEmail(email: string): string | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? null : 'Email không đúng định dạng'
}

export function validateNewPassword(password: string): string | null {
  return password.length >= PASSWORD_MIN_LENGTH ? null : `Mật khẩu cần ít nhất ${PASSWORD_MIN_LENGTH} ký tự`
}

/** Số điện thoại Việt Nam, bỏ trống cũng được. */
export function validatePhone(phone: string): string | null {
  return phone.trim() === '' || /^(0|\+84)\d{9}$/.test(phone.replace(/[\s.-]/g, '')) ? null : 'Số điện thoại không đúng định dạng'
}

export function validateConfirmation(password: string, confirmation: string): string | null {
  return password === confirmation ? null : 'Mật khẩu nhập lại không khớp'
}
