import { describe, expect, it } from 'vitest'
import { validateEmail } from './email'

describe('validateEmail', () => {
  it('accepts a simple address and rejects a broken one', () => {
    expect(validateEmail('jan.kowalski@example.com').valid).toBe(true)
    expect(validateEmail('jan.kowalski@example.com').domain).toBe('example.com')
    expect(validateEmail('nie-adres').valid).toBe(false)
    expect(validateEmail('').reason).toContain('Wpisz')
  })
})
