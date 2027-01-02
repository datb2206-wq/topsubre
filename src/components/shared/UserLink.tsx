import { UserIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { adminPaths } from '@/config/paths'

/** Tên khách, bấm vào để mở trang quản lý của khách đó. */
export function UserLink({ id, username }: { id: number; username: string }) {
  return (
    <Link to={adminPaths.user(id)} className="inline-flex items-center gap-1 font-semibold whitespace-nowrap text-primary-ink hover:underline">
      <UserIcon size={13} weight="bold" aria-hidden />
      {username}
    </Link>
  )
}
