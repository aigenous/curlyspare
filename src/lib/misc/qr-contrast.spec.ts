import { describe, expect, it } from 'vitest'
import { contrastRatio, hasPoorQrContrast } from './qr-contrast'

describe('QR contrast', () => {
  it('accepts black on white and warns on similar greys', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeGreaterThan(20)
    expect(hasPoorQrContrast('#000000', '#FFFFFF')).toBe(false)
    expect(hasPoorQrContrast('#777777', '#888888')).toBe(true)
  })
})
