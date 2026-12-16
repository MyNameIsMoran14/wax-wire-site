import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/entities/user'
import { cartApi } from '../api/cartApi'

const CART_KEY = ['cart']

export function useCart() {
  const isAuthenticated = useAuthStore((s) => s.status === 'authenticated')
  return useQuery({ queryKey: CART_KEY, queryFn: cartApi.fetchCart, enabled: isAuthenticated })
}

export function useAddToCart() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ productId, quantity }: { productId: number; quantity?: number }) => cartApi.addItem(productId, quantity),
    onSuccess: (cart) => queryClient.setQueryData(CART_KEY, cart),
  })
}

export function useSetCartQuantity() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ productId, quantity }: { productId: number; quantity: number }) => cartApi.setQuantity(productId, quantity),
    onSuccess: (cart) => queryClient.setQueryData(CART_KEY, cart),
  })
}

export function useRemoveFromCart() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (productId: number) => cartApi.removeItem(productId),
    onSuccess: (cart) => queryClient.setQueryData(CART_KEY, cart),
  })
}
