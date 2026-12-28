import { ThemeProvider } from '@mui/material'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import type { Product } from '../api/types'
import { createAppStore, type RootState } from '../store'
import { theme } from '../theme'

interface Options {
  route?: string | { pathname: string; state?: unknown }
  preloadedState?: Partial<RootState>
}

export function renderWithProviders(ui: ReactElement, { route = '/', preloadedState }: Options = {}) {
  const store = createAppStore(preloadedState)
  const view = render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </ThemeProvider>
    </Provider>,
  )
  return { store, ...view }
}

export const authenticatedState = (): Partial<RootState> => ({
  auth: {
    token: 'token',
    expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
    user: { id: 1, name: 'Ana', email: 'ana@example.com', role: 'USER' },
    loading: false,
    error: null,
  },
})

export function buildProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 1,
    type: 'PHYSICAL',
    name: 'Running Shoes',
    description: 'Lightweight daily trainers.',
    category: 'Sports',
    price: 74.5,
    imageUrl: null,
    stock: 10,
    weightKg: 0.6,
    downloadUrl: null,
    createdAt: '2026-01-01T00:00:00Z',
    ...overrides,
  }
}
