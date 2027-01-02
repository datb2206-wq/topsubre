import { ArrowSquareOutIcon, TelegramLogoIcon } from '@phosphor-icons/react'
import { OnOffBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { buttonClass } from '@/components/ui/button-styles'
import { Skeleton } from '@/components/ui/Skeleton'
import { Spinner } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/States'
import { useConnectTelegram, useTelegram, useUnlinkTelegram } from '@/hooks/use-account'
import { IS_MOCK } from '@/lib/http'
import { toast } from '@/lib/toast'

function LinkedAccount({ username }: { username: string | null }) {
  const isLinked = username !== null
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-2 rounded-[14px] bg-fill p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
      <span
        aria-hidden
        className="grid size-[52px] place-items-center rounded-[14px] bg-blue-500/12 text-blue-600 max-sm:row-span-2 dark:text-blue-400"
      >
        <TelegramLogoIcon size={26} />
      </span>
      <div className="-mt-px">
        <p className="truncate text-[15px] leading-6 font-bold text-ink">{isLinked ? `@${username}` : 'Chưa liên kết'}</p>
        <p className="text-[13px] leading-5 font-normal text-ink-3">Tài khoản Telegram</p>
      </div>
      <div className="max-sm:col-start-2">
        <OnOffBadge isOn={isLinked}>{isLinked ? 'Đã kết nối' : 'Chưa kết nối'}</OnOffBadge>
      </div>
    </div>
  )
}

export function TelegramPanel() {
  const connect = useConnectTelegram()
  const unlink = useUnlinkTelegram()
  const { data, isError, refetch } = useTelegram({ isWaiting: connect.data !== undefined })

  function handleUnlink() {
    unlink.mutate(undefined, {
      onSuccess: () => {
        connect.reset()
        toast.success('Đã hủy liên kết Telegram')
      },
      onError: (error) => toast.error(error.message),
    })
  }

  if (isError) return <ErrorState onRetry={() => void refetch()} />
  if (!data) return <Skeleton className="h-[148px]" />

  if (data.username !== null) {
    return (
      <div className="space-y-5">
        <LinkedAccount username={data.username} />
        <Button variant="danger" size="form" isLoading={unlink.isPending} onClick={handleUnlink}>
          Hủy liên kết
        </Button>
      </div>
    )
  }

  if (connect.data) {
    return (
      <div className="space-y-5">
        <LinkedAccount username={null} />
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed font-normal marker:font-semibold marker:text-primary-ink">
          <li>Bấm nút bên dưới để mở bot trong Telegram.</li>
          <li>
            Bấm <b className="font-semibold text-ink">Start</b> trong khung chat với bot.
          </li>
          <li>Quay lại trang này, tài khoản sẽ tự liên kết.</li>
        </ol>
        <div className="flex flex-wrap items-center gap-4">
          <a href={connect.data.url} target="_blank" rel="noreferrer" className={buttonClass({ variant: 'strong', size: 'form' })}>
            Mở Telegram
            <ArrowSquareOutIcon size={16} weight="bold" aria-hidden />
          </a>
          <span role="status" className="flex items-center gap-2 text-sm text-ink-3">
            <Spinner size={16} />
            Đang chờ bạn bấm Start
          </span>
        </div>
        {IS_MOCK && (
          <p className="text-sm font-normal text-ink-3">Bản dùng thử chưa có bot thật, nên sẽ tự liên kết sau vài giây.</p>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <LinkedAccount username={null} />
      <Button
        variant="strong"
        size="form"
        isLoading={connect.isPending}
        onClick={() => connect.mutate(undefined, { onError: (error) => toast.error(error.message) })}
      >
        {!connect.isPending && <TelegramLogoIcon size={16} weight="bold" aria-hidden />}
        Liên kết Telegram
      </Button>
    </div>
  )
}
