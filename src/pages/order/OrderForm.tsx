import { type SubmitEvent, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Money } from '@/components/shared/Money'
import { Button } from '@/components/ui/Button'
import { buttonClass } from '@/components/ui/button-styles'
import { Field } from '@/components/ui/Field'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { QuickPicks } from '@/components/ui/QuickPicks'
import { paths } from '@/config/paths'
import { useAuth } from '@/hooks/use-auth'
import { useCreateOrder } from '@/hooks/use-orders'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { LIVESTREAM_MINUTES, validateLink, validateQuantity } from '@/lib/order-rules'
import { calcOrderTotal } from '@/lib/pricing'
import { splitLines } from '@/lib/text'
import type { CreateOrderInput, Reaction, ServiceCategory, ServiceServer } from '@/types'
import { OrderConfirmModal } from './OrderConfirmModal'
import { OrderSummary } from './OrderSummary'
import { ReactionPicker } from './ReactionPicker'
import { ServerPicker } from './ServerPicker'

const DEFAULT_QUANTITY = 100
const DEFAULT_MINUTES = 60
const NOTE_MAX_LENGTH = 300
const QUANTITY_MAX_DIGITS = 10
/** Chỉ hiện những mức nằm trong giới hạn của server. */
const QUICK_QUANTITIES = [100, 500, 1000, 5000, 10_000]

interface OrderFormProps {
  category: ServiceCategory
  /** Mọi server của danh mục, kể cả server đang bảo trì. */
  servers: ServiceServer[]
  server: ServiceServer
  onServerChange: (serverId: number) => void
}

