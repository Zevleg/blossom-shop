import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ordersApi } from '../../api/orders'
import type { RootState } from '../../store'
import { authenticatedState, renderWithProviders } from '../../test/utils'
import { CartPage } from './CartPage'

vi.mock('../../api/orders')

const cartState = (): Partial<RootState> => ({
  cart: {
    items: [
      { productId: 1, name: 'Running Shoes', price: 74.5, imageUrl: null, quantity: 2, maxQuantity: 3 },
      { productId: 2, name: 'Ebook', price: 10, imageUrl: null, quantity: 1, maxQuantity: null },
    ],
  },
})

function renderCart(state: Partial<RootState>) {
  return renderWithProviders(
    <Routes>
      <Route path="/cart" element={<CartPage />} />
      <Route path="/orders" element={<p>Orders page</p>} />
      <Route path="/login" element={<p>Login page</p>} />
      <Route path="/" element={<p>Home page</p>} />
    </Routes>,
    { route: '/cart', preloadedState: state },
  )
}

describe('CartPage', () => {
  beforeEach(() => vi.resetAllMocks())

  it('shows an empty cart', () => {
    renderCart({})

    expect(screen.getByText('Your cart is empty')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse products' })).toBeInTheDocument()
  })

  it('lists items with subtotals and the total', () => {
    renderCart(cartState())

    expect(screen.getByText('$149.00')).toBeInTheDocument()
    expect(screen.getByText('Total: $159.00')).toBeInTheDocument()
  })

  it('changes quantities within the stock limit and removes items', async () => {
    const { store } = renderCart(cartState())

    await userEvent.click(screen.getByRole('button', { name: 'Increase quantity of Running Shoes' }))
    expect(screen.getByRole('button', { name: 'Increase quantity of Running Shoes' })).toBeDisabled()
    expect(store.getState().cart.items[0].quantity).toBe(3)

    await userEvent.click(screen.getByRole('button', { name: 'Remove Ebook' }))
    expect(store.getState().cart.items).toHaveLength(1)
    expect(screen.getByText('Total: $223.50')).toBeInTheDocument()
  })

  it('empties the cart', async () => {
    renderCart(cartState())

    await userEvent.click(screen.getByRole('button', { name: 'Empty cart' }))

    expect(screen.getByText('Your cart is empty')).toBeInTheDocument()
  })

  it('asks anonymous users to log in before ordering', async () => {
    renderCart(cartState())

    await userEvent.click(screen.getByRole('button', { name: 'Log in to order' }))

    expect(await screen.findByText('Login page')).toBeInTheDocument()
    expect(ordersApi.place).not.toHaveBeenCalled()
  })

  it('places the order, clears the cart and goes to the history', async () => {
    vi.mocked(ordersApi.place).mockResolvedValue({
      id: 9,
      status: 'PLACED',
      total: 159,
      createdAt: '2026-01-01T00:00:00Z',
      items: [],
    })
    const { store } = renderCart({ ...cartState(), ...authenticatedState() })

    await userEvent.click(screen.getByRole('button', { name: 'Place order' }))

    expect(await screen.findByText('Orders page')).toBeInTheDocument()
    expect(ordersApi.place).toHaveBeenCalledWith({
      items: [
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 1 },
      ],
    })
    expect(store.getState().cart.items).toEqual([])
  })

  it('keeps the cart and shows the error when the order fails', async () => {
    vi.mocked(ordersApi.place).mockRejectedValue(new Error('Insufficient stock for Running Shoes'))
    const { store } = renderCart({ ...cartState(), ...authenticatedState() })

    await userEvent.click(screen.getByRole('button', { name: 'Place order' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Insufficient stock for Running Shoes')
    expect(store.getState().cart.items).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Place order' })).toBeEnabled()
  })
})
