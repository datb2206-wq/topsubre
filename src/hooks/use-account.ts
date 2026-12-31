import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query'
import { accountService } from '@/services/account'

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: accountService.updateProfile,
    onSuccess: (user) => queryClient.setQueryData(queryKeys.me, user),
  })
}

export function useChangePassword() {
  return useMutation({ mutationFn: accountService.changePassword })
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
