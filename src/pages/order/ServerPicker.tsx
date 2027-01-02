import { UnitPrice } from '@/components/shared/Money'
import { serverStatusLabels } from '@/config/labels'
import { cn } from '@/lib/cn'
import type { ServiceServer } from '@/types'

interface ServerPickerProps {
  servers: ServiceServer[]
  value: number
  onChange: (serverId: number) => void
  /** Giá livestream tính theo mắt x phút. */
  isPerMinute: boolean
}

export function ServerPicker({ servers, value, onChange, isPerMinute }: ServerPickerProps) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold text-ink">Chọn server</legend>
      <ul className="space-y-0.5">
        {servers.map((server) => {
          const isSelected = server.id === value
          const isAvailable = server.status === 'active'
          return (
            <li key={server.id}>
              <label
                className={cn(
                  'flex items-start gap-3 rounded-lg px-2.5 py-2 transition-colors',
                  isAvailable ? 'cursor-pointer hover:bg-primary/6' : 'cursor-not-allowed opacity-55',
                  isSelected && 'bg-primary/10',
                )}
              >
                <input
                  type="radio"
                  name="server"
                  checked={isSelected}
                  disabled={!isAvailable}
                  onChange={() => onChange(server.id)}
                  className="radio-check mt-1"
                />
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[15px] font-semibold text-ink-2">
                  <span>
                    ID: {server.id} - {server.name}
                  </span>
                  <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs leading-none text-emerald-700 dark:text-emerald-300">
                    <UnitPrice rate={server.rate} isPerMinute={isPerMinute} />
                  </span>
                  <span className={cn('text-[13px]', isAvailable ? 'text-ink-3' : 'text-amber-700 dark:text-amber-300')}>
                    ({serverStatusLabels[server.status].label})
                  </span>
                  {server.tags.map((tag) => (
                    <span
                      key={tag}
                      className="relative shine overflow-hidden rounded-md border border-red-500/25 bg-red-500/10 px-2.5 py-1 text-xs leading-none font-bold text-red-700 uppercase [--glint:color-mix(in_srgb,var(--color-red-500)_45%,transparent)] [--shine-motion:shine-often] dark:text-red-300"
                    >
                      {tag}
                    </span>
                  ))}
                </span>
              </label>
              {isSelected && (
                <p className="mt-1 mb-2 animate-rise rounded-md border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm leading-relaxed whitespace-pre-line text-amber-800 dark:text-amber-200">
                  {server.description}
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </fieldset>
  )
}
