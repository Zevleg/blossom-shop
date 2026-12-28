import axios from 'axios'

type TokenProvider = () => string | null
type UnauthorizedHandler = () => void

let tokenProvider: TokenProvider = () => null
let unauthorizedHandler: UnauthorizedHandler = () => {}

/** Wired up by the store so the API layer does not import it (avoids a circular dependency). */
export function configureApiClient(options: { token: TokenProvider; onUnauthorized: UnauthorizedHandler }) {
  tokenProvider = options.token
  unauthorizedHandler = options.onUnauthorized
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api/v1',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
})

apiClient.interceptors.request.use((config) => {
  const token = tokenProvider()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const isAuthCall = axios.isAxiosError(error) && error.config?.url?.startsWith('/auth/')
    if (axios.isAxiosError(error) && error.response?.status === 401 && !isAuthCall) {
      unauthorizedHandler()
    }
    return Promise.reject(error)
  },
)
