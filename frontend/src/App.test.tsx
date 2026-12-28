import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { App } from './App'
import { authenticatedState, renderWithProviders } from './test/utils'

vi.mock('./api/products', () => ({
  productsApi: {
    search: vi.fn().mockResolvedValue({ content: [], page: 0, size: 8, totalElements: 0, totalPages: 0 }),
    categories: vi.fn().mockResolvedValue([]),
    get: vi.fn(),
  },
}))
vi.mock('./api/orders', () => ({
  ordersApi: {
    place: vi.fn(),
    history: vi.fn().mockResolvedValue({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0 }),
  },
}))

describe('App routing', () => {
  it('redirects anonymous visitors from the orders page to login', async () => {
    renderWithProviders(<App />, { route: '/orders' })

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
  })

  it('lets authenticated users open their orders and sends them to login after logging out', async () => {
    const { store } = renderWithProviders(<App />, { route: '/orders', preloadedState: authenticatedState() })

    expect(await screen.findByRole('heading', { name: 'My orders' })).toBeInTheDocument()
    expect(screen.getByText('Ana')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }))

    expect(store.getState().auth.token).toBeNull()
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
  })

  it('shows the cart badge and a not found page', async () => {
    renderWithProviders(<App />, {
      route: '/nowhere',
      preloadedState: {
        cart: { items: [{ productId: 1, name: 'x', price: 1, imageUrl: null, quantity: 3, maxQuantity: null }] },
      },
    })

    expect(await screen.findByText('Page not found')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cart, 3 items' })).toBeInTheDocument()
  })

  it('redirects authenticated users away from the login page', async () => {
    renderWithProviders(<App />, { route: '/login', preloadedState: authenticatedState() })

    expect(await screen.findByRole('heading', { name: 'Products' })).toBeInTheDocument()
  })
})
