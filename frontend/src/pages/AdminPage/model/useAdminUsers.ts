import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore, type UserRole } from '@/entities/user'
import { adminApi } from './adminApi'
import type { CreateUserPayload } from './types'

const USERS_KEY = ['admin', 'users']

export function useAdminUsers() {
  return useQuery({ queryKey: USERS_KEY, queryFn: adminApi.fetchUsers })
}

export function useCreateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: CreateUserPayload) => adminApi.createUser(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: USERS_KEY }),
  })
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, role }: { id: number; role: UserRole }) => adminApi.updateUserRole(id, role),
    onSuccess: (user) => {
      const current = useAuthStore.getState().user
      if (current?.id === user.id) {
        useAuthStore.getState().setUser({ ...current, role: user.role })
      }
      return queryClient.invalidateQueries({ queryKey: USERS_KEY })
    },
  })
}
