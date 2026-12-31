import { PencilSimpleIcon, UserIcon } from '@phosphor-icons/react'
import { type SubmitEvent, useState } from 'react'
import { DetailList } from '@/components/shared/DetailList'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { useUpdateProfile } from '@/hooks/use-account'
import { validatePhone } from '@/lib/account-rules'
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
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
        <Button type="submit" isLoading={updateProfile.isPending}>
          Lưu thay đổi
        </Button>
        <Button variant="outline" onClick={onClose} disabled={updateProfile.isPending}>
          Hủy
        </Button>
      </div>
    </form>
  )
}

/** Thông tin cơ bản, bấm Chỉnh sửa để đổi họ tên và số điện thoại. */
export function ProfileInfo({ user }: { user: User }) {
  const [isEditing, setIsEditing] = useState(false)
  return (
    <Card
      title="Thông tin cơ bản"
      icon={UserIcon}
      extra={
        !isEditing && (
          <Button variant="soft" size="sm" onClick={() => setIsEditing(true)}>
            <PencilSimpleIcon size={15} weight="bold" aria-hidden />
            Chỉnh sửa
          </Button>
        )
      }
      bodyClassName="p-5"
    >
      {isEditing ? (
        <ProfileForm user={user} onClose={() => setIsEditing(false)} />
      ) : (
        <DetailList
          items={[
            { label: 'Mã tài khoản', value: String(user.id) },
            { label: 'Tên tài khoản', value: user.username },
            { label: 'Họ và tên', value: user.fullName },
            { label: 'Email', value: user.email },
            { label: 'Số điện thoại', value: user.phone || 'Chưa cập nhật' },
            { label: 'Ngày tham gia', value: formatDate(user.createdAt) },
            { label: 'Đăng nhập gần nhất', value: formatDateTime(user.lastLoginAt) },
          ]}
        />
      )}
    </Card>
  )
}
