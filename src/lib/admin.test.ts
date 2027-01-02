import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { DepositMethodInput, ServerInput, TelegramSettingsInput } from '../types/admin.ts'
import {
  toSlug,
  validateDepositMethod,
  validateDiscount,
  validateIp,
  validateLinkTarget,
  validatePromotions,
  validateServer,
  validateSlug,
  validateTelegram,
  validateUrl,
} from './admin-rules.ts'
import { calcDepositBonus } from './deposit-rules.ts'
import { formatCompact } from './format.ts'
import { adjustedRate, discountedRate, marginPercent } from './pricing.ts'
import { sectionsToText, textToSections, validateSections } from './sections.ts'

/** Tên các ô đang báo lỗi. */
const failed = (errors: Record<string, string | null>) => Object.keys(errors).filter((key) => errors[key] !== null)

test('chiết khấu, lãi và chỉnh giá hàng loạt', () => {
  assert.equal(discountedRate(1900, 0), 1900)
  assert.equal(discountedRate(1900, 5), 1805)
  assert.equal(discountedRate(1999, 10), 1799)

  assert.equal(marginPercent({ rate: 1900, cost: 1425 }), 33)
  assert.equal(marginPercent({ rate: 900, cost: 1000 }), -10)
  assert.equal(marginPercent({ rate: 900, cost: 0 }), null)

  const price = { rate: 2000, cost: 1000 }
  assert.equal(adjustedRate(price, { mode: 'percent', value: 10 }), 2200)
  assert.equal(adjustedRate(price, { mode: 'percent', value: -15 }), 1700)
  assert.equal(adjustedRate(price, { mode: 'margin', value: 30 }), 1300)
  // Giá không bao giờ về 0, vì giá 0 là cho không.
  assert.equal(adjustedRate({ rate: 3, cost: 1 }, { mode: 'percent', value: -99 }), 1)
  // Chưa biết giá vốn thì không tính lãi được, giữ giá đang bán.
  assert.equal(adjustedRate({ rate: 2000, cost: 0 }, { mode: 'margin', value: 30 }), 2000)
})

test('khuyến mãi nạp tiền lấy mốc cao nhất đạt được', () => {
  const promotions = [
    { minAmount: 5_000_000, percent: 8 },
    { minAmount: 1_000_000, percent: 5 },
  ]
  assert.equal(calcDepositBonus(999_999, promotions), 0)
  assert.equal(calcDepositBonus(1_000_000, promotions), 50_000)
  assert.equal(calcDepositBonus(4_999_999, promotions), 249_999)
  assert.equal(calcDepositBonus(5_000_000, promotions), 400_000)
  assert.equal(calcDepositBonus(5_000_000, []), 0)

  assert.equal(validatePromotions(promotions), null)
  assert.equal(validatePromotions([]), null)
  assert.match(validatePromotions([{ minAmount: 0, percent: 5 }]) ?? '', /đủ số tiền/)
  assert.match(validatePromotions([{ minAmount: 1000, percent: 101 }]) ?? '', /nhiều nhất 100%/)
  assert.match(validatePromotions([{ minAmount: 1000, percent: 5 }, { minAmount: 1000, percent: 6 }]) ?? '', /trùng số tiền/)
})

