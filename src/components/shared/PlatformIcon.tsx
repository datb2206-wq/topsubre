import {
  GlobeIcon,
  type Icon,
  InstagramLogoIcon,
  TelegramLogoIcon,
  ThreadsLogoIcon,
  TiktokLogoIcon,
  XLogoIcon,
} from '@phosphor-icons/react'
import { type ComponentType, useId } from 'react'

/*
 * Icon của từng nền tảng, vẽ trên khung 24 x 24.
 * Icon dạng ô vuông chừa lề 2 đơn vị để trông to bằng các icon có hình dáng riêng.
 */

const tile = { x: 2, y: 2, width: 20, height: 20, rx: 4.5 }
/** Viền trắng mờ giúp ô đen không chìm vào nền ở giao diện tối. */
const blackTile = { ...tile, fill: '#121212', stroke: '#fff', strokeOpacity: 0.2, strokeWidth: 0.6 }

function BlackTile({ icon: LogoIcon }: { icon: Icon }) {
  return (
    <>
      <rect {...blackTile} />
      <LogoIcon x={5} y={5} size={14} color="#fff" weight="bold" />
    </>
  )
}

function Facebook() {
  return (
    <>
      <circle cx="12" cy="12" r="10.2" fill="#1877f2" />
      <path
        d="M16.6 14.9l.45-2.95h-2.83v-1.9c0-.8.4-1.6 1.66-1.6h1.29V5.94s-1.17-.2-2.28-.2c-2.33 0-3.86 1.42-3.86 3.97v2.24H8.44v2.95h2.59v7.2a10.3 10.3 0 0 0 3.19 0v-7.2z"
        fill="#fff"
      />
    </>
  )
}

function Tiktok() {
  return (
    <>
      <rect {...blackTile} />
      <TiktokLogoIcon x={4.9} y={5} size={13} color="#25f4ee" weight="fill" />
      <TiktokLogoIcon x={6.1} y={6} size={13} color="#fe2c55" weight="fill" />
      <TiktokLogoIcon x={5.5} y={5.5} size={13} color="#fff" weight="fill" />
    </>
  )
}

function Instagram() {
  const gradientId = useId()
  return (
    <>
      <defs>
        <linearGradient id={gradientId} x1="0.2" y1="1" x2="0.75" y2="0">
          <stop offset="0" stopColor="#ffd55f" />
          <stop offset="0.3" stopColor="#fb6a2c" />
          <stop offset="0.6" stopColor="#dc2a7b" />
          <stop offset="1" stopColor="#6a3cdb" />
        </linearGradient>
      </defs>
      <rect {...tile} fill={`url(#${gradientId})`} />
      <InstagramLogoIcon x={3.75} y={3.75} size={16.5} color="#fff" weight="bold" />
    </>
  )
}

function Youtube() {
  return (
    <>
      <rect x="1" y="4.2" width="22" height="15.6" rx="4.6" fill="#ff0033" />
      <path d="M9.9 8.6v6.8l6-3.4z" fill="#fff" />
    </>
  )
}

function Telegram() {
  return (
    <>
      <circle cx="12" cy="12" r="10.2" fill="#26a5e4" />
      <TelegramLogoIcon x={5} y={5.4} size={13} color="#fff" weight="fill" />
    </>
  )
}

function Shopee() {
  return (
    <>
      <path d="M3.6 9h16.8v11.4a1 1 0 0 1-1 1H4.6a1 1 0 0 1-1-1z" fill="#46d3ea" />
      <rect x="6" y="12.2" width="6.2" height="5.2" rx="0.6" fill="#c9f4fb" />
      <path d="M14.2 21.4v-8.6a.6.6 0 0 1 .6-.6h3.2a.6.6 0 0 1 .6.6v8.6z" fill="#0b8fa8" />
      <path
        d="M3.2 2.6h17.6a1 1 0 0 1 .98.8L22.5 8.2a2.1 2.1 0 0 1-4.2.3 2.1 2.1 0 0 1-4.2 0 2.1 2.1 0 0 1-4.2 0 2.1 2.1 0 0 1-4.2 0 2.1 2.1 0 0 1-4.2-.3l.72-4.8a1 1 0 0 1 .98-.8z"
        fill="#ee3a24"
      />
    </>
  )
}

