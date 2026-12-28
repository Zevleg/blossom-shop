import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, Link, Stack, TextField, Typography } from '@mui/material'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link as RouterLink, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { clearAuthError, login } from '../../store/authSlice'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { AuthCard } from './AuthCard'
import { loginSchema, type LoginFormValues } from './schemas'

export function LoginPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { token, loading, error } = useAppSelector((state) => state.auth)
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })

  useEffect(() => {
    dispatch(clearAuthError())
  }, [dispatch])

  if (token) {
    return <Navigate to={from} replace />
  }

  const onSubmit = async (values: LoginFormValues) => {
    const result = await dispatch(login(values))
    if (login.fulfilled.match(result)) {
      navigate(from, { replace: true })
    }
  }

  return (
    <AuthCard title="Log in">
      <Stack component="form" spacing={2} noValidate onSubmit={handleSubmit(onSubmit)}>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          autoFocus
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
          {...register('email')}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          error={Boolean(errors.password)}
          helperText={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" variant="contained" size="large" disabled={loading}>
          {loading ? 'Logging in…' : 'Log in'}
        </Button>
        <Typography variant="body2" align="center">
          New here?{' '}
          <Link component={RouterLink} to="/register" state={location.state}>
            Create an account
          </Link>
        </Typography>
      </Stack>
    </AuthCard>
  )
}
