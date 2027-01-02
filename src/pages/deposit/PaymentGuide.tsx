import { QrCodeIcon } from '@phosphor-icons/react'
import { QRCodeSVG } from 'qrcode.react'
import { CopyButton } from '@/components/ui/CopyButton'
import { formatMoney } from '@/lib/format'
import { buildVietQr } from '@/lib/vietqr'
import type { DepositInvoice } from '@/types'

interface PaymentRowProps {
  label: string
  value: string
  /** Giá trị đưa vào bộ nhớ tạm khi khác với chữ đang hiện, ví dụ số tiền không có dấu chấm. */
  copyValue?: string
  copyLabel?: string
}

function PaymentRow({ label, value, copyValue = value, copyLabel }: PaymentRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line py-3">
      <dt className="shrink-0 text-sm font-normal text-ink-3">{label}</dt>
      <dd className="flex min-w-0 items-center gap-2.5 text-right text-[15px] font-semibold text-ink tabular-nums">
        <span className="min-w-0 break-words">{value}</span>
        {copyLabel && <CopyButton value={copyValue} label={copyLabel} />}
      </dd>
    </div>
  )
}

/** Nội dung chuyển khoản là thứ dễ quên nhất nên được làm nổi bật. */
function TransferCode({ label, code }: { label: string; code: string }) {
  return (
    <div className="mt-4 rounded-lg border border-dashed border-primary bg-primary/10 p-4">
      <p className="text-sm text-ink-2">{label}</p>
      <div className="mt-1.5 flex items-center justify-between gap-3">
        <span className="text-xl font-bold tracking-wide text-primary-ink">{code}</span>
        <CopyButton value={code} label="nội dung" hasText />
      </div>
    </div>
  )
}

/** Thông tin để khách chuyển tiền cho một hóa đơn đang chờ. */
export function PaymentGuide({ invoice }: { invoice: DepositInvoice }) {
  const { payment, amount, bonus, code } = invoice
  const bonusRow = bonus > 0 && <PaymentRow label="Khuyến mãi" value={`+${formatMoney(bonus)}`} />

  if (payment.type === 'binance') {
    return (
      <>
        <ol className="mb-4 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed font-normal marker:font-semibold marker:text-primary-ink">
          <li>Mở app Binance, chọn Pay rồi chọn Gửi.</li>
          <li>Nhập Binance ID và đúng số USDT bên dưới.</li>
          <li>Dán mã hóa đơn vào ô ghi chú trước khi xác nhận.</li>
        </ol>
        <dl>
          <PaymentRow label="Binance ID" value={payment.binanceId} copyLabel="Binance ID" />
          <PaymentRow label="Người nhận" value={payment.accountName} />
          <PaymentRow
            label="Số tiền gửi"
            value={`${payment.amountUsdt} USDT`}
            copyValue={String(payment.amountUsdt)}
            copyLabel="số USDT"
          />
          <PaymentRow label="Tương đương" value={formatMoney(amount)} />
          {bonusRow}
        </dl>
        <TransferCode label="Ghi chú khi gửi (bắt buộc)" code={code} />
      </>
    )
  }

  const { bankBin, accountNumber } = payment
  return (
    // Khung đủ rộng thì mã QR nằm bên trái, hẹp hơn thì nằm trên để số tài khoản không bị bẻ dòng.
    <div className="grid grid-cols-1 gap-6 @xl/guide:grid-cols-[auto_minmax(0,1fr)] @xl/guide:gap-8">
      <figure className="mx-auto w-[236px] text-center">
        <div className="rounded-2xl border border-line bg-white p-4 shadow-sm">
          <QRCodeSVG
            value={buildVietQr({ bankBin, accountNumber, amount, content: code })}
            size={202}
            level="M"
            title="Mã QR chuyển khoản"
            className="mx-auto block"
          />
        </div>
        <figcaption className="mt-3 flex items-center justify-center gap-1.5 text-[13px] text-ink-3">
          <QrCodeIcon size={17} aria-hidden />
          Quét bằng app ngân hàng
        </figcaption>
      </figure>
      <div>
        <dl>
          <PaymentRow label="Ngân hàng" value={payment.bankName} />
          <PaymentRow label="Chủ tài khoản" value={payment.accountName} />
          <PaymentRow label="Số tài khoản" value={accountNumber} copyLabel="số tài khoản" />
          <PaymentRow label="Số tiền" value={formatMoney(amount)} copyValue={String(amount)} copyLabel="số tiền" />
          {bonusRow}
        </dl>
        <TransferCode label="Nội dung chuyển khoản (bắt buộc)" code={code} />
      </div>
    </div>
  )
}