test('nội dung nhiều phần đổi qua lại thành chữ', () => {
  const sections = [
    { title: 'Facebook', paragraphs: ['Ý thứ nhất', '**Chữ đậm** và `mã`'] },
    { title: 'TikTok', paragraphs: ['Link có dạng tiktok.com/@ten#1'] },
  ]
  const text = sectionsToText(sections)
  assert.equal(text, '## Facebook\nÝ thứ nhất\n**Chữ đậm** và `mã`\n\n## TikTok\nLink có dạng tiktok.com/@ten#1')
  assert.deepEqual(textToSections(text), sections)
  assert.deepEqual(textToSections('##  Một \r\n\r\n  hai  \r\n'), [{ title: 'Một', paragraphs: ['hai'] }])

  assert.equal(validateSections(text), null)
  assert.match(validateSections('  \n ') ?? '', /Vui lòng nhập/)
  assert.match(validateSections('Chữ nằm ngoài\n## Một\nhai') ?? '', /bắt đầu bằng ##/)
  assert.match(validateSections('## Một\n## Hai\nba') ?? '', /"Một" chưa có nội dung/)
})

test('đường dẫn, địa chỉ web và địa chỉ IP', () => {
  assert.equal(toSlug('  Tăng Like Bài Viết, đủ 100%! '), 'tang-like-bai-viet-du-100')
  assert.equal(validateSlug('tang-like-2'), null)
  for (const slug of ['', 'Tang-like', 'tăng', 'a--b', '-a', 'a b']) assert.notEqual(validateSlug(slug), null, slug)

  assert.equal(validateUrl('https://nguon.example/api/v2'), null)
  for (const url of ['', 'nguon.example', 'javascript:alert(1)', 'https://']) assert.notEqual(validateUrl(url), null, url)
  assert.equal(validateLinkTarget('/nap-tien'), null)
  assert.equal(validateLinkTarget('https://t.me/nhom'), null)
  // Trình duyệt hiểu //ten-mien là một trang khác, không phải trang trong web.
  for (const link of ['//trang-khac.example', 'nap-tien', 'javascript:alert(1)']) assert.notEqual(validateLinkTarget(link), null, link)

  for (const ip of ['203.0.113.5', '2001:db8::1']) assert.equal(validateIp(ip), null)
  for (const ip of ['', '203.0.113', '203.0.113.256', 'abc', '2001:zz::1']) assert.notEqual(validateIp(ip), null, ip)

  for (const percent of [0, 50]) assert.equal(validateDiscount(percent), null)
  for (const percent of [-1, 51, 2.5]) assert.notEqual(validateDiscount(percent), null)
})

test('form server và form cách nạp báo lỗi đúng ô', () => {
  const server: ServerInput = {
    categoryId: 1,
    code: 'like1',
    name: 'Like Việt',
    rate: 1900,
    cost: 1425,
    min: 50,
    max: 10_000,
    status: 'active',
    description: '',
    tags: [],
    speed: '',
    warrantyDays: 0,
    isRefundable: true,
    supplierId: null,
    supplierServiceId: '',
  }
  assert.deepEqual(failed(validateServer(server)), [])
  assert.deepEqual(failed(validateServer({ ...server, min: 100, max: 50 })), ['max'])
  // Lấy từ nguồn thì phải có mã dịch vụ bên đó, xử lý bằng tay thì không cần.
  assert.deepEqual(failed(validateServer({ ...server, supplierId: 1 })), ['supplierServiceId'])
  assert.deepEqual(failed(validateServer({ ...server, name: ' ', code: 'Like 1', categoryId: 0, rate: 0, min: 0 })), [
    'name',
    'code',
    'categoryId',
    'rate',
    'min',
  ])

  const method: DepositMethodInput = {
    type: 'bank',
    name: 'MBBANK',
    minAmount: 10_000,
    maxAmount: 1_000_000,
    isActive: true,
    features: [],
    account: { type: 'bank', bankBin: '970422', bankName: 'MB Bank', accountNumber: '0000000001', accountName: 'NGUYEN VAN A' },
  }
  assert.deepEqual(failed(validateDepositMethod(method)), [])
  assert.deepEqual(failed(validateDepositMethod({ ...method, maxAmount: 5000 })), ['maxAmount'])
  const noBank = { type: 'bank' as const, bankBin: '', bankName: '', accountNumber: '12 34', accountName: '' }
  assert.deepEqual(failed(validateDepositMethod({ ...method, account: noBank })), ['accountName', 'bankBin', 'accountNumber'])
  assert.deepEqual(failed(validateDepositMethod({ ...method, type: 'binance', account: { type: 'binance', binanceId: '', accountName: 'A' } })), ['binanceId'])
})

test('token Telegram chỉ cần khi có chọn tin để báo', () => {
  const input: TelegramSettingsInput = { botToken: '', chatId: '', events: [] }
  const token = `123456789:${'A'.repeat(35)}`
  assert.deepEqual(failed(validateTelegram(input, false)), [])
  assert.deepEqual(failed(validateTelegram({ ...input, events: ['order-error'] }, false)), ['botToken', 'chatId'])
  // Đã lưu token từ trước thì để trống là giữ token cũ.
  assert.deepEqual(failed(validateTelegram({ ...input, chatId: '-1001234567890', events: ['order-error'] }, true)), [])
  assert.deepEqual(failed(validateTelegram({ botToken: token, chatId: '@nhom_cua_toi', events: ['order-error'] }, false)), [])
  assert.deepEqual(failed(validateTelegram({ botToken: 'sai token', chatId: 'nhóm của tôi', events: [] }, true)), ['botToken', 'chatId'])
})

test('số rút gọn trên trục của biểu đồ', () => {
  assert.equal(formatCompact(0), '0')
  assert.equal(formatCompact(950), '950')
  assert.equal(formatCompact(500_000), '500k')
  assert.equal(formatCompact(1_250_000), '1,25 tr')
  assert.equal(formatCompact(2_000_000_000), '2 tỷ')
})
