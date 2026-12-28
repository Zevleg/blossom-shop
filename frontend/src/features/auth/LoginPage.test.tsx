import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { authApi } from '../../api/auth'
import { renderWithProviders } from '../../test/utils'
import { LoginPage } from './LoginPage'
import { RegisterPage } from './RegisterPage'

vi.mock('../../api/auth')

const authResponse = {
  token: 'jwt',
  tokenType: 'Bearer',
  expiresAt: '2030-01-01T00:00:00Z',
  user: { id: 1, name: 'Ana', email: 'ana@example.com', role: 'USER' as const },
}

function renderAuthRoutes(route: string) {
  return renderWithProviders(
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/" element={<p>Home page</p>} />
    </Routes>,
    { route },
  )
}

describe('LoginPage', () => {
  beforeEach(() => vi.resetAllMocks())

  it('shows validation errors and does not call the API for invalid input', async () => {
    renderAuthRoutes('/login')

    await userEvent.type(screen.getByLabelText('Email'), 'not-an-email')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('Enter a valid email')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
    expect(authApi.login).not.toHaveBeenCalled()
  })

  it('logs in and redirects', async () => {
    vi.mocked(authApi.login).mockResolvedValue(authResponse)
    const { store } = renderAuthRoutes('/login')

    await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'Passw0rd1')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('Home page')).toBeInTheDocument()
    expect(authApi.login).toHaveBeenCalledWith({ email: 'ana@example.com', password: 'Passw0rd1' })
    expect(store.getState().auth.token).toBe('jwt')
  })

  it('shows the server error when credentials are rejected', async () => {
    vi.mocked(authApi.login).mockRejectedValue(new Error('Invalid email or password'))
    renderAuthRoutes('/login')

    await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'wrong')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
  })
})

describe('RegisterPage', () => {
  beforeEach(() => vi.resetAllMocks())

  it('validates the password rules and confirmation', async () => {
    renderAuthRoutes('/register')

    await userEvent.type(screen.getByLabelText('Name'), 'Ana')
    await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'onlyletters')
    await userEvent.type(screen.getByLabelText('Confirm password'), 'other')
    await userEvent.click(screen.getByRole('button', { name: 'Sign up' }))

    expect(await screen.findByText('Must contain at least one letter and one digit')).toBeInTheDocument()
    expect(screen.getByText('Passwords do not match')).toBeInTheDocument()
    expect(authApi.register).not.toHaveBeenCalled()
  })

  it('registers without sending the confirmation and redirects', async () => {
    vi.mocked(authApi.register).mockResolvedValue(authResponse)
    renderAuthRoutes('/register')

    await userEvent.type(screen.getByLabelText('Name'), 'Ana')
    await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'Passw0rd1')
    await userEvent.type(screen.getByLabelText('Confirm password'), 'Passw0rd1')
    await userEvent.click(screen.getByRole('button', { name: 'Sign up' }))

    await waitFor(() => expect(screen.getByText('Home page')).toBeInTheDocument())
    expect(authApi.register).toHaveBeenCalledWith({
      name: 'Ana',
      email: 'ana@example.com',
      password: 'Passw0rd1',
    })
  })
})
