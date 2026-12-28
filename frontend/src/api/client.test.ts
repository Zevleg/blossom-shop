import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiClient, configureApiClient } from './client'

interface InterceptorManagerInternals<T> {
  handlers: { fulfilled?: (value: T) => T; rejected?: (error: unknown) => Promise<unknown> }[]
}

const onRequest = (apiClient.interceptors.request as unknown as InterceptorManagerInternals<InternalAxiosRequestConfig>)
  .handlers[0].fulfilled!
const onError = (apiClient.interceptors.response as unknown as InterceptorManagerInternals<unknown>).handlers[0]
  .rejected!

const failure = (status: number, url: string) =>
  new AxiosError('x', 'ERR', { url } as InternalAxiosRequestConfig, undefined, { status } as never)

describe('apiClient', () => {
  afterEach(() => configureApiClient({ token: () => null, onUnauthorized: () => {} }))

  it('adds the bearer token when there is a session', () => {
    configureApiClient({ token: () => 'jwt', onUnauthorized: () => {} })

    const config = onRequest({ headers: new AxiosHeaders() } as InternalAxiosRequestConfig)

    expect(config.headers.Authorization).toBe('Bearer jwt')
  })

  it('does not add a header without a token', () => {
    const config = onRequest({ headers: new AxiosHeaders() } as InternalAxiosRequestConfig)

    expect(config.headers.Authorization).toBeUndefined()
  })

  it('signals unauthorized responses except for the auth endpoints', async () => {
    const onUnauthorized = vi.fn()
    configureApiClient({ token: () => 'jwt', onUnauthorized })

    await expect(onError(failure(401, '/orders'))).rejects.toBeInstanceOf(AxiosError)
    expect(onUnauthorized).toHaveBeenCalledTimes(1)

    await expect(onError(failure(401, '/auth/login'))).rejects.toBeInstanceOf(AxiosError)
    await expect(onError(failure(500, '/orders'))).rejects.toBeInstanceOf(AxiosError)
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })
})
