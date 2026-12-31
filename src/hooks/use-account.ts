import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query'
import { accountService } from '@/services/account'
import type { User } from '@/types'

const TELEGRAM_POLL_MS = 3000

/** Các thao tác trả về hồ sơ mới của người dùng đang đăng nhập. */
function useUserMutation<Input>(mutationFn: (input: Input) => Promise<User>) {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn, onSuccess: (user) => queryClient.setQueryData(queryKeys.me, user) })
}

export function useUpdateProfile() {
  return useUserMutation(accountService.updateProfile)
}

export function useChangePassword() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: accountService.changePassword,
    // API key đổi theo mật khẩu.
    onSuccess: () => void queryClient.resetQueries({ queryKey: queryKeys.apiKey }),
  })
}

export function useApiKey() {
  return useQuery({ queryKey: queryKeys.apiKey, queryFn: accountService.apiKey })
}

export function useRenewApiKey() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: accountService.renewApiKey,
    onSuccess: (data) => queryClient.setQueryData(queryKeys.apiKey, data),
  })
}

/** Khi khách đang mở Telegram để bấm Start thì hỏi lại liên tục cho tới lúc liên kết xong. */
export function useTelegram({ isWaiting = false } = {}) {
  return useQuery({
    queryKey: queryKeys.telegram,
    queryFn: accountService.telegram,
    refetchInterval: ({ state }) => (isWaiting && !state.data?.username ? TELEGRAM_POLL_MS : false),
  })
}

export function useConnectTelegram() {
  return useMutation({ mutationFn: accountService.connectTelegram })
}

export function useUnlinkTelegram() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: accountService.unlinkTelegram,
    onSuccess: (data) => queryClient.setQueryData(queryKeys.telegram, data),
  })
}

export function useSetupTwoFactor() {
  return useMutation({ mutationFn: accountService.setupTwoFactor })
}

export function useEnableTwoFactor() {
  return useUserMutation(accountService.enableTwoFactor)
}

export function useDisableTwoFactor() {
  return useUserMutation(accountService.disableTwoFactor)
}