export function OrderForm({ category, servers, server, onServerChange }: OrderFormProps) {
  const { user } = useAuth()
  const location = useLocation()
  const createOrder = useCreateOrder()

  const [link, setLink] = useState('')
  /** null nghĩa là khách chưa sửa, khi đó dùng số gợi ý theo từng server. */
  const [quantityText, setQuantityText] = useState<string | null>(null)
  const [commentText, setCommentText] = useState('')
  const [reaction, setReaction] = useState<Reaction>('like')
  const [minutes, setMinutes] = useState(DEFAULT_MINUTES)
  const [note, setNote] = useState('')
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)

  const isComment = category.formType === 'comment'
  const isLivestream = category.formType === 'livestream'
  const comments = isComment ? splitLines(commentText) : []
  const suggestedQuantity = Math.min(Math.max(DEFAULT_QUANTITY, server.min), server.max)
  const quantity = isComment ? comments.length : Number(quantityText ?? suggestedQuantity)

  const linkError = validateLink(link)
  const quantityError = validateQuantity(quantity, server)
  const isQuantityTouched = isComment ? commentText !== '' : quantityText !== null
  const shownQuantityError = isQuantityTouched || hasSubmitted ? quantityError : null

  const total = quantityError
    ? 0
    : calcOrderTotal({ rate: server.rate, quantity, minutes: isLivestream ? minutes : null })
  const missingAmount = user ? Math.max(0, total - user.balance) : 0
  const rangeHint = `Tối thiểu ${formatNumber(server.min)}, tối đa ${formatNumber(server.max)}`

  const input: CreateOrderInput = {
    serverId: server.id,
    link: link.trim(),
    quantity,
    note: note.trim() || undefined,
    reaction: category.formType === 'reaction' ? reaction : undefined,
    comments: isComment ? comments : undefined,
    minutes: isLivestream ? minutes : undefined,
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setHasSubmitted(true)
    if (linkError || quantityError) {
      const invalidName = linkError ? 'link' : 'quantity'
      const control = event.currentTarget.elements.namedItem(invalidName)
      if (control instanceof HTMLElement) control.focus()
      return
    }
    createOrder.reset()
    setIsConfirming(true)
  }

  function closeConfirm() {
    if (createOrder.isPending) return
    setIsConfirming(false)
    if (!createOrder.isSuccess) return
    setLink('')
    setQuantityText(null)
    setCommentText('')
    setNote('')
    setHasSubmitted(false)
  }

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Field label="Nhập ID hoặc link" error={hasSubmitted ? linkError : null}>
          {(control) => (
            <Input
              {...control}
              name="link"
              value={link}
              onChange={(event) => setLink(event.target.value)}
              placeholder={category.linkPlaceholder}
              autoComplete="off"
              spellCheck={false}
            />
          )}
        </Field>

        <ServerPicker servers={servers} value={server.id} onChange={onServerChange} isPerMinute={isLivestream} />

        {category.formType === 'reaction' && <ReactionPicker value={reaction} onChange={setReaction} />}

        {isComment ? (
          <Field
            label={`Nội dung bình luận (${formatNumber(comments.length)})`}
            error={shownQuantityError}
            hint={`Mỗi dòng là một bình luận. ${rangeHint}.`}
          >
            {(control) => (
              <Textarea
                {...control}
                name="quantity"
                rows={6}
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                placeholder={'Bình luận thứ nhất\nBình luận thứ hai'}
              />
            )}
          </Field>
        ) : (
          <Field label={isLivestream ? 'Số mắt' : 'Số lượng'} error={shownQuantityError} hint={rangeHint}>
            {(control) => (
              <>
                <Input
                  {...control}
                  name="quantity"
                  inputMode="numeric"
                  maxLength={QUANTITY_MAX_DIGITS}
                  value={quantityText ?? String(suggestedQuantity)}
                  onChange={(event) => setQuantityText(event.target.value.replace(/\D/g, ''))}
                  autoComplete="off"
                />
                <QuickPicks
                  label="Chọn nhanh số lượng"
                  values={QUICK_QUANTITIES.filter((value) => value >= server.min && value <= server.max)}
                  current={quantity}
                  onPick={(value) => setQuantityText(String(value))}
                  className="mt-2.5 grid-cols-3 sm:grid-cols-5"
                />
              </>
            )}
          </Field>
        )}

        {isLivestream && (
          <Field label="Thời gian xem">
            {(control) => (
              <Select {...control} value={minutes} onChange={(event) => setMinutes(Number(event.target.value))}>
                {LIVESTREAM_MINUTES.map((value) => (
                  <option key={value} value={value}>
                    {value} phút
                  </option>
                ))}
              </Select>
            )}
          </Field>
        )}

        <Field label="Ghi chú (nếu cần)">
          {(control) => (
            <Textarea
              {...control}
              value={note}
              maxLength={NOTE_MAX_LENGTH}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Nhập ghi chú nếu cần"
            />
          )}
        </Field>

        <OrderSummary quantity={quantity} rate={server.rate} minutes={isLivestream ? minutes : null} total={total} />

        {missingAmount > 0 && (
          <p role="alert" className="rounded-md bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            Số dư không đủ, cần nạp thêm <Money value={missingAmount} />.{' '}
            <Link to={paths.deposit} className="font-semibold underline underline-offset-2">
              Nạp tiền ngay
            </Link>
          </p>
        )}

        {user ? (
          <Button type="submit" size="lg" block disabled={missingAmount > 0} className={cn(missingAmount === 0 && 'relative shine overflow-hidden')}>
            Tạo đơn hàng
          </Button>
        ) : (
          <Link to={paths.login} state={{ from: location.pathname + location.search }} className={buttonClass({ size: 'lg', block: true })}>
            Đăng nhập để mua
          </Link>
        )}
      </form>

      <OrderConfirmModal
        isOpen={isConfirming}
        onClose={closeConfirm}
        // Lỡ đóng hộp thoại khi đang chờ thì mở lại, vì khách cần biết tiền đã trừ hay chưa.
        onConfirm={() => createOrder.mutate(input, { onSettled: () => setIsConfirming(true) })}
        input={input}
        server={server}
        total={total}
        request={createOrder}
      />
    </>
  )
}
