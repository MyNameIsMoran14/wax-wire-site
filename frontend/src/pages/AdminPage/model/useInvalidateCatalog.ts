import { useQueryClient } from '@tanstack/react-query'

const CATALOG_KEYS = [
  ['admin', 'products'], ['admin', 'genres'], ['products'], ['product'],
  ['genres'], ['favorites'], ['cart'],
]

export function useInvalidateCatalog() {
  const queryClient = useQueryClient()
  return () => Promise.all(CATALOG_KEYS.map((queryKey) => queryClient.invalidateQueries({ queryKey })))
}
