import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/entities/user'
import { logoutSession } from '@/shared/api/httpClient'

export function useLogout() {
  const queryClient = useQueryClient()
  const clearAuth = useAuthStore((s) => s.clearAuth)
  return useMutation({
    mutationFn: async () => {
      await queryClient.cancelQueries()
      await logoutSession()
    },
    onSuccess: () => {
      clearAuth()
      queryClient.clear()
    },
  })
}
