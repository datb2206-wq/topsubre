import { UserPlusIcon } from '@phosphor-icons/react'
import { Link, useNavigate } from 'react-router'
import { TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { AdminHeader } from '@/components/layout/AdminHeader'
import { DetailGrid } from '@/components/list/DetailGrid'
import { ExcelButton, FilterBar, FilterSelect, PeriodFilter, RefreshButton } from '@/components/list/FilterBar'
import { RecordList } from '@/components/list/RecordList'
import { Button } from '@/components/ui/Button'
import { buttonClass } from '@/components/ui/button-styles'
import { pickKey, toOptions } from '@/config/filters'
import { roleLabels, userStatusLabels } from '@/config/labels'
import { adminPaths } from '@/config/paths'
import { useAdminList } from '@/hooks/use-admin'
import { useAdminForm } from '@/hooks/use-admin-form'
import { type DialogProps, useDialog } from '@/hooks/use-dialog'
import { useExcelExport } from '@/hooks/use-excel-export'
import { useListParams } from '@/hooks/use-list-params'
import { PASSWORD_MIN_LENGTH, validateEmail, validateNewPassword, validateUsername } from '@/lib/account-rules'
import { fetchAll } from '@/lib/fetch-all'
import { formatDateTime, formatMoney } from '@/lib/format'
import type { SheetColumn } from '@/lib/xlsx'
import { adminService } from '@/services/admin'
import type { AdminUser, AdminUserQuery, CreateUserInput, UserSort } from '@/types'
import { LockNotice } from './LockNotice'
import { userColumns, userRow } from './user-rows'
import { UserActions } from './UserActions'

const PAGE_SIZES = [20, 50, 100]

/** Giá trị trên URL của ô sắp xếp. */
const sorts: Record<string, { label: string; sort: UserSort }> = {
  'cu-nhat': { label: 'Cũ nhất', sort: 'oldest' },
  'so-du': { label: 'Số dư nhiều nhất', sort: 'balance' },
  'tong-nap': { label: 'Nạp nhiều nhất', sort: 'deposit' },
  'da-chi': { label: 'Chi nhiều nhất', sort: 'spent' },
}

const sheet: SheetColumn<AdminUser>[] = [
  { header: 'ID', width: 8, isId: true, value: (user) => user.id },
  { header: 'Tài khoản', width: 20, value: (user) => user.username },
  { header: 'Họ tên', width: 24, value: (user) => user.fullName },
  { header: 'Email', width: 30, value: (user) => user.email },
  { header: 'Số điện thoại', width: 15, value: (user) => user.phone },
  { header: 'Cấp bậc', width: 15, value: (user) => roleLabels[user.role] },
  { header: 'Chiết khấu (%)', width: 14, value: (user) => user.discountPercent },
  { header: 'Số dư (VNĐ)', width: 15, value: (user) => user.balance },
  { header: 'Tổng nạp (VNĐ)', width: 16, value: (user) => user.totalDeposit },
  { header: 'Đã chi (VNĐ)', width: 15, value: (user) => user.totalSpent },
  { header: 'Số đơn', width: 9, value: (user) => user.orderCount },
  { header: 'Trạng thái', width: 16, value: (user) => userStatusLabels[user.status].label },
  { header: 'Tham gia', width: 17, value: (user) => new Date(user.createdAt) },
  { header: 'Đăng nhập gần nhất', width: 19, value: (user) => new Date(user.lastLoginAt) },
]

function CreateUserModal(dialog: DialogProps) {
  const navigate = useNavigate()
  const form = useAdminForm<CreateUserInput, AdminUser>({
    initial: { username: '', email: '', password: '' },
    validate: ({ username, email, password }) => ({
      username: validateUsername(username.trim()),
      email: validateEmail(email),
      password: validateNewPassword(password),
    }),
    send: adminService.createUser,
    message: 'Đã thêm thành viên',
    onSaved: (user) => navigate(adminPaths.user(user.id)),
  })
  return (
    <FormModal {...dialog} title="Thêm thành viên" icon={UserPlusIcon} submitLabel="Thêm" form={form}>
      <TextField label="Tên tài khoản" spellCheck={false} {...form.field('username')} />
      <TextField label="Email" type="email" {...form.field('email')} />
      <TextField label="Mật khẩu" hint={`Ít nhất ${PASSWORD_MIN_LENGTH} ký tự. Nhắn khách đổi lại sau khi đăng nhập.`} {...form.field('password')} />
    </FormModal>
  )
}

function UserDetail({ user }: { user: AdminUser }) {
  return (
    <>
      {user.lock && (
        <div className="mb-4">
          <LockNotice lock={user.lock} />
        </div>
      )}
      <DetailGrid
        items={[
          { label: 'Họ và tên', value: user.fullName },
          { label: 'Số điện thoại', value: user.phone || 'Chưa có' },
          { label: 'Cấp bậc', value: roleLabels[user.role] },
          { label: 'Chiết khấu', value: `${user.discountPercent}%` },
          { label: 'Đã chi', value: formatMoney(user.totalSpent) },
          { label: 'Bảo mật 2 lớp', value: user.hasTwoFactor ? 'Đã bật' : 'Chưa bật' },
          { label: 'IP gần nhất', value: user.lastIp },
          { label: 'Đăng nhập gần nhất', value: formatDateTime(user.lastLoginAt) },
          { label: 'Tham gia', value: formatDateTime(user.createdAt) },
          user.note !== '' && { label: 'Ghi chú nội bộ', isWide: true, value: user.note },
        ]}
      />
      <div className="mt-4 flex flex-wrap gap-2.5">
        <Link to={adminPaths.user(user.id)} className={buttonClass({ variant: 'strong', size: 'sm' })}>
          Xem chi tiết
        </Link>
        <UserActions user={user} />
      </div>
    </>
  )
}

export function UsersPage() {
  const list = useListParams(PAGE_SIZES)
  const excel = useExcelExport({ fileName: 'thanh-vien', sheetName: 'Thành viên', columns: sheet })
  const [openCreate, createDialog] = useDialog((_: void, props) => <CreateUserModal {...props} />)
  const userQuery: AdminUserQuery = {
    ...list.query,
    role: pickKey(roleLabels, list.get('vai-tro')),
    status: pickKey(userStatusLabels, list.get('trang-thai')),
    sort: sorts[list.get('sap-xep')]?.sort,
  }
  const query = useAdminList('users', adminService.users, userQuery)
  return (
    <>
      <AdminHeader title="Thành viên">
        <Button variant="strong" onClick={() => openCreate()}>
          <UserPlusIcon size={18} weight="bold" aria-hidden />
          Thêm thành viên
        </Button>
      </AdminHeader>
      <div className="space-y-5">
        <FilterBar
          actions={
            <>
              <RefreshButton query={query} />
              <ExcelButton
                isLoading={excel.isPending}
                disabled={!query.data?.total}
                onClick={() => excel.mutate(() => fetchAll(adminService.users, { ...userQuery, sort: undefined }))}
              />
            </>
          }
        >
          <PeriodFilter list={list} label="Ngày tham gia" />
          <FilterSelect list={list} filter="vai-tro" label="Cấp bậc" options={toOptions(roleLabels)} />
          <FilterSelect list={list} filter="trang-thai" label="Trạng thái" options={toOptions(userStatusLabels)} />
          <FilterSelect list={list} filter="sap-xep" label="Sắp xếp" emptyLabel="Mới nhất" options={toOptions(sorts)} />
        </FilterBar>
        <RecordList
          list={list}
          query={query}
          unit="thành viên"
          emptyTitle="Chưa có thành viên nào"
          search={{ filter: 'tim', placeholder: 'Tìm tên, email, SĐT, ID, IP...' }}
          renderRow={userRow}
          renderDetail={(user) => <UserDetail user={user} />}
          getLabel={(user) => `thành viên ${user.username}`}
          columns={userColumns}
          isGrouped={false}
        />
      </div>
      {createDialog}
    </>
  )
}
