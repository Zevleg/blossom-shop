import { describe, expect, it } from 'vitest'
import type { User } from '../api/types'
import { buildProduct } from '../test/utils'
import { logout } from './authSlice'
import { addItem } from './cartSlice'
import { connectStore, createAppStore, loadPersistedState } from './index'

const user: User = { id: 1, name: 'Ana', email: 'ana@example.com', role: 'USER' }
const cart = { items: [{ productId: 1, name: 'x', price: 1, imageUrl: null, quantity: 1, maxQuantity: null }] }

describe('store persistence', () => {
  it('restores a valid session and cart', () => {
    localStorage.setItem('blossom.auth', JSON.stringify({ token: 't', expiresAt: '2030-01-01T00:00:00Z', user }))
    localStorage.setItem('blossom.cart', JSON.stringify(cart))

    const state = loadPersistedState(Date.parse('2029-01-01T00:00:00Z'))

    expect(state.auth?.token).toBe('t')
    expect(state.cart?.items).toHaveLength(1)
  })

  it('drops an expired session and survives corrupted storage', () => {
    localStorage.setItem('blossom.auth', JSON.stringify({ token: 't', expiresAt: '2020-01-01T00:00:00Z', user }))
    localStorage.setItem('blossom.cart', '{not json')

    expect(loadPersistedState(Date.parse('2029-01-01T00:00:00Z'))).toEqual({})
  })

  it('saves changes and removes the session on logout', () => {
    const store = createAppStore({
      auth: { token: 't', expiresAt: '2030-01-01T00:00:00Z', user, loading: false, error: null },
    })
    connectStore(store)

    store.dispatch(addItem({ product: buildProduct(), quantity: 1 }))
    expect(localStorage.getItem('blossom.auth')).toContain('"token":"t"')
    expect(localStorage.getItem('blossom.cart')).toContain('Running Shoes')

    store.dispatch(logout())
    expect(localStorage.getItem('blossom.auth')).toBeNull()
  })
})
