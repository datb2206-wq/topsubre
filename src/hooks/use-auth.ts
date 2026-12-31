import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query'
import { authService } from '@/services/auth'
import type { User } from '@/types'

export function useAuth() {
  const { data, isPending, isError, refetch } = useQuery({ queryKey: queryKeys.me, queryFn: authService.me })
  return { user: data ?? null, isPending, isError, refetch }
}

/** Đổi người dùng thì xóa dữ liệu cũ, để không lộ đơn hàng của phiên trước. */
function useSessionReset() {
  const queryClient = useQueryClient()
  return (user: User | null) => {
    queryClient.setQueryData(queryKeys.me, user)
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== queryKeys.me[0] && !query.isActive() })
    void queryClient.invalidateQueries({ predicate: (query) => query.queryKey[0] !== queryKeys.me[0] })
  }
}

export function useLogin() {
  const resetSession = useSessionReset()
  return useMutation({ mutationFn: authService.login, onSuccess: resetSession })
}

export function useRegister() {
  const resetSession = useSessionReset()
  return useMutation({ mutationFn: authService.register, onSuccess: resetSession })
}

export function useLogout() {
  const resetSession = useSessionReset()
  return useMutation({ mutationFn: authService.logout, onSuccess: () => resetSession(null) })
}

export function useForgotPassword() {
  return useMutation({ mutationFn: authService.forgotPassword })
}
