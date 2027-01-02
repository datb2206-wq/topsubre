import assert from 'node:assert/strict'
import { test } from 'node:test'
import { validatePhone } from './account-rules.ts'
import { groupByDay, periodRange } from './dates.ts'
import { validateDepositAmount } from './deposit-rules.ts'
import { formatDateTime, formatMoney, formatRelativeTime, formatSignedMoney, formatUnitPrice } from './format.ts'
import { validateLink, validateQuantity } from './order-rules.ts'
import { calcOrderTotal } from './pricing.ts'
import { splitLines } from './text.ts'
import { buildVietQr, crc16 } from './vietqr.ts'
import { buildXlsx, crc32 } from './xlsx.ts'

test('tổng tiền nhân đúng và làm tròn lên', () => {
  assert.equal(calcOrderTotal({ rate: 1900, quantity: 100 }), 190)
  assert.equal(calcOrderTotal({ rate: 2600, quantity: 333 }), 866)
  // 0,1 x 30 bằng số thực là 3.0000000000000004, làm tròn lên sẽ ra 4 nếu tính sai cách.
  assert.equal(calcOrderTotal({ rate: 100, quantity: 30 }), 3)
  assert.equal(calcOrderTotal({ rate: 900, quantity: 50, minutes: 60 }), 2700)
})

test('kiểm tra link và số lượng', () => {
  assert.equal(validateLink('https://www.facebook.com/vidu/posts/1'), null)
  assert.equal(validateLink('100012345678901'), null)
  assert.match(validateLink('   ') ?? '', /Vui lòng nhập/)
  assert.match(validateLink('abc def') ?? '', /khoảng trắng/)
  assert.match(validateLink('https://') ?? '', /định dạng/)

  const server = { min: 50, max: 10_000 }
  assert.equal(validateQuantity(50, server), null)
  assert.equal(validateQuantity(10_000, server), null)
  assert.equal(validateQuantity(49, server), 'Tối thiểu 50')
  assert.equal(validateQuantity(10_001, server), 'Tối đa 10.000')
  assert.match(validateQuantity(Number.NaN, server) ?? '', /số nguyên/)
  assert.match(validateQuantity(50.5, server) ?? '', /số nguyên/)
})

test('số điện thoại Việt Nam, cho phép bỏ trống', () => {
  for (const phone of ['', '  ', '0912345678', '0912 345 678', '+84912345678']) assert.equal(validatePhone(phone), null)
  for (const phone of ['123', '09123456789', 'abc', '84912345678']) assert.match(validatePhone(phone) ?? '', /không đúng/)
})

test('mỗi dòng có nội dung là một bình luận', () => {
  assert.deepEqual(splitLines('một\n\n  hai  \r\n   \nba'), ['một', 'hai', 'ba'])
  assert.deepEqual(splitLines(' \n '), [])
})

test('định dạng tiền và thời gian kiểu Việt Nam', () => {
  assert.equal(formatMoney(1234567), '1.234.567 VNĐ')
  assert.equal(formatSignedMoney(-190), '−190 VNĐ')
  assert.equal(formatSignedMoney(5000), '+5.000 VNĐ')
  assert.equal(formatUnitPrice(1900), '1,9 VNĐ /1')
  assert.equal(formatUnitPrice(900, true), '0,9 VNĐ /1/phút')
  assert.equal(formatMoney(26_000, 'USD'), '$1.00')
  assert.equal(formatMoney(190, 'USD'), '$0.00731')
  assert.equal(formatSignedMoney(-1900, 'USD'), '−$0.07308')
  assert.equal(formatUnitPrice(1900, false, 'USD'), '$0.07308 /1000')
  assert.match(formatDateTime('2026-12-31T06:03:30.000Z'), /^\d{2}\/\d{2}\/2026 \d{2}:03$/)

  const now = Date.parse('2026-12-31T12:00:00Z')
  assert.equal(formatRelativeTime('2026-12-31T11:59:30Z', now), 'Vừa xong')
  assert.equal(formatRelativeTime('2026-12-31T11:55:00Z', now), '5 phút trước')
  assert.equal(formatRelativeTime('2026-12-30T12:00:00Z', now), '1 ngày trước')
  assert.equal(formatRelativeTime('2026-09-25T12:00:00Z', now), '3 tháng trước')
  assert.equal(formatRelativeTime('2024-12-01T12:00:00Z', now), '2 năm trước')
})

