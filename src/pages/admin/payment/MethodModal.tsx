import { CreditCardIcon } from '@phosphor-icons/react'
import { NumberField, SelectField, SwitchField, TextareaField, TextField } from '@/components/form/fields'
import { FormModal } from '@/components/form/FormModal'
import { banks } from '@/config/banks'
import { useAdminForm } from '@/hooks/use-admin-form'
import type { DialogProps } from '@/hooks/use-dialog'
import { validateDepositMethod } from '@/lib/admin-rules'
import { splitLines } from '@/lib/text'
import { adminService } from '@/services/admin'
import type { AdminDepositMethod, DepositMethodInput, DepositMethodType } from '@/types'

/** Giá trị trong form: gộp các ô của ngân hàng và của Binance, loại nào thì dùng ô của loại đó. */
interface FormValues extends Pick<DepositMethodInput, 'type' | 'name' | 'minAmount' | 'maxAmount' | 'isActive'> {
  /** Mỗi dòng một ý. */
  features: string
  bankBin: string
  accountNumber: string
  binanceId: string
  accountName: string
}

const typeOptions: Array<{ value: DepositMethodType; label: string }> = [
  { value: 'bank', label: 'Chuyển khoản ngân hàng' },
  { value: 'binance', label: 'Binance Pay' },
]

function toInput({ type, name, minAmount, maxAmount, isActive, features, bankBin, accountNumber, binanceId, accountName }: FormValues): DepositMethodInput {
  const bankName = banks.find((bank) => bank.bin === bankBin)?.name ?? ''
  return {
    type,
    name: name.trim(),
    minAmount,
    maxAmount,
    isActive,
    features: splitLines(features),
    account:
      type === 'bank'
        ? { type, bankBin, bankName, accountNumber: accountNumber.replace(/\s/g, ''), accountName: accountName.trim().toUpperCase() }
        : { type, binanceId: binanceId.trim(), accountName: accountName.trim() },
  }
}

function toValues(method?: AdminDepositMethod): FormValues {
  const account = method?.account
  return {
    type: method?.type ?? 'bank',
    name: method?.name ?? '',
    minAmount: method?.minAmount ?? 10_000,
    maxAmount: method?.maxAmount ?? 100_000_000,
    isActive: method?.isActive ?? true,
    features: method?.features.join('\n') ?? '',
    bankBin: account?.type === 'bank' ? account.bankBin : '',
    accountNumber: account?.type === 'bank' ? account.accountNumber : '',
    binanceId: account?.type === 'binance' ? account.binanceId : '',
    accountName: account?.accountName ?? '',
  }
}

/** Form thêm hoặc sửa một cách nạp tiền. */
export function MethodModal({ method, ...dialog }: DialogProps & { method?: AdminDepositMethod }) {
  const form = useAdminForm<FormValues>({
    initial: toValues(method),
    validate: (values) => validateDepositMethod(toInput(values)),
    send: (values) => adminService.saveDepositMethod(method?.id ?? null, toInput(values)),
    message: method ? 'Đã lưu cách nạp' : 'Đã thêm cách nạp',
    onSaved: dialog.onClose,
  })
  return (
    <FormModal {...dialog} title={method ? `Sửa ${method.name}` : 'Thêm cách nạp'} icon={CreditCardIcon} form={form}>
      {!method && <SelectField label="Loại" options={typeOptions} {...form.field('type')} />}
      {form.values.type === 'bank' ? (
        <>
          <SelectField
            label="Ngân hàng"
            placeholder="Chọn ngân hàng"
            options={banks.map(({ bin, name }) => ({ value: bin, label: name }))}
            {...form.field('bankBin')}
            onChange={(bankBin) => {
              // Chưa đặt tên riêng thì lấy luôn tên ngân hàng.
              const nameOf = (bin: string) => banks.find((bank) => bank.bin === bin)?.name ?? ''
              const { name, bankBin: previous } = form.values
              form.change({ bankBin, ...((name === '' || name === nameOf(previous)) && { name: nameOf(bankBin) }) })
            }}
          />
          <TextField label="Số tài khoản" maxLength={30} spellCheck={false} {...form.field('accountNumber')} />
        </>
      ) : (
        <TextField label="Binance ID" maxLength={30} spellCheck={false} {...form.field('binanceId')} />
      )}
      <TextField label="Tên chủ tài khoản" maxLength={60} spellCheck={false} {...form.field('accountName')} />
      <TextField label="Tên hiện cho khách" maxLength={40} {...form.field('name')} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <NumberField label="Nạp ít nhất" unit="VNĐ" {...form.field('minAmount')} />
        <NumberField label="Nạp nhiều nhất" unit="VNĐ" {...form.field('maxAmount')} />
      </div>
      <TextareaField label="Điểm nổi bật" hint="Mỗi dòng một ý, hiện trên thẻ ở trang nạp tiền." rows={2} maxLength={300} {...form.field('features')} />
      <SwitchField label="Cho khách dùng" hint="Tắt thì khách không tạo được hóa đơn mới bằng cách này." {...form.field('isActive')} />
    </FormModal>
  )
}
