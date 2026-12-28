import { describe, expect, it } from 'vitest'
import { loginSchema, registerSchema } from './schemas'

const valid = { name: 'Ana', email: 'ana@example.com', password: 'Passw0rd1', confirmPassword: 'Passw0rd1' }

const firstMessage = (result: { error?: { issues: { message: string }[] } }) => result.error?.issues[0].message

describe('auth schemas', () => {
  it('accepts valid input', () => {
    expect(loginSchema.safeParse({ email: 'ana@example.com', password: 'x' }).success).toBe(true)
    expect(registerSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects a malformed email and empty password on login', () => {
    expect(firstMessage(loginSchema.safeParse({ email: '', password: 'x' }))).toBe('Email is required')
    expect(firstMessage(loginSchema.safeParse({ email: 'nope', password: 'x' }))).toBe('Enter a valid email')
    expect(firstMessage(loginSchema.safeParse({ email: 'a@b.co', password: '' }))).toBe('Password is required')
  })

  it.each([
    ['short', 'Ab1', 'At least 8 characters'],
    ['no digit', 'onlyletters', 'Must contain at least one letter and one digit'],
    ['no letter', '12345678', 'Must contain at least one letter and one digit'],
  ])('rejects a %s password', (_, password, message) => {
    expect(firstMessage(registerSchema.safeParse({ ...valid, password, confirmPassword: password }))).toBe(message)
  })

  it('requires matching confirmation and a name', () => {
    expect(firstMessage(registerSchema.safeParse({ ...valid, confirmPassword: 'different1' }))).toBe(
      'Passwords do not match',
    )
    expect(firstMessage(registerSchema.safeParse({ ...valid, name: '  ' }))).toBe('Name is required')
  })
})
