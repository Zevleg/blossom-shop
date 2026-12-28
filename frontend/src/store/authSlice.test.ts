import { AxiosError, type AxiosResponse } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { authApi } from '../api/auth'
import type { AuthResponse } from '../api/types'
import { isSessionValid, login, logout, register } from './authSlice'
import { createAppStore } from './index'

vi.mock('../api/auth')

const response: AuthResponse = {
  token: 'jwt',
  tokenType: 'Bearer',
  expiresAt: '2030-01-01T00:00:00Z',
  user: { id: 1, name: 'Ana', email: 'ana@example.com', role: 'USER' },
}

function apiError(status: number, detail: string) {
  return new AxiosError('failed', 'ERR', undefined, undefined, { status, data: { detail } } as AxiosResponse)
}

describe('authSlice', () => {
  beforeEach(() => vi.resetAllMocks())

  it('stores the session after a successful login', async () => {
    vi.mocked(authApi.login).mockResolvedValue(response)
    const store = createAppStore()

    await store.dispatch(login({ email: 'ana@example.com', password: 'x' }))

    expect(store.getState().auth).toMatchObject({ token: 'jwt', user: response.user, loading: false, error: null })
  })

  it('stores the session after registering', async () => {
    vi.mocked(authApi.register).mockResolvedValue(response)
    const store = createAppStore()

    await store.dispatch(register({ name: 'Ana', email: 'ana@example.com', password: 'Passw0rd1' }))

    expect(store.getState().auth.token).toBe('jwt')
  })

  it('exposes the API error message on failure', async () => {
    vi.mocked(authApi.login).mockRejectedValue(apiError(401, 'Invalid email or password'))
    const store = createAppStore()

    await store.dispatch(login({ email: 'ana@example.com', password: 'bad' }))

    expect(store.getState().auth).toMatchObject({ token: null, loading: false, error: 'Invalid email or password' })
  })

  it('shows loading while the request is pending and clears the session on logout', async () => {
    let resolve!: (value: AuthResponse) => void
    vi.mocked(authApi.login).mockReturnValue(new Promise((r) => (resolve = r)))
    const store = createAppStore()

    const pending = store.dispatch(login({ email: 'a@b.co', password: 'x' }))
    expect(store.getState().auth.loading).toBe(true)
    resolve(response)
    await pending

    store.dispatch(logout())
    expect(store.getState().auth.token).toBeNull()
  })

  it('validates session expiry', () => {
    const now = Date.parse('2030-01-01T00:00:00Z')
    expect(isSessionValid({ token: 't', expiresAt: '2030-01-01T00:00:01Z' }, now)).toBe(true)
    expect(isSessionValid({ token: 't', expiresAt: '2029-12-31T23:59:59Z' }, now)).toBe(false)
    expect(isSessionValid({ token: null, expiresAt: null }, now)).toBe(false)
  })
})
