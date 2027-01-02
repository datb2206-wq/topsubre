import { reactionLabels } from '@/config/labels'
import { cn } from '@/lib/cn'
import type { Reaction } from '@/types'
import { ReactionIcon } from '@/components/shared/ReactionIcon'

const reactions = Object.keys(reactionLabels) as Reaction[]

export function ReactionPicker({ value, onChange }: { value: Reaction; onChange: (reaction: Reaction) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold text-ink">Cảm xúc</legend>
      <div className="flex flex-wrap gap-x-3 gap-y-2 sm:gap-x-6">
        {reactions.map((reaction) => (
          <label
            key={reaction}
            title={reactionLabels[reaction]}
            className={cn(
              'grid size-14 cursor-pointer place-items-center rounded-full border-2 transition hover:scale-110 has-focus-visible:ring-3 has-focus-visible:ring-primary/40',
              reaction === value ? 'border-amber-400 bg-amber-400/10' : 'border-transparent',
            )}
          >
            <input
              type="radio"
              name="reaction"
              checked={reaction === value}
              onChange={() => onChange(reaction)}
              aria-label={reactionLabels[reaction]}
              className="sr-only"
            />
            <span className={cn(reaction === value && 'animate-pop')}>
              <ReactionIcon reaction={reaction} size={36} />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