test('số tiền nạp nằm trong giới hạn của từng cách nạp', () => {
  const method = { minAmount: 10_000, maxAmount: 1_000_000 }
  for (const amount of [10_000, 1_000_000]) assert.equal(validateDepositAmount(amount, method), null)
  assert.match(validateDepositAmount(0, method) ?? '', /Vui lòng nhập/)
  assert.equal(validateDepositAmount(9_999, method), 'Tối thiểu 10.000 VNĐ')
  assert.equal(validateDepositAmount(1_000_001, method), 'Tối đa 1.000.000 VNĐ')
})

test('khoảng thời gian của bộ lọc tính theo giờ địa phương', () => {
  const now = new Date(2026, 0, 15, 13, 30)
  const iso = (year: number, month: number, day: number) => new Date(year, month, day).toISOString()
  assert.deepEqual(periodRange('hom-nay', now), { from: iso(2026, 0, 15) })
  assert.deepEqual(periodRange('hom-qua', now), { from: iso(2026, 0, 14), to: iso(2026, 0, 15) })
  assert.deepEqual(periodRange('7-ngay', now), { from: iso(2026, 0, 9) })
  assert.deepEqual(periodRange('30-ngay', now), { from: iso(2025, 11, 17) })
  assert.deepEqual(periodRange('thang-nay', now), { from: iso(2026, 0, 1) })
  assert.deepEqual(periodRange('thang-truoc', now), { from: iso(2025, 11, 1), to: iso(2026, 0, 1) })
})

test('gom các dòng cùng ngày vào một nhóm', () => {
  const at = (day: number, hour: number) => ({ createdAt: new Date(2026, 11, day, hour).toISOString() })
  const groups = groupByDay([at(31, 23), at(31, 0), at(30, 23), at(28, 12)])
  assert.deepEqual(
    groups.map((group) => group.items.length),
    [2, 1, 1],
  )
  assert.deepEqual(groupByDay([]), [])
})

test('file Excel đúng khuôn và giữ nguyên nội dung', () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926)

  const file = buildXlsx(
    'Đơn hàng',
    [
      { header: 'ID', width: 10, isId: true, value: (row: { id: number; link: string }) => row.id },
      { header: 'Link', width: 40, value: (row) => row.link },
    ],
    [{ id: 100046, link: 'https://vidu.vn/?a=1&b=<2>\u0007' }],
  )
  // Mọi file zip đều mở đầu bằng "PK" và hai byte 3, 4.
  assert.deepEqual([...file.slice(0, 4)], [0x50, 0x4b, 3, 4])
  const text = new TextDecoder().decode(file)
  assert.match(text, /<sheet name="Đơn hàng"/)
  assert.match(text, /<c r="A2" s="0"><v>100046<\/v>/)
  assert.match(text, /https:\/\/vidu\.vn\/\?a=1&amp;b=&lt;2&gt;<\/t>/)
})

test('mã VietQR khớp chuỗi mẫu của NAPAS', () => {
  assert.equal(crc16('123456789'), '29B1')
  const sample =
    '00020101021238570010A00000072701270006970403011300110123456780208QRIBFTTA530370454061800005802VN62340107NPS68690819thanh toan don hang6304'
  assert.equal(crc16(sample), '2E2E')
  // Chuỗi do dịch vụ api.vietqr.io sinh ra cho cùng dữ liệu đầu vào.
  assert.equal(
    buildVietQr({ bankBin: '970415', accountNumber: '113366668888', amount: 100000, content: 'NAP1024' }),
    '00020101021238560010A0000007270126000697041501121133666688880208QRIBFTTA530370454061000005802VN62110807NAP102463045C33',
  )
})
