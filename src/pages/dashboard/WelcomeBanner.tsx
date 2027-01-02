import { useAuth } from '@/hooks/use-auth'
import { useSite } from '@/hooks/use-site'
import { cn } from '@/lib/cn'
import { HeroArt } from './HeroArt'

export function WelcomeBanner() {
  const { user, isPending } = useAuth()
  const { groupUrl } = useSite()
  return (
    <section className="grid grid-cols-1 rounded-lg bg-primary/20 p-6 shadow-sm md:grid-cols-6 dark:bg-primary/15">
      <div className="flex min-w-0 flex-col items-start md:col-span-4">
        {/* Chưa biết có đăng nhập hay không thì chừa chỗ, để câu chào không bị đổi giữa chừng. */}
        <h2 className={cn('mb-2 text-2xl font-bold text-ink', isPending && 'invisible')}>
          {user ? (
            <>
              Chào mừng <span className="text-[#008000] dark:text-green-400">{user.username}</span> đã đăng nhập hệ thống
            </>
          ) : (
            'Chào mừng bạn đến với hệ thống'
          )}
        </h2>
        <p className="mb-6 max-w-96 text-base text-ink-2">
          Bấm vào tham gia nhóm bên dưới để nhận cập nhật và thông báo mới nhất từ hệ thống!
        </p>
        <a
          href={groupUrl}
          target="_blank"
          rel="noreferrer"
          className="relative mt-auto inline-flex h-[42px] shine items-center overflow-hidden rounded-full bg-primary px-5 text-base font-semibold tracking-wide whitespace-nowrap text-white transition-colors duration-300 hover:bg-primary-hover max-[359px]:text-sm"
        >
          Tham gia nhóm thông báo
        </a>
      </div>
      <HeroArt className="w-full self-start max-md:mx-auto max-md:mt-4 max-md:max-w-96 md:col-span-2" />
    </section>
  )
}
