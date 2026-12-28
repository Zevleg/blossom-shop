import { describe, expect, it } from 'vitest'
import { buildProduct } from '../test/utils'
import reducer, {
  addItem,
  clearCart,
  initialCartState,
  removeItem,
  selectCartCount,
  selectCartTotal,
  setQuantity,
} from './cartSlice'

const shoes = buildProduct({ id: 1, price: 10.1, stock: 5 })
const ebook = buildProduct({ id: 2, type: 'DIGITAL', price: 0.2, stock: null, name: 'Ebook' })

describe('cartSlice', () => {
  it('adds a product and merges repeated additions', () => {
    let state = reducer(initialCartState, addItem({ product: shoes, quantity: 2 }))
    state = reducer(state, addItem({ product: shoes, quantity: 1 }))

    expect(state.items).toHaveLength(1)
    expect(state.items[0]).toMatchObject({ productId: 1, quantity: 3, maxQuantity: 5 })
  })

  it('never exceeds the available stock', () => {
    let state = reducer(initialCartState, addItem({ product: shoes, quantity: 99 }))
    expect(state.items[0].quantity).toBe(5)

    state = reducer(state, addItem({ product: shoes, quantity: 3 }))
    expect(state.items[0].quantity).toBe(5)
  })

  it('caps digital goods at the per-item maximum', () => {
    const state = reducer(initialCartState, addItem({ product: ebook, quantity: 500 }))
    expect(state.items[0].quantity).toBe(100)
  })

  it('ignores additions of zero units', () => {
    expect(reducer(initialCartState, addItem({ product: shoes, quantity: 0 })).items).toEqual([])
  })

  it('sets quantity within 1 and the limit and ignores unknown products', () => {
    let state = reducer(initialCartState, addItem({ product: shoes, quantity: 1 }))
    state = reducer(state, setQuantity({ productId: 1, quantity: 4 }))
    expect(state.items[0].quantity).toBe(4)

    state = reducer(state, setQuantity({ productId: 1, quantity: 0 }))
    expect(state.items[0].quantity).toBe(1)

    state = reducer(state, setQuantity({ productId: 1, quantity: 50 }))
    expect(state.items[0].quantity).toBe(5)

    expect(reducer(state, setQuantity({ productId: 99, quantity: 2 }))).toEqual(state)
  })

  it('removes items and clears the cart', () => {
    let state = reducer(initialCartState, addItem({ product: shoes, quantity: 1 }))
    state = reducer(state, addItem({ product: ebook, quantity: 1 }))

    state = reducer(state, removeItem(1))
    expect(state.items.map((item) => item.productId)).toEqual([2])
    expect(reducer(state, clearCart())).toEqual(initialCartState)
  })

  it('computes count and total without floating point drift', () => {
    let state = reducer(initialCartState, addItem({ product: shoes, quantity: 3 }))
    state = reducer(state, addItem({ product: ebook, quantity: 3 }))

    expect(selectCartCount({ cart: state })).toBe(6)
    expect(selectCartTotal({ cart: state })).toBe(30.9)
  })
})
