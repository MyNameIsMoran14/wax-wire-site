import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/entities/user'
import { favoriteApi } from '../api/favoriteApi'

const FAVORITES_KEY = ['favorites']

export function useFavorites() {
  const isAuthenticated = useAuthStore((s) => s.status === 'authenticated')
  return useQuery({ queryKey: FAVORITES_KEY, queryFn: favoriteApi.fetchFavorites, enabled: isAuthenticated })
}

export function useToggleFavorite() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ productId, isFavorited }: { productId: number; isFavorited: boolean }) =>
      isFavorited ? favoriteApi.remove(productId) : favoriteApi.add(productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: FAVORITES_KEY }),
  })
}
