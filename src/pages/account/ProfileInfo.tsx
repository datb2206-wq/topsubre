import { PencilSimpleIcon } from '@phosphor-icons/react'
import { type SubmitEvent, useState } from 'react'
import { DetailList } from '@/components/shared/DetailList'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { useUpdateProfile } from '@/hooks/use-account'
import { validatePhone } from '@/lib/account-rules'
import { roleLabels } from '@/config/labels'
import { formatDate, formatDateTime } from '@/lib/format'
import { toast } from '@/lib/toast'
import type { User } from '@/types'

const NAME_MAX_LENGTH = 60

function ProfileForm({ user, onClose }: { user: User; onClose: () => void }) {
  const updateProfile = useUpdateProfile()
  const [fullName, setFullName] = useState(user.fullName)
  const [phone, setPhone] = useState(user.phone)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const nameError = fullName.trim() === '' ? 'Vui lòng nhập họ và tên' : null
  const phoneError = validatePhone(phone)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setHasSubmitted(true)
    if (nameError || phoneError) return
    updateProfile.mutate(
      { fullName: fullName.trim(), phone: phone.trim() },
      {
        onSuccess: () => {
          toast.success('Đã lưu hồ sơ')
          onClose()
        },
        onError: (error) => toast.error(error.message),
      },
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 text-sm">
      <Field label="Họ và tên" error={hasSubmitted ? nameError : null}>
        {(control) => (
          <Input
            {...control}
            value={fullName}
            maxLength={NAME_MAX_LENGTH}
            onChange={(event) => setFullName(event.target.value)}
            autoComplete="name"
          />
        )}
      </Field>
      <Field label="Số điện thoại" error={hasSubmitted ? phoneError : null}>
        {(control) => (
          <Input
            {...control}
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="Có thể bỏ trống"
            autoComplete="tel"
          />
        )}
      </Field>
      <div className="flex gap-2.5">
        <Button type="submit" variant="strong" size="form" isLoading={updateProfile.isPending}>
          Lưu thay đổi
        </Button>
        <Button variant="outline" size="form" onClick={onClose} disabled={updateProfile.isPending}>
          Hủy
        </Button>
      </div>
    </form>
  )
}

/** Thông tin cơ bản, bấm Chỉnh sửa để đổi họ tên và số điện thoại. */
export function ProfileInfo({ user }: { user: User }) {
  const [isEditing, setIsEditing] = useState(false)
  if (isEditing) return <ProfileForm user={user} onClose={() => setIsEditing(false)} />
  return (
    <>
      <DetailList
        items={[
          { label: 'Mã tài khoản', value: String(user.id) },
          { label: 'Tên tài khoản', value: user.username },
          { label: 'Họ và tên', value: user.fullName },
          { label: 'Email', value: user.email },
          { label: 'Số điện thoại', value: user.phone || 'Chưa cập nhật' },
          { label: 'Cấp bậc', value: roleLabels[user.role] },
          user.discountPercent > 0 && { label: 'Chiết khấu', value: `Giảm ${user.discountPercent}% mọi dịch vụ` },
          { label: 'Ngày tham gia', value: formatDate(user.createdAt) },
          { label: 'Đăng nhập gần nhất', value: formatDateTime(user.lastLoginAt) },
        ]}
      />
      <Button variant="strong" size="form" onClick={() => setIsEditing(true)} className="mt-5">
        <PencilSimpleIcon size={16} weight="bold" aria-hidden />
        Chỉnh sửa
      </Button>
    </>
  )
}
