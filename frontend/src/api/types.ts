export type ProductType = 'PHYSICAL' | 'DIGITAL'

export interface Product {
  id: number
  type: ProductType
  name: string
  description: string | null
  category: string
  price: number
  imageUrl: string | null
  stock: number | null
  weightKg: number | null
  downloadUrl: string | null
  createdAt: string
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface User {
  id: number
  name: string
  email: string
  role: 'USER' | 'ADMIN'
}

export interface AuthResponse {
  token: string
  tokenType: string
  expiresAt: string
  user: User
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest extends LoginRequest {
  name: string
}

export interface OrderItem {
  productId: number
  productName: string
  quantity: number
  unitPrice: number
  subtotal: number
}

export interface Order {
  id: number
  status: string
  total: number
  createdAt: string
  items: OrderItem[]
}

export interface OrderRequest {
  items: { productId: number; quantity: number }[]
}

export interface ProductFilters {
  name?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  sort?: string
  page?: number
  size?: number
}
