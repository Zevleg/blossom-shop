import { apiClient } from './client'
import type { Page, Product, ProductFilters } from './types'

export const productsApi = {
  search: (filters: ProductFilters, signal?: AbortSignal) =>
    apiClient.get<Page<Product>>('/products', { params: filters, signal }).then((response) => response.data),

  get: (id: number, signal?: AbortSignal) =>
    apiClient.get<Product>(`/products/${id}`, { signal }).then((response) => response.data),

  categories: (signal?: AbortSignal) =>
    apiClient.get<string[]>('/products/categories', { signal }).then((response) => response.data),
}
