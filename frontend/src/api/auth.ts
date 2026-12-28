import { apiClient } from './client'
import type { AuthResponse, LoginRequest, RegisterRequest } from './types'

export const authApi = {
  login: (request: LoginRequest) =>
    apiClient.post<AuthResponse>('/auth/login', request).then((response) => response.data),

  register: (request: RegisterRequest) =>
    apiClient.post<AuthResponse>('/auth/register', request).then((response) => response.data),
}
