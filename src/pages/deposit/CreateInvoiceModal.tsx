import { GiftIcon, WalletIcon } from '@phosphor-icons/react'
import { Fragment, type SubmitEvent, useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Dialog'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { QuickPicks } from '@/components/ui/QuickPicks'
import { paths } from '@/config/paths'
import { useCreateDeposit } from '@/hooks/use-payments'
import { calcDepositBonus, validateDepositAmount } from '@/lib/deposit-rules'
import { formatMoney, formatNumber } from '@/lib/format'
import type { DepositMethod, DepositPromotion } from '@/types'

const QUICK_AMOUNTS = [50_000, 100_000, 200_000, 500_000, 1_000_000, 2_000_000]
const AMOUNT_MAX_DIGITS = 10

/** Các mốc khuyến mãi đang chạy. Số tiền đạt mốc thì báo luôn tổng sẽ nhận. */
function PromotionNote({ amount, promotions }: { amount: number; promotions: DepositPromotion[] }) {
  const bonus = calcDepositBonus(amount, promotions)
  // Số tiền không bị xuống dòng ngay trước chữ VNĐ.
  const money = (value: number) => <span className="whitespace-nowrap">{formatMoney(value)}</span>
  return (
    <p className="mt-4 flex gap-2.5 rounded-lg bg-emerald-500/10 px-4 py-3 text-sm leading-relaxed text-emerald-800 dark:text-emerald-300">
      <GiftIcon size={20} weight="duotone" aria-hidden className="mt-px shrink-0" />
      <span aria-live="polite">
        {bonus > 0 ? (
          <>
            Được tặng {money(bonus)}, tài khoản nhận {money(amount + bonus)}.
          </>
        ) : (
          <>
            Khuyến mãi:{' '}
            {promotions.map(({ minAmount, percent }, index) => (
              <Fragment key={minAmount}>
                {index > 0 && ', '}từ {money(minAmount)} tặng {percent}%
              </Fragment>
            ))}
            .
          </>
        )}
      </span>
    </p>
  )
}

interface CreateInvoiceModalProps {
  method: DepositMethod
  promotions: DepositPromotion[]
  isOpen: boolean
  onClose: () => void
}

/** Nhập số tiền rồi tạo hóa đơn, xong thì chuyển sang trang thanh toán. */
export function CreateInvoiceModal({ method, promotions, isOpen, onClose }: CreateInvoiceModalProps) {
  const navigate = useNavigate()
  const createDeposit = useCreateDeposit()
  const formId = useId()
  const [amount, setAmount] = useState(0)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const amountError = validateDepositAmount(amount, method)
  const range = `Từ ${formatMoney(method.minAmount)} đến ${formatMoney(method.maxAmount)}.`

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setHasSubmitted(true)
    if (amountError) return
    createDeposit.mutate({ methodId: method.id, amount }, { onSuccess: (invoice) => navigate(paths.invoice(invoice.code)) })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Nạp tiền qua ${method.name}`}
      icon={WalletIcon}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" form={formId} variant="strong" isLoading={createDeposit.isPending}>
            Tạo hóa đơn
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} noValidate>
        <Field
          label="Số tiền muốn nạp (VNĐ)"
          error={(hasSubmitted ? amountError : null) ?? createDeposit.error?.message}
          hint={method.type === 'binance' ? `${range} Số USDT cần gửi được tính khi tạo hóa đơn.` : range}
        >
          {(control) => (
            <Input
              {...control}
              inputMode="numeric"
              value={amount === 0 ? '' : formatNumber(amount)}
              onChange={(event) => {
                setAmount(Number(event.target.value.replace(/\D/g, '').slice(0, AMOUNT_MAX_DIGITS)))
                createDeposit.reset()
              }}
              placeholder="Ví dụ: 100.000"
              autoComplete="off"
            />
          )}
        </Field>
        <QuickPicks
          label="Chọn nhanh số tiền"
          values={QUICK_AMOUNTS}
          current={amount}
          onPick={(value) => {
            setAmount(value)
            createDeposit.reset()
          }}
          className="mt-4 grid-cols-3"
        />
        {promotions.length > 0 && <PromotionNote amount={amount} promotions={promotions} />}
      </form>
    </Modal>
  )
}
