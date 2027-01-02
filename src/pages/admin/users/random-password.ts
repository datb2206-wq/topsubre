/** Chữ và số dễ đọc qua điện thoại, không có O và 0, I và 1. Đủ 32 ký tự để chia đều. */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const LENGTH = 12

export function randomPassword(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(LENGTH)), (byte) => ALPHABET[byte % ALPHABET.length]).join('')
}
