import type { UserRole } from '@/types'

export interface MemberSeed {
  id: number
  username: string
  fullName: string
  phone: string
  role: UserRole
  discountPercent: number
  joinedDaysAgo: number
  /** Mua nhiều hay ít so với các thành viên khác, 0 là chưa mua gì. */
  activity: number
  note?: string
  lock?: { reason: string; hours: number | null }
}

function member(
  id: number,
  username: string,
  fullName: string,
  joinedDaysAgo: number,
  activity: number,
  extra: Partial<Pick<MemberSeed, 'role' | 'discountPercent' | 'note' | 'lock'>> = {},
): MemberSeed {
  // Số giả dễ nhận ra, để không trùng số của người thật.
  const phone = `0900${String(id).padStart(6, '0')}`
  return { id, username, fullName, phone, joinedDaysAgo, activity, role: 'member', discountPercent: 0, ...extra }
}

/** Khách mẫu để trang quản trị có dữ liệu. Tất cả đều là giả, xếp theo ngày tham gia. */
export const memberSeeds: MemberSeed[] = [
  member(1003, 'quangmedia', 'Phạm Nhật Quang', 320, 9, { role: 'agency', discountPercent: 10, note: 'Đại lý lâu năm, lấy số lượng lớn. Ưu tiên hỗ trợ.' }),
  member(1006, 'hoashop', 'Lê Thị Hòa', 290, 5),
  member(1009, 'tuananh_ads', 'Ngô Tuấn Anh', 262, 8, { role: 'agency', discountPercent: 8 }),
  member(1011, 'thuylinh95', 'Đỗ Thùy Linh', 240, 3),
  member(1013, 'dungphone', 'Vũ Tiến Dũng', 205, 5, { discountPercent: 3 }),
  member(1015, 'maimai_store', 'Bùi Thanh Mai', 181, 4),
  member(1018, 'khoinguyen', 'Nguyễn Đăng Khôi', 160, 2),
  member(1020, 'beautybyngoc', 'Trịnh Bảo Ngọc', 142, 4),
  member(1022, 'hungsim', 'Hoàng Mạnh Hùng', 121, 3),
  member(1026, 'vietdecal', 'Phan Quốc Việt', 88, 3),
  member(1027, 'lananh_boutique', 'Đặng Lan Anh', 76, 5),
  member(1029, 'thanhmmo', 'Dương Chí Thành', 64, 7, { role: 'agency', discountPercent: 5 }),
  member(1031, 'ngocha_tiktok', 'Tạ Ngọc Hà', 51, 4),
  member(1032, 'phucbds', 'Hồ Gia Phúc', 43, 2),
  member(1034, 'anhtu_food', 'Võ Anh Tú', 37, 2),
  member(1035, 'kieuoanh', 'Mai Kiều Oanh', 30, 3),
  member(1037, 'longgamer', 'Đinh Hoàng Long', 24, 3),
  member(1038, 'tool1999', 'Nguyễn Văn B', 21, 1, {
    note: 'Đã nhắc hai lần về nội dung đặt đơn.',
    lock: { reason: 'Đặt đơn cho nội dung vi phạm điều khoản', hours: null },
  }),
  member(1040, 'thaovy_handmade', 'Cao Thảo Vy', 16, 3),
  member(1041, 'xeghep24h', 'Lưu Trọng Nghĩa', 12, 2),
  member(1043, 'nhatha_spa', 'Trương Nhật Hạ', 9, 3),
  member(1044, 'binhan_phone', 'Nguyễn Bình An', 6, 2),
  member(1045, 'hieumusic', 'Lâm Trung Hiếu', 4, 2),
  member(1046, 'thienkim', 'Phùng Thiên Kim', 2, 1),
  member(1047, 'giahan_05', 'Tô Gia Hân', 1, 1),
  member(1048, 'khachmoi88', 'Hà Minh Đức', 0.3, 0, { lock: { reason: 'Nhập sai mật khẩu nhiều lần', hours: 1 } }),
]
