import { useMutation, useQuery } from '@tanstack/react-query'
import { adminApi } from './adminApi'
import { useInvalidateCatalog } from './useInvalidateCatalog'
import type { ProductFormValues } from './types'

const PRODUCTS_KEY = ['admin', 'products']

// The whole catalog comes back in one request — pagination is purely a
// rendering concern (see the scroll-triggered reveal in ProductsTab), not a
// network one. Fine for admin-panel catalog sizes; would need revisiting
// if the catalog ever grew into the thousands.
export function useAdminProducts() {
  return useQuery({ queryKey: PRODUCTS_KEY, queryFn: adminApi.fetchProducts })
}

export function useCreateProduct() {
  const invalidateCatalog = useInvalidateCatalog()
  return useMutation({
    mutationFn: (values: ProductFormValues) => adminApi.createProduct(values),
    onSuccess: invalidateCatalog,
  })
}

export function useUpdateProduct() {
  const invalidateCatalog = useInvalidateCatalog()
  return useMutation({
    mutationFn: ({ id, values }: { id: number; values: ProductFormValues }) => adminApi.updateProduct(id, values),
    onSuccess: invalidateCatalog,
  })
}

export function useDeleteProduct() {
  const invalidateCatalog = useInvalidateCatalog()
  return useMutation({
    mutationFn: (id: number) => adminApi.deleteProduct(id),
    onSuccess: invalidateCatalog,
  })
}

export function useUploadProductImage() {
  const invalidateCatalog = useInvalidateCatalog()
  return useMutation({
    mutationFn: ({ id, file }: { id: number; file: File }) => adminApi.uploadProductImage(id, file),
    onSuccess: invalidateCatalog,
  })
}
