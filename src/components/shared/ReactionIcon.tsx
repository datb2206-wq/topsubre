import { HeartIcon, ThumbsUpIcon } from '@phosphor-icons/react'
import { type ReactNode, useId } from 'react'
import type { Reaction } from '@/types'

const INK = '#5b3a06'
const line = { fill: 'none', stroke: INK, strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const gradients: Record<Reaction, [from: string, to: string]> = {
  like: ['#35b1ff', '#0a63e4'],
  love: ['#ff7a90', '#e51d46'],
  care: ['#ffe27a', '#ffc232'],
  haha: ['#ffe27a', '#ffc232'],
  wow: ['#ffe27a', '#ffc232'],
  sad: ['#ffe27a', '#ffc232'],
  angry: ['#f4511e', '#ffb03a'],
}

const faces: Record<Reaction, ReactNode> = {
  like: <ThumbsUpIcon x={8} y={7} size={20} weight="fill" color="#fff" />,
  love: <HeartIcon x={8} y={8.5} size={20} weight="fill" color="#fff" />,
  care: (
    <>
      <path d="M9.5 10.6q2-2.4 4 0M22.5 10.6q2-2.4 4 0" {...line} />
      <path d="M15 13.8q3 2.2 6 0" {...line} />
      <path
        d="M18 34C10.6 29.6 7.4 26.4 7.4 22.9a5.4 5.4 0 0 1 10.6-1.7 5.4 5.4 0 0 1 10.6 1.7c0 3.5-3.2 6.7-10.6 11.1z"
        fill="#f43f62"
        stroke="#fff"
        strokeWidth="1.4"
      />
      <circle cx="7.6" cy="26.4" r="3.4" fill="#ffb524" stroke="#fff" />
      <circle cx="28.4" cy="26.4" r="3.4" fill="#ffb524" stroke="#fff" />
    </>
  ),
  haha: (
    <>
      <path d="M9.5 11.5l4.5 2.6-4.5 2.6M26.5 11.5l-4.5 2.6 4.5 2.6" {...line} />
      <path d="M9.5 20h17a8.5 8.5 0 0 1-17 0z" fill={INK} />
      <path d="M13 26.4a6.8 6.8 0 0 1 10 0 8.5 8.5 0 0 1-10 0z" fill="#ff5d73" />
    </>
  ),
  wow: (
    <>
      <path d="M10.5 9.8q1.8-1.9 4-1.3M25.5 9.8q-1.8-1.9-4-1.3" {...line} />
      <ellipse cx="13" cy="15" rx="2" ry="2.6" fill={INK} />
      <ellipse cx="23" cy="15" rx="2" ry="2.6" fill={INK} />
      <ellipse cx="18" cy="24.8" rx="3.8" ry="4.8" fill={INK} />
    </>
  ),
  sad: (
    <>
      <path d="M9.8 12.4q2-2.2 4.4-2M26.2 12.4q-2-2.2-4.4-2" {...line} />
      <circle cx="13" cy="16.5" r="2" fill={INK} />
      <circle cx="23" cy="16.5" r="2" fill={INK} />
      <path d="M13.5 25.8q4.5-4.2 9 0" {...line} />
      <path d="M26 19.5c1.9 2.6 2.9 4.3 2.9 5.6a2.9 2.9 0 0 1-5.8 0c0-1.3 1-3 2.9-5.6z" fill="#3f9dff" />
    </>
  ),
  angry: (
    <>
      <path d="M9 14.4l5.8 2.6M27 14.4l-5.8 2.6" {...line} />
      <circle cx="13.4" cy="19.4" r="1.9" fill={INK} />
      <circle cx="22.6" cy="19.4" r="1.9" fill={INK} />
      <path d="M14 26.2q4-2.6 8 0" {...line} />
    </>
  ),
}

/** Biểu tượng cảm xúc tự vẽ, hiển thị giống nhau trên mọi hệ điều hành. */
export function ReactionIcon({ reaction, size = 24 }: { reaction: Reaction; size?: number }) {
  const gradientId = useId()
  const [from, to] = gradients[reaction]
  return (
    <svg viewBox="0 0 36 36" width={size} height={size} aria-hidden>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <circle cx="18" cy="18" r="17" fill={`url(#${gradientId})`} />
      {faces[reaction]}
    </svg>
  )
}
