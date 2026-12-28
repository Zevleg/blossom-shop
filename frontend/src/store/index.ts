import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { configureApiClient } from '../api/client'
import authReducer, { isSessionValid, logout, type AuthState } from './authSlice'
import cartReducer, { type CartState } from './cartSlice'
import { storage } from './storage'

const AUTH_KEY = 'blossom.auth'
const CART_KEY = 'blossom.cart'

const rootReducer = combineReducers({ auth: authReducer, cart: cartReducer })

export type RootState = ReturnType<typeof rootReducer>

export function createAppStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState })
}

export type AppStore = ReturnType<typeof createAppStore>
export type AppDispatch = AppStore['dispatch']

/** Restores a still-valid session and the cart saved by a previous visit. */
export function loadPersistedState(now = Date.now()): Partial<RootState> {
  const auth = storage.read<AuthState>(AUTH_KEY)
  const cart = storage.read<CartState>(CART_KEY)
  return {
    ...(auth && isSessionValid(auth, now) ? { auth: { ...auth, loading: false, error: null } } : {}),
    ...(cart ? { cart } : {}),
  }
}

/** Keeps the session and cart in localStorage and logs out when the API rejects the token. */
export function connectStore(store: AppStore) {
  configureApiClient({
    token: () => store.getState().auth.token,
    onUnauthorized: () => store.dispatch(logout()),
  })

  store.subscribe(() => {
    const { auth, cart } = store.getState()
    if (auth.token) {
      storage.write(AUTH_KEY, { token: auth.token, expiresAt: auth.expiresAt, user: auth.user })
    } else {
      storage.remove(AUTH_KEY)
    }
    storage.write(CART_KEY, cart)
  })
}
