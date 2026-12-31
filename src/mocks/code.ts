/** Bỏ I, O, 0 và 1 vì dễ đọc nhầm. */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 6

/**
 * Mã 6 ký tự suy ra từ số thứ tự, nên tải lại trang vẫn ra đúng mã cũ và không bao giờ trùng nhau.
 * Đây chỉ là cách làm cho dữ liệu mẫu, backend thật nên tạo mã ngẫu nhiên.
 */
export function codeFromId(id: number): string {
  // Nhân với một số lẻ rồi lấy phần dư theo lũy thừa của 2: hai số khác nhau luôn ra hai kết quả khác nhau.
  let value = (id * 387_420_489 + 912_345) % ALPHABET.length ** CODE_LENGTH
  let code = ''
  for (let index = 0; index < CODE_LENGTH; index++) {
    code += ALPHABET[value % ALPHABET.length]
    value = Math.floor(value / ALPHABET.length)
  }
  return code
}
