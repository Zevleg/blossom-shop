import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { authApi } from '../api/auth'
import { getErrorMessage } from '../api/errors'
import type { AuthResponse, LoginRequest, RegisterRequest, User } from '../api/types'

export interface AuthState {
  token: string | null
  expiresAt: string | null
  user: User | null
  loading: boolean
  error: string | null
}

export const initialAuthState: AuthState = {
  token: null,
  expiresAt: null,
  user: null,
  loading: false,
  error: null,
}

export const login = createAsyncThunk<AuthResponse, LoginRequest, { rejectValue: string }>(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      return await authApi.login(credentials)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const register = createAsyncThunk<AuthResponse, RegisterRequest, { rejectValue: string }>(
  'auth/register',
  async (request, { rejectWithValue }) => {
    try {
      return await authApi.register(request)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    logout: () => initialAuthState,
    clearAuthError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    for (const thunk of [login, register]) {
      builder
        .addCase(thunk.pending, (state) => {
          state.loading = true
          state.error = null
        })
        .addCase(thunk.fulfilled, (state, { payload }) => {
          state.loading = false
          state.token = payload.token
          state.expiresAt = payload.expiresAt
          state.user = payload.user
        })
        .addCase(thunk.rejected, (state, { payload, error }) => {
          state.loading = false
          state.error = payload ?? error.message ?? 'Authentication failed'
        })
    }
  },
})

export const { logout, clearAuthError } = authSlice.actions
export default authSlice.reducer

export function isSessionValid(auth: Pick<AuthState, 'token' | 'expiresAt'>, now = Date.now()) {
  return auth.token !== null && auth.expiresAt !== null && Date.parse(auth.expiresAt) > now
}
