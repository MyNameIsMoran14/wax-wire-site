import { useMutation, useQuery } from '@tanstack/react-query'
import { adminApi } from './adminApi'
import { useInvalidateCatalog } from './useInvalidateCatalog'

const GENRES_KEY = ['admin', 'genres']

export function useAdminGenres() {
  return useQuery({ queryKey: GENRES_KEY, queryFn: adminApi.fetchGenres })
}

export function useCreateGenre() {
  const invalidateCatalog = useInvalidateCatalog()
  return useMutation({
    mutationFn: (name: string) => adminApi.createGenre(name),
    onSuccess: invalidateCatalog,
  })
}

export function useUpdateGenre() {
  const invalidateCatalog = useInvalidateCatalog()
  return useMutation({
    mutationFn: ({ id, name }: { id: number; name: string }) => adminApi.updateGenre(id, name),
    onSuccess: invalidateCatalog,
  })
}

export function useDeleteGenre() {
  const invalidateCatalog = useInvalidateCatalog()
  return useMutation({
    mutationFn: (id: number) => adminApi.deleteGenre(id),
    onSuccess: invalidateCatalog,
  })
}
