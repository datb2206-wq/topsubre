import { WalletIcon } from '@phosphor-icons/react'
import { type SubmitEvent, useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Dialog'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { paths } from '@/config/paths'
import { useCreateDeposit } from '@/hooks/use-payments'
import { cn } from '@/lib/cn'
import { validateDepositAmount } from '@/lib/deposit-rules'
import { formatMoney, formatNumber } from '@/lib/format'
import type { DepositMethod } from '@/types'

const QUICK_AMOUNTS = [50_000, 100_000, 200_000, 500_000, 1_000_000, 2_000_000]
const AMOUNT_MAX_DIGITS = 10

interface CreateInvoiceModalProps {
  method: DepositMethod
  isOpen: boolean
  onClose: () => void
}

/** Nhập số tiền rồi tạo hóa đơn, xong thì chuyển sang trang thanh toán. */
export function CreateInvoiceModal({ method, isOpen, onClose }: CreateInvoiceModalProps) {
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
        <div className="mt-4 grid grid-cols-3 gap-2">
          {QUICK_AMOUNTS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={amount === value}
              onClick={() => {
                setAmount(value)
                createDeposit.reset()
              }}
              className={cn(
                'h-10 cursor-pointer rounded-lg border text-[13px] font-semibold tabular-nums transition-colors',
                amount === value
                  ? 'border-strong bg-strong text-white'
                  : 'border-line bg-surface text-ink-2 hover:border-primary hover:text-primary-ink',
              )}
            >
              {formatNumber(value)}
            </button>
          ))}
        </div>
      </form>
    </Modal>
  )
}
