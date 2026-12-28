import { AxiosError, type AxiosResponse } from 'axios'
import { describe, expect, it } from 'vitest'
import { getErrorMessage } from './errors'

const withResponse = (status: number, data: unknown) =>
  new AxiosError('x', 'ERR', undefined, undefined, { status, data } as AxiosResponse)

describe('getErrorMessage', () => {
  it('prefers field errors, then detail, then the status code', () => {
    expect(getErrorMessage(withResponse(400, { detail: 'Bad', errors: { email: 'invalid', name: 'required' } }))).toBe(
      'email: invalid; name: required',
    )
    expect(getErrorMessage(withResponse(409, { detail: 'Email is already registered' }))).toBe(
      'Email is already registered',
    )
    expect(getErrorMessage(withResponse(502, undefined))).toBe('Request failed (502)')
  })

  it('reports network failures and plain errors', () => {
    expect(getErrorMessage(new AxiosError('Network Error'))).toMatch(/Cannot reach the server/)
    expect(getErrorMessage(new Error('boom'))).toBe('boom')
    expect(getErrorMessage('weird')).toBe('Something went wrong')
  })
})
