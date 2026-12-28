import { apiClient } from './client'
import type { Order, OrderRequest, Page } from './types'

export const ordersApi = {
  place: (request: OrderRequest) => apiClient.post<Order>('/orders', request).then((response) => response.data),

  history: (page: number, signal?: AbortSignal) =>
    apiClient.get<Page<Order>>('/orders', { params: { page }, signal }).then((response) => response.data),
}
