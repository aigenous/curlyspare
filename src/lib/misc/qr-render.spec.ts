import { describe, expect, it } from 'vitest'
import { readQrMatrix, renderQrSvg } from './qr-render'

describe('QR rendering', () => {
  it('builds a square matrix and an SVG with finder modules', () => {
    const matrix = readQrMatrix('CurlySpare', 'M')
    expect(matrix.size).toBeGreaterThanOrEqual(21)
    expect(matrix.modules[0]?.[0]).toBe(true)
    const svg = renderQrSvg({
      payload: 'CurlySpare',
      errorCorrectionLevel: 'H',
      foreground: '#0F172A',
      background: '#FFFFFF',
      marginModules: 2,
      size: 256,
      moduleStyle: 'rounded',
    })
    expect(svg).toContain('<svg')
    expect(svg).toContain('fill="#0F172A"')
  })
})
