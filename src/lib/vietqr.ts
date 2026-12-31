/** Tạo chuỗi VietQR (chuẩn EMVCo của NAPAS) ngay trên trình duyệt, không cần gọi dịch vụ ngoài. */

export interface VietQrInput {
  bankBin: string
  accountNumber: string
  amount?: number
  /** Nội dung chuyển khoản, chỉ dùng chữ không dấu và số. */
  content?: string
}

function field(id: string, value: string): string {
  return id + String(value.length).padStart(2, '0') + value
}

/** CRC-16/CCITT-FALSE, 4 ký tự hex viết hoa. */
export function crc16(input: string): string {
  let crc = 0xffff
  for (let i = 0; i < input.length; i++) {
    crc ^= input.charCodeAt(i) << 8
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

export function buildVietQr({ bankBin, accountNumber, amount, content }: VietQrInput): string {
  const beneficiary = field('00', bankBin) + field('01', accountNumber)
  const payload =
    field('00', '01') +
    field('01', amount || content ? '12' : '11') +
    field('38', field('00', 'A000000727') + field('01', beneficiary) + field('02', 'QRIBFTTA')) +
    field('53', '704') +
    (amount ? field('54', String(amount)) : '') +
    field('58', 'VN') +
    (content ? field('62', field('08', content)) : '') +
    '6304'
  return payload + crc16(payload)
}
