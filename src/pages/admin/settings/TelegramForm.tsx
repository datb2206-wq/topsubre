import { SwitchField, TextField } from '@/components/form/fields'
import { Button } from '@/components/ui/Button'
import { telegramEventLabels } from '@/config/admin'
import { useAdminForm } from '@/hooks/use-admin-form'
import { validateTelegram } from '@/lib/admin-rules'
import { adminService } from '@/services/admin'
import type { TelegramEvent, TelegramSettings, TelegramSettingsInput } from '@/types'

const eventNames = Object.keys(telegramEventLabels) as TelegramEvent[]

/** Nhắn cho quản trị viên qua Telegram khi có việc cần xử lý. */
export function TelegramForm({ settings: { hasBotToken, chatId, events } }: { settings: TelegramSettings }) {
  const form = useAdminForm<TelegramSettingsInput>({
    initial: { botToken: '', chatId, events },
    validate: (values) => validateTelegram(values, hasBotToken),
    send: adminService.updateTelegram,
    message: 'Đã lưu cài đặt Telegram',
    onSaved: () => form.change({ botToken: '' }),
  })
  const selected = form.values.events
  const toggle = (name: TelegramEvent, isOn: boolean) => form.change({ events: isOn ? [...selected, name] : selected.filter((item) => item !== name) })
  return (
    <form onSubmit={form.handleSubmit} noValidate className="space-y-4 text-sm">
      <p className="leading-relaxed">
        Nhắn <b className="font-bold text-ink">@BotFather</b> trên Telegram để tạo bot và lấy token. Sau đó thêm bot vào nhóm của bạn, hoặc nhắn cho bot một câu bất kỳ.
      </p>
      <TextField
        label="Token của bot"
        type="password"
        autoComplete="new-password"
        placeholder={hasBotToken ? 'Đã lưu token' : undefined}
        hint={hasBotToken && 'Để trống là giữ token cũ.'}
        {...form.field('botToken')}
        onChange={(botToken) => form.change({ botToken: botToken.trim() })}
      />
      <TextField
        label="ID nhóm hoặc người nhận tin"
        placeholder="Ví dụ: -1001234567890"
        spellCheck={false}
        {...form.field('chatId')}
        onChange={(next) => form.change({ chatId: next.trim() })}
      />
      <fieldset className="space-y-2.5">
        <legend className="mb-2 font-semibold text-ink">Nhắn khi có</legend>
        {eventNames.map((name) => (
          <SwitchField key={name} {...telegramEventLabels[name]} value={selected.includes(name)} onChange={(isOn) => toggle(name, isOn)} />
        ))}
      </fieldset>
      <Button type="submit" variant="strong" size="form" isLoading={form.isPending}>
        Lưu cài đặt
      </Button>
    </form>
  )
}
