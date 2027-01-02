import { validateIp, validateRequired, validateSecurity, validateSite, validateTelegram } from '@/lib/admin-rules'
import type {
  ActivityLog,
  AdminSettings,
  BlockedIp,
  BlockIpInput,
  Paginated,
  SecurityOverview,
  SecuritySettings,
  SiteSettings,
  TelegramSettings,
  TelegramSettingsInput,
} from '@/types'
import { fieldError, listItems, type MockRequest, type Route } from '../core'
import { accounts, blockedIps, config, loginFailures, logs } from '../db'
import { VISITOR_IP } from '../session'
import { findById, logAdmin, matchedAccounts, nextId, removeItem, requireValid } from './helpers'

function listLogs({ query }: MockRequest): Paginated<ActivityLog> {
  const kind = query.get('kind')
  const userIds = new Set(matchedAccounts(query).map(({ user }) => user.id))
  return listItems(
    logs.filter((log) => (kind === null || log.kind === kind) && userIds.has(log.userId)),
    query,
    { textOf: (log) => [log.username, log.content, log.ip] },
  )
}

// --- Bảo mật ---

const security = (): SecurityOverview => ({
  settings: config.security,
  blockedIps: blockedIps.filter(({ until }) => until === null || Date.parse(until) > Date.now()),
  failures: loginFailures,
  unprotectedAdmins: accounts.filter(({ user }) => user.role === 'admin' && !user.hasTwoFactor).map(({ user }) => user.username),
  lockedUsers: accounts.filter(({ user }) => user.status === 'locked').length,
})

function updateSecurity({ body }: MockRequest) {
  const input = body as SecuritySettings
  requireValid(validateSecurity(input))
  config.security = input
  logAdmin('Sửa cài đặt bảo mật')
  return null
}

function blockIp({ body }: MockRequest): BlockedIp {
  const { ip, reason, hours } = body as BlockIpInput
  requireValid({ ip: validateIp(ip), reason: validateRequired(reason, 'lý do') })
  if (ip === VISITOR_IP) throw fieldError('ip', 'Đây là địa chỉ bạn đang dùng, chặn là bạn không vào lại được')
  if (security().blockedIps.some((item) => item.ip === ip)) throw fieldError('ip', 'Địa chỉ này đang bị chặn rồi')
  const now = Date.now()
  const blocked: BlockedIp = {
    id: nextId(blockedIps),
    ip,
    reason: reason.trim(),
    until: hours === null ? null : new Date(now + hours * 3_600_000).toISOString(),
    createdAt: new Date(now).toISOString(),
  }
  blockedIps.unshift(blocked)
  logAdmin(`Chặn địa chỉ IP ${ip}, lý do: ${blocked.reason}`)
  return blocked
}

function unblockIp(request: MockRequest) {
  const blocked = findById(blockedIps, request, 'địa chỉ IP')
  removeItem(blockedIps, blocked)
  logAdmin(`Gỡ chặn địa chỉ IP ${blocked.ip}`)
  return null
}

// --- Cài đặt ---

const settings = (): AdminSettings => ({ site: config.site, telegram: config.telegram })

function updateSite({ body }: MockRequest): SiteSettings {
  const input = body as SiteSettings
  requireValid(validateSite(input))
  config.site = input
  logAdmin('Sửa cài đặt chung của web')
  return config.site
}

function updateTelegram({ body }: MockRequest): TelegramSettings {
  const { botToken, ...input } = body as TelegramSettingsInput
  const { hasBotToken } = config.telegram
  requireValid(validateTelegram({ ...input, botToken }, hasBotToken))
  config.telegram = { ...input, hasBotToken: hasBotToken || botToken !== '' }
  logAdmin('Sửa cài đặt thông báo Telegram')
  return config.telegram
}

export const systemRoutes: Route[] = [
  ['GET', '/logs', listLogs],
  ['GET', '/security', security],
  ['POST', '/security/settings', updateSecurity],
  ['POST', '/security/blocked-ips', blockIp],
  ['POST', '/security/blocked-ips/:id/delete', unblockIp],
  ['GET', '/settings', settings],
  ['POST', '/settings/site', updateSite],
  ['POST', '/settings/telegram', updateTelegram],
]
