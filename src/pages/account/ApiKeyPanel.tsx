import { ApiKeyField } from '@/components/shared/ApiKeyField'
import { RenewApiKey } from '@/components/shared/RenewApiKey'

export function ApiKeyPanel() {
  return (
    <div className="space-y-5 text-sm">
      <ApiKeyField />
      <RenewApiKey />
    </div>
  )
}
