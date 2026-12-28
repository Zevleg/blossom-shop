import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ordersApi } from '../../api/orders'
import type { Order, Page } from '../../api/types'
import { authenticatedState, renderWithProviders } from '../../test/utils'
import { OrderHistoryPage } from './OrderHistoryPage'

vi.mock('../../api/orders')

const order: Order = {
  id: 7,
  status: 'PLACED',
  total: 159,
  createdAt: '2026-03-04T15:30:00Z',
  items: [
    { productId: 1, productName: 'Running Shoes', quantity: 2, unitPrice: 74.5, subtotal: 149 },
    { productId: 2, productName: 'Ebook', quantity: 1, unitPrice: 10, subtotal: 10 },
  ],
}

const page = (content: Order[], totalPages = 1): Page<Order> => ({
  content,
  page: 0,
  size: 10,
  totalElements: content.length,
  totalPages,
})

describe('OrderHistoryPage', () => {
  beforeEach(() => vi.resetAllMocks())

  it('lists orders with their items', async () => {
    vi.mocked(ordersApi.history).mockResolvedValue(page([order]))
    renderWithProviders(<OrderHistoryPage />, { preloadedState: authenticatedState() })

    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(await screen.findByText('Order #7')).toBeInTheDocument()
    expect(screen.getByText('Running Shoes')).toBeInTheDocument()
    expect(screen.getByText('$159.00')).toBeInTheDocument()
    expect(ordersApi.history).toHaveBeenCalledWith(0, expect.any(AbortSignal))
  })

  it('shows an empty state', async () => {
    vi.mocked(ordersApi.history).mockResolvedValue(page([]))
    renderWithProviders(<OrderHistoryPage />, { preloadedState: authenticatedState() })

    expect(await screen.findByText("You haven't placed any orders yet")).toBeInTheDocument()
  })

  it('shows an error and allows retrying', async () => {
    vi.mocked(ordersApi.history).mockRejectedValueOnce(new Error('Server unavailable'))
    vi.mocked(ordersApi.history).mockResolvedValueOnce(page([order]))
    renderWithProviders(<OrderHistoryPage />, { preloadedState: authenticatedState() })

    expect(await screen.findByText('Server unavailable')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))

    expect(await screen.findByText('Order #7')).toBeInTheDocument()
  })

  it('paginates', async () => {
    vi.mocked(ordersApi.history).mockResolvedValue(page([order], 2))
    renderWithProviders(<OrderHistoryPage />, { preloadedState: authenticatedState() })
    await screen.findByText('Order #7')

    await userEvent.click(screen.getByRole('button', { name: 'Go to page 2' }))

    await vi.waitFor(() => expect(ordersApi.history).toHaveBeenLastCalledWith(1, expect.any(AbortSignal)))
  })

  it('confirms a just placed order', async () => {
    vi.mocked(ordersApi.history).mockResolvedValue(page([order]))
    renderWithProviders(<OrderHistoryPage />, {
      route: { pathname: '/orders', state: { justOrdered: true } },
      preloadedState: authenticatedState(),
    })

    expect(await screen.findByText(/placed successfully/)).toBeInTheDocument()
  })
})
