import { ArrowSquareOutIcon, PaperPlaneTiltIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { buttonClass } from '@/components/ui/button-styles'
import { Skeleton } from '@/components/ui/Skeleton'
import { Spinner } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/States'
import { useConnectTelegram, useTelegram, useUnlinkTelegram } from '@/hooks/use-account'
import { IS_MOCK } from '@/lib/http'
import { toast } from '@/lib/toast'

export function TelegramPanel() {
  const connect = useConnectTelegram()
  const unlink = useUnlinkTelegram()
  const { data, isError, refetch } = useTelegram({ isWaiting: connect.data !== undefined })

  if (isError) return <ErrorState onRetry={() => void refetch()} />
  if (!data) return <Skeleton className="h-24" />

  if (data.username) {
    return (
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-surface-2 p-4">
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-[#26a5e4] text-white">
          <PaperPlaneTiltIcon size={22} weight="fill" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-ink">@{data.username}</p>
          <p className="text-sm font-normal text-ink-3">Đang nhận thông báo từ hệ thống</p>
        </div>
        <Button
          variant="outline"
          isLoading={unlink.isPending}
          onClick={() =>
            unlink.mutate(undefined, {
              onSuccess: () => {
                connect.reset()
                toast.success('Đã hủy liên kết Telegram')
              },
              onError: (error) => toast.error(error.message),
            })
          }
        >
          Hủy liên kết
        </Button>
      </div>
    )
  }

  if (connect.data) {
    return (
      <>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed font-normal marker:font-semibold marker:text-primary-ink">
          <li>Bấm nút bên dưới để mở bot trong Telegram.</li>
          <li>
            Bấm <b className="font-semibold text-ink">Start</b> trong khung chat với bot.
          </li>
          <li>Quay lại trang này, tài khoản sẽ tự liên kết.</li>
        </ol>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <a href={connect.data.url} target="_blank" rel="noreferrer" className={buttonClass({ variant: 'strong', size: 'form' })}>
            Mở Telegram
            <ArrowSquareOutIcon size={17} weight="bold" aria-hidden />
          </a>
          <span role="status" className="flex items-center gap-2 text-sm text-ink-3">
            <Spinner size={16} />
            Đang chờ bạn bấm Start
          </span>
        </div>
        {IS_MOCK && (
          <p className="mt-4 text-sm font-normal text-ink-3">Bản dùng thử chưa có bot thật, nên sẽ tự liên kết sau vài giây.</p>
        )}
      </>
    )
  }

  return (
    <Button
      variant="strong"
      size="form"
      isLoading={connect.isPending}
      onClick={() => connect.mutate(undefined, { onError: (error) => toast.error(error.message) })}
    >
      <PaperPlaneTiltIcon size={18} weight="bold" aria-hidden />
      Liên kết Telegram
    </Button>
  )
}