function Lazada() {
  return (
    <>
      <path
        d="M1.9 2.7h2.7a1.2 1.2 0 0 1 1.17.93L6.2 5.5h15.3a.9.9 0 0 1 .87 1.13l-2.05 7.8a1.5 1.5 0 0 1-1.45 1.12H8.6l.35 1.45h10.2a.9.9 0 0 1 0 1.8H8.3a1.2 1.2 0 0 1-1.17-.92L3.9 4.5h-2a.9.9 0 0 1 0-1.8z"
        fill="#009688"
      />
      <circle cx="9.7" cy="20.9" r="1.7" fill="#37474f" />
      <circle cx="17.6" cy="20.9" r="1.7" fill="#37474f" />
    </>
  )
}

function TrafficWeb() {
  return (
    <>
      <circle cx="10.8" cy="10.8" r="9.6" fill="#7cc7fb" />
      <g fill="none" stroke="#5a55b8" strokeWidth="1.3">
        <circle cx="10.8" cy="10.8" r="9.6" />
        <ellipse cx="10.8" cy="10.8" rx="4.3" ry="9.6" />
        <path d="M10.8 1.2v19.2M1.2 10.8h19.2M2.7 5.8h16.2M2.7 15.8h16.2" />
      </g>
      <path
        d="M12.2 11.4l11 4.3-4.3 1.9 3.3 4.1-1.9 1.5-3.3-4.2-2.8 3.2z"
        fill="#fff4e3"
        stroke="#5a55b8"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </>
  )
}

function GoogleMap() {
  return (
    <>
      <path d="M5.5 14.5h13L22 22.2H2z" fill="#6cb33f" />
      <path
        d="M12 1a6.9 6.9 0 0 0-6.9 6.9C5.1 13.2 12 19.7 12 19.7s6.9-6.5 6.9-11.8A6.9 6.9 0 0 0 12 1z"
        fill="#f4431f"
      />
      <circle cx="12" cy="7.9" r="3" fill="#fff" />
    </>
  )
}

function Kwai() {
  return (
    <>
      <path
        d="M4.3 5.9a2 2 0 0 1 1.9-1.4h2.5a2 2 0 0 1 2 2v.7h2.6v-.7a2 2 0 0 1 2-2h2.5a2 2 0 0 1 1.9 1.4l3 8.8H1.3z"
        fill="#8d17c4"
      />
      <rect x="9.5" y="10.5" width="5" height="4.5" fill="#6c0f9b" />
      <circle cx="6" cy="14.8" r="5.3" fill="#a92ee0" />
      <circle cx="18" cy="14.8" r="5.3" fill="#a92ee0" />
      <circle cx="6" cy="14.8" r="3.2" fill="#bdf0fb" />
      <circle cx="18" cy="14.8" r="3.2" fill="#bdf0fb" />
    </>
  )
}

function Soundcloud() {
  return (
    <g fill="#ff8500">
      <path d="M12.3 6.3a5.9 5.9 0 0 1 7.5 4.4 3.75 3.75 0 1 1 .45 7.47H12.3z" />
      <rect x="0.3" y="12.7" width="1.5" height="4.9" rx="0.7" />
      <rect x="2.7" y="10.7" width="1.5" height="7.47" rx="0.7" />
      <rect x="5.1" y="11.6" width="1.5" height="6.57" rx="0.7" />
      <rect x="7.5" y="8.7" width="1.5" height="9.47" rx="0.7" />
      <rect x="9.9" y="7.2" width="1.5" height="10.97" rx="0.7" />
    </g>
  )
}

/** Dành cho nền tảng thêm từ admin mà chưa có icon riêng. */
function UnknownPlatform() {
  return (
    <>
      <rect {...tile} fill="#8481ff" />
      <GlobeIcon x={5} y={5} size={14} color="#fff" weight="bold" />
    </>
  )
}

/** Theo slug của nền tảng. Thêm nền tảng mới thì vẽ icon rồi khai báo ở đây. */
const platformLogos: Record<string, ComponentType> = {
  facebook: Facebook,
  tiktok: Tiktok,
  instagram: Instagram,
  youtube: Youtube,
  telegram: Telegram,
  twitter: () => <BlackTile icon={XLogoIcon} />,
  shopee: Shopee,
  lazada: Lazada,
  threads: () => <BlackTile icon={ThreadsLogoIcon} />,
  'traffic-web': TrafficWeb,
  'google-map': GoogleMap,
  kwai: Kwai,
  soundcloud: Soundcloud,
}

/** `size` là cạnh của icon dạng ô vuông. Icon có hình rộng hơn được tràn ra ngoài một chút. */
export function PlatformIcon({ slug, size }: { slug: string; size: number }) {
  const PlatformLogo = platformLogos[slug] ?? UnknownPlatform
  return (
    <svg aria-hidden width={size} height={size} viewBox="2 2 20 20" className="shrink-0 overflow-visible">
      <PlatformLogo />
    </svg>
  )
}
