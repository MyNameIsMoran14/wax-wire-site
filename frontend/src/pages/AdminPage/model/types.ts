import type { TracklistItem } from '@/entities/product/model/types'
import type { User, UserRole } from '@/entities/user'

export interface AdminUser extends User {
  created_at: string
}

export interface CreateUserPayload {
  name: string
  email: string
  password: string
  role: UserRole
}

export type ProductType = 'vinyl' | 'cd' | 'equipment'

export interface Genre {
  id: number
  name: string
}

export interface AdminProduct {
  tracklist: TracklistItem[]
  id: number
  title: string
  artist: string
  genre: Genre | null
  type: ProductType
  price: string
  stock: number
  year: number | null
  description: string | null
  cover_url: string | null
  created_at: string
}

export interface TrackFormValues {
  title: string
  duration: string
}

export interface ProductFormValues {
  tracklist: TrackFormValues[]
  title: string
  artist: string
  genreId: string
  type: ProductType
  price: string
  stock: string
  year: string
  description: string
}

export const EMPTY_PRODUCT_FORM: ProductFormValues = {
  tracklist: [],
  title: '',
  artist: '',
  genreId: '',
  type: 'vinyl',
  price: '',
  stock: '',
  year: '',
  description: '',
}

export function productToFormValues(product: AdminProduct): ProductFormValues {
  return {
    tracklist: product.tracklist.map((track) => ({
      title: track.title,
      duration: `${Math.floor(track.duration_seconds / 60)}:${String(track.duration_seconds % 60).padStart(2, '0')}`,
    })),
    title: product.title,
    artist: product.artist,
    genreId: product.genre ? String(product.genre.id) : '',
    type: product.type,
    price: product.price,
    stock: String(product.stock),
    year: product.year !== null ? String(product.year) : '',
    description: product.description ?? '',
  }
}

export type OrderStatus = 'new' | 'processing' | 'shipped' | 'completed' | 'cancelled'

export interface AdminOrderItem {
  product_id: number | null
  title_snapshot: string
  price_snapshot: string
  quantity: number
}

export interface AdminOrder {
  id: number
  status: OrderStatus
  total: string
  address: string
  phone: string
  comment: string | null
  items: AdminOrderItem[]
  created_at: string
  user: { id: number; name: string; email: string }
}
