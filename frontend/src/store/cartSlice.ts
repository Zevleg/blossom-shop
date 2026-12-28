import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Product } from '../api/types'

export const MAX_QUANTITY_PER_ITEM = 100

export interface CartItem {
  productId: number
  name: string
  price: number
  imageUrl: string | null
  quantity: number
  /** Units available for physical products; null for digital goods. */
  maxQuantity: number | null
}

export interface CartState {
  items: CartItem[]
}

export const initialCartState: CartState = { items: [] }

function limitFor(item: Pick<CartItem, 'maxQuantity'>) {
  return Math.min(item.maxQuantity ?? MAX_QUANTITY_PER_ITEM, MAX_QUANTITY_PER_ITEM)
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: initialCartState,
  reducers: {
    addItem: (state, { payload }: PayloadAction<{ product: Product; quantity: number }>) => {
      const { product, quantity } = payload
      const existing = state.items.find((item) => item.productId === product.id)
      if (existing) {
        existing.maxQuantity = product.stock
        existing.quantity = Math.min(existing.quantity + quantity, limitFor(existing))
        return
      }
      const item: CartItem = {
        productId: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        quantity,
        maxQuantity: product.stock,
      }
      item.quantity = Math.min(quantity, limitFor(item))
      if (item.quantity > 0) {
        state.items.push(item)
      }
    },
    setQuantity: (state, { payload }: PayloadAction<{ productId: number; quantity: number }>) => {
      const item = state.items.find((candidate) => candidate.productId === payload.productId)
      if (!item) {
        return
      }
      item.quantity = Math.max(1, Math.min(payload.quantity, limitFor(item)))
    },
    removeItem: (state, { payload }: PayloadAction<number>) => {
      state.items = state.items.filter((item) => item.productId !== payload)
    },
    clearCart: () => initialCartState,
  },
})

export const { addItem, setQuantity, removeItem, clearCart } = cartSlice.actions
export default cartSlice.reducer

export const selectCartCount = (state: { cart: CartState }) =>
  state.cart.items.reduce((count, item) => count + item.quantity, 0)

export const selectCartTotal = (state: { cart: CartState }) =>
  state.cart.items.reduce((total, item) => total + Math.round(item.price * 100) * item.quantity, 0) / 100
