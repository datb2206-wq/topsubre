import { ProhibitIcon } from '@phosphor-icons/react'
import { SelectField, TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { useAdminForm } from '@/hooks/use-admin-form'
import type { DialogProps } from '@/hooks/use-dialog'
import { validateIp, validateRequired } from '@/lib/admin-rules'
import { adminService } from '@/services/admin'
import type { BlockIpInput } from '@/types'
import { lockHours } from '../users/lock-hours'

/** Phần điền sẵn khi chặn một địa chỉ có trong danh sách nhập sai mật khẩu. */
export type BlockPreset = Pick<BlockIpInput, 'ip' | 'reason'>

export function BlockIpModal({ preset, ...dialog }: DialogProps & { preset: BlockPreset }) {
  const form = useAdminForm<BlockIpInput>({
    initial: { ...preset, hours: null },
    validate: ({ ip, reason }) => ({ ip: validateIp(ip.trim()), reason: validateRequired(reason, 'lý do') }),
    send: (values) => adminService.blockIp({ ...values, ip: values.ip.trim() }),
    message: 'Đã chặn địa chỉ IP',
    onSaved: dialog.onClose,
  })
  return (
    <FormModal {...dialog} title="Chặn địa chỉ IP" icon={ProhibitIcon} submitLabel="Chặn" form={form}>
      <p className="leading-relaxed">
        Người dùng địa chỉ này không đăng nhập, đăng ký hay gọi API được nữa. Nhiều người dùng chung một mạng có thể có cùng địa chỉ, nên chặn có thời hạn thì an
        toàn hơn.
      </p>
      <TextField label="Địa chỉ IP" placeholder="Ví dụ: 203.0.113.86" spellCheck={false} {...form.field('ip')} />
      <SelectField label="Chặn trong" options={lockHours} {...form.field('hours')} />
      <TextField label="Lý do" hint="Chỉ quản trị viên thấy." maxLength={200} {...form.field('reason')} />
    </FormModal>
  )
}
