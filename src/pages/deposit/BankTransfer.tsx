import { BankIcon, InfoIcon, QrCodeIcon } from '@phosphor-icons/react'
import { QRCodeSVG } from 'qrcode.react'
import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { CopyButton } from '@/components/ui/CopyButton'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/States'
import { site } from '@/config/site'
import { cn } from '@/lib/cn'
import { formatMoney, formatNumber } from '@/lib/format'
import { buildVietQr } from '@/lib/vietqr'
import type { DepositInfo } from '@/types'

const QUICK_AMOUNTS = [50_000, 100_000, 200_000, 500_000, 1_000_000, 2_000_000]

function TransferRow({ label, value, copyLabel }: { label: string; value: string; copyLabel?: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line/70 py-3">
      <dt className="text-sm text-ink-3">{label}</dt>
      <dd className="flex min-w-0 items-center gap-2.5 text-right text-[15px] font-semibold text-ink">
        <span className="break-words">{value}</span>
        {copyLabel && <CopyButton value={value} label={copyLabel} />}
      </dd>
    </div>
  )
}

export function BankTransfer({ info }: { info: DepositInfo }) {
  const [accountId, setAccountId] = useState(info.accounts[0]?.id)
  const [amount, setAmount] = useState(0)
  const account = info.accounts.find((item) => item.id === accountId)

  if (!account) return <EmptyState icon={BankIcon} title="Chưa có tài khoản ngân hàng nhận tiền" />

  const isBelowMin = amount > 0 && amount < info.minAmount
  const qrValue = buildVietQr({
    bankBin: account.bankBin,
    accountNumber: account.accountNumber,
    amount: isBelowMin ? 0 : amount,
    content: info.transferContent,
  })

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <Card title="Chuyển khoản ngân hàng" icon={BankIcon} bodyClassName="p-4 sm:p-6">
        <div role="group" aria-label="Chọn ngân hàng" className="mb-6 flex flex-wrap gap-2.5">
          {info.accounts.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === account.id}
              onClick={() => setAccountId(item.id)}
              className={cn(
                'flex h-11 cursor-pointer items-center gap-2 rounded-lg border px-4 text-sm font-semibold transition-colors',
                item.id === account.id
                  ? 'border-primary bg-primary/10 text-primary-ink'
                  : 'border-line bg-surface text-ink-2 hover:border-primary/50',
              )}
            >
              <BankIcon size={18} weight="duotone" aria-hidden />
              {item.bankName}
            </button>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-[auto_minmax(0,1fr)] md:gap-8">
          <figure className="mx-auto w-[236px] text-center">
            <div className="rounded-2xl border border-line bg-white p-4 shadow-sm">
              <QRCodeSVG value={qrValue} size={202} level="M" title="Mã QR chuyển khoản" className="mx-auto block" />
            </div>
            <figcaption className="mt-3 flex items-center justify-center gap-1.5 text-[13px] text-ink-3">
              <QrCodeIcon size={17} aria-hidden />
              Quét bằng app ngân hàng
            </figcaption>
          </figure>

          <div>
            <dl>
              <TransferRow label="Ngân hàng" value={account.bankName} />
              <TransferRow label="Chủ tài khoản" value={account.accountName} />
              <TransferRow label="Số tài khoản" value={account.accountNumber} copyLabel="số tài khoản" />
              {amount > 0 && !isBelowMin && <TransferRow label="Số tiền" value={formatMoney(amount)} />}
            </dl>
            <div className="mt-4 rounded-lg border border-dashed border-primary bg-primary/10 p-4">
              <p className="text-sm text-ink-2">Nội dung chuyển khoản (bắt buộc)</p>
              <div className="mt-1.5 flex items-center justify-between gap-3">
                <span className="text-xl font-bold tracking-wide text-primary-ink">{info.transferContent}</span>
                <CopyButton value={info.transferContent} label="nội dung chuyển khoản" hasText className="h-9 bg-primary! px-3.5 text-white hover:bg-primary-hover!" />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-line/70 pt-5">
          <Field
            label="Số tiền muốn nạp"
            error={isBelowMin ? `Tối thiểu ${formatMoney(info.minAmount)}` : null}
            hint="Nhập số tiền để mã QR điền sẵn khi quét. Có thể bỏ trống."
          >
            {(control) => (
              <Input
                {...control}
                inputMode="numeric"
                value={amount === 0 ? '' : formatNumber(amount)}
                onChange={(event) => setAmount(Number(event.target.value.replace(/\D/g, '').slice(0, 10)))}
                placeholder="Ví dụ: 100.000"
                autoComplete="off"
              />
            )}
          </Field>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {QUICK_AMOUNTS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={amount === value}
                onClick={() => setAmount(value)}
                className={cn(
                  'h-10 cursor-pointer rounded-lg border text-[13px] font-semibold transition-colors',
                  amount === value
                    ? 'border-primary bg-primary text-white'
                    : 'border-line bg-surface text-ink-2 hover:border-primary hover:text-primary-ink',
                )}
              >
                {formatNumber(value)}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card title="Lưu ý khi nạp tiền" icon={InfoIcon} bodyClassName="p-5">
        <ol className="list-decimal space-y-3 pl-5 text-sm leading-relaxed marker:font-bold marker:text-primary-ink">
          <li>Số tiền nạp tối thiểu là {formatMoney(info.minAmount)}.</li>
          {info.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ol>
        <a
          href={site.supportUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-block text-sm font-semibold text-primary-ink underline underline-offset-2"
        >
          Liên hệ hỗ trợ
        </a>
      </Card>
    </div>
  )
}
