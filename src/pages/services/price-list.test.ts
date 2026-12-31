import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { PriceListGroup, ServiceServer } from '../../types/service.ts'
import { filterGroups, numberGroups } from './price-list.ts'

const server = (id: number, code: string, name: string) => ({ id, code, name }) as ServiceServer

const facebook = { id: 1, slug: 'facebook', name: 'Facebook' }
const tiktok = { id: 2, slug: 'tiktok', name: 'TikTok' }
const category = (id: number, name: string) => ({ id, slug: `danh-muc-${id}`, name, formType: 'default' as const })

const groups: PriceListGroup[] = [
  { platform: facebook, category: category(1, 'Tăng Like'), servers: [server(101, 'like1', 'Giá rẻ'), server(102, 'like2', 'Tài khoản Việt')] },
  { platform: facebook, category: category(2, 'Tăng Bình Luận'), servers: [server(401, 'cmt1', 'Nội dung tự chọn')] },
  { platform: tiktok, category: category(3, 'Tăng Tim'), servers: [server(1101, 'tim1', 'Đề xuất')] },
]

const find = (platform: string, search: string) =>
  filterGroups(numberGroups(groups), platform, search).map((group) => [group.number, ...group.servers.map((item) => item.id)])

test('số thứ tự của nhóm không đổi khi lọc', () => {
  assert.deepEqual(find('', ''), [['1.1', 101, 102], ['1.2', 401], ['2.1', 1101]])
  assert.deepEqual(find('tiktok', ''), [['2.1', 1101]])
})

test('tìm dịch vụ theo tên không dấu, mã ngắn và ID', () => {
  assert.deepEqual(find('', 'tai khoan viet'), [['1.1', 102]])
  assert.deepEqual(find('', 'DE XUAT'), [['2.1', 1101]])
  assert.deepEqual(find('', 'binh luan'), [['1.2', 401]])
  assert.deepEqual(find('', 'cmt1'), [['1.2', 401]])
  // Số 101 nằm ở đầu ID 101, không phải ở giữa ID 1101.
  assert.deepEqual(find('', '101'), [['1.1', 101]])
  assert.deepEqual(find('', 'ID 102'), [['1.1', 102]])
  assert.deepEqual(find('tiktok', 'like1'), [])
})
